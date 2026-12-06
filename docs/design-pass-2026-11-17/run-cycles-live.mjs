// I-093 /cycles, the live reads after the deploy (2026-11-29), in ONE heavy-gate admission.
//
//   node docs/design-pass-2026-11-17/run-cycles-live.mjs [<origin>]
//
// 1. A signed-out GET of /cycles: status 200, and the served HTML carries data-dp="prose" exactly
//    once (the flag is on and this build is served).
// 2. scripts/check-pass-faces.mjs on the default prose paths (now including /cycles).
// 3. scripts/check-glyph-source.mjs on / and /cycles.
// 4. scripts/check-entry-folds.mjs at 320x568, 360x560 and 390x664.
// 5. scripts/check-rendered-text.mjs diff of live /cycles against the production snapshot that
//    run-prose-faces.mjs took BEFORE the deploy (tmp/prose-faces/before-cycles.txt).
// 6. First-screen frames of /cycles at 320x568, 360x560 and 390x664 for a human frame read.
// Blind to: which commit is live (read check-deployed-sha-drift first), the flag-off build, and
// everything each named checker's header lists as its own blind spots.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..", "..");
const script = (name) => join(root, "scripts", name);
const ORIGIN = process.argv[2] ?? "https://sinusoidalhistory.com";
const out = join(root, "tmp", "prose-faces");
mkdirSync(out, { recursive: true });
const before = join(out, "before-cycles.txt");

function run(label, args) {
  return new Promise((done) => {
    console.log(`\n--- ${label}`);
    const child = spawn(process.execPath, args, { cwd: root, stdio: "inherit" });
    child.on("exit", (code) => done(code ?? 1));
  });
}

const codes = {};
{
  console.log("\n--- signed-out GET /cycles");
  try {
    const res = await fetch(`${ORIGIN}/cycles`, { headers: { "cache-control": "no-cache" } });
    const html = await res.text();
    const n = (html.match(/data-dp="prose"/g) ?? []).length;
    console.log(`status ${res.status} · data-dp="prose" x${n}`);
    codes.get = res.status === 200 && n === 1 ? 0 : 1;
  } catch (e) {
    console.log(`GET failed: ${e.message}`);
    codes.get = 1;
  }
}
codes.faces = await run("pass faces (live)", [script("check-pass-faces.mjs"), ORIGIN, "--json", join(out, "faces-live.json")]);
codes.glyphs = await run("glyph source (live)", [script("check-glyph-source.mjs"), ORIGIN, "--paths", "/,/cycles", "--json", join(out, "glyphs-live.json")]);
for (const [w, h] of [[320, 568], [360, 560], [390, 664]]) {
  codes[`folds ${w}`] = await run(`entry folds ${w}x${h} (live)`, [script("check-entry-folds.mjs"), ORIGIN, "--width", String(w), "--height", String(h)]);
}
if (existsSync(before)) {
  codes.text = await run("rendered text /cycles: before deploy -> live", [script("check-rendered-text.mjs"), "diff", before, `${ORIGIN}/cycles`]);
} else {
  console.log(`\nrendered text: UNREAD — no before snapshot at ${before}`);
  codes.text = 1;
}
try {
  const { chromium } = await import("../../scripts/lib/no-analytics-playwright.mjs");
  const browser = await chromium.launch();
  for (const [w, h] of [[320, 568], [360, 560], [390, 664]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(`${ORIGIN}/cycles`, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const file = join(out, `frame-live-cycles-${w}x${h}.png`);
    await page.screenshot({ path: file });
    console.log(`frame ${file}`);
    await page.close();
  }
  await browser.close();
  codes.frames = 0;
} catch (e) {
  console.log(`frames failed: ${e.message}`);
  codes.frames = 1;
}
console.log(`\nexits: ${JSON.stringify(codes)}`);
const ok = Object.values(codes).every((c) => c === 0);
console.log(`RESULT: ${ok ? "PASS" : "FAIL"}`);
process.exit(ok ? 0 : 1);
