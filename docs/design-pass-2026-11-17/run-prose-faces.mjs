// I-093 (2026-11-28): every check for the prose-page face move in ONE heavy-gate admission.
// 2026-11-29: /cycles is in the batch (its first screen re-fitted), so the glyph leg reads / and
// /cycles as well as /methods, and check-pass-faces' default paths include it.
//
//   node docs/design-pass-2026-11-17/run-prose-faces.mjs
//
// 1. Snaps production's rendered text on the four prose pages (the "before": production is in sync
//    with the base tree, check-deployed-sha-drift at the start of the day).
// 2. Builds the working tree with the flag on (`next build`, NEXT_PUBLIC_DESIGN_PASS_VARIANT=a) and
//    serves it on 127.0.0.1:3932.
// 3. On the build: scripts/check-pass-faces.mjs (every text element in a loaded pass face),
//    scripts/check-glyph-source.mjs on /, /cycles and /methods (which font draws each probed
//    character), scripts/check-entry-folds.mjs at 320x568, 360x560 and
//    390x664, and scripts/check-rendered-text.mjs diff of each page against its production snapshot.
// 4. Stops the server's whole process tree.
//
// Whose server answered is decided by content, before and after the legs: every /_next/static
// asset the served page references must exist in this checkout's fresh .next (servedFromThisBuild).
// That is a guard against the ordinary collision (another lane's or an orphaned server on the
// port), not a proof of ownership: Codex r3 on 249928c built a server that serves this build's
// asset references with different HTML while our child is paused before listen. Ownership is not
// proved here, by decision (the lane's stop-patching rule after three rounds); the live reads after
// the deploy are the evidence of record, and they have no port to share.
// Blind to: a server of an IDENTICAL tree (it would serve the same output, so the evidence holds);
// a server that serves this build's asset references with other HTML;
// a server that swaps in between two legs and back; whether production is still the base tree when the snapshots are taken (read
// check-deployed-sha-drift first); the error screen (nothing throws on demand); and production
// folds after the deploy (run check-entry-folds live). Run it through heavy-run.mjs, one at a time.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..", "..");
const next = join(root, "node_modules/next/dist/bin/next");
const script = (name) => join(root, "scripts", name);
const PROD = "https://sinusoidalhistory.com";
const PORT = 3932;
const LOCAL = `http://127.0.0.1:${PORT}`;
const ENV = { NEXT_PUBLIC_DESIGN_PASS_VARIANT: "a" };
const PAGES = ["/cycles", "/methods", "/about", "/colophon"];
const out = join(root, "tmp", "prose-faces");
mkdirSync(out, { recursive: true });
const snapFile = (p) => join(out, `before${p.replace(/\//g, "-")}.txt`);

function run(label, args, env = {}) {
  return new Promise((done) => {
    console.log(`\n--- ${label}`);
    const child = spawn(process.execPath, args, { cwd: root, env: { ...process.env, ...env }, stdio: "inherit" });
    child.on("exit", (code) => done(code ?? 1));
  });
}
const stopTree = (pid) =>
  new Promise((done) => {
    const k = spawn("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore" });
    k.on("exit", () => done());
    k.on("error", () => done());
  });
// Whose build is answering? The port says nothing (Codex r1 and r2: another server can bind it
// during the build, or answer while our child is paused). So the rule is about CONTENT: every
// /_next/static asset the served page references must exist in THIS checkout's .next/static, which
// `next build` just rewrote (cleanDistDir). Another tree's build has other content hashes and fails;
// an identical tree's build is the same output. A page that references no asset fails too.
async function servedFromThisBuild(path) {
  let html;
  try {
    html = await (await fetch(`${LOCAL}${path}`)).text();
  } catch {
    return { ok: false, why: "no answer" };
  }
  const assets = [...new Set(html.match(/\/_next\/static\/[^"'\s)?#\\]+/g) ?? [])];
  const missing = assets.filter((a) => !existsSync(join(root, ".next", decodeURIComponent(a.slice("/_next/".length)))));
  if (!assets.length) return { ok: false, why: "the page references no /_next/static asset" };
  if (missing.length) return { ok: false, why: `${missing.length} of ${assets.length} asset(s) are not in this build, e.g. ${missing[0]}` };
  return { ok: true, why: `${assets.length} asset(s), all in this build's .next/static` };
}
async function answers() {
  try {
    return (await fetch(`${LOCAL}/`)).ok;
  } catch {
    return false;
  }
}

const codes = {};
for (const p of PAGES) codes[`snap ${p}`] = await run(`snap production ${p}`, [script("check-rendered-text.mjs"), "snap", PROD + p, snapFile(p)]);
if (await answers()) {
  console.log(`RESULT: FAIL — something already answers on ${LOCAL}; refusing to read evidence from it`);
  process.exit(1);
}
codes.build = await run("next build (flag ON, a)", [next, "build"], ENV);
if (codes.build) {
  console.log("RESULT: FAIL — the build failed");
  process.exit(1);
}
const server = spawn(process.execPath, [next, "start", "-p", String(PORT), "-H", "127.0.0.1"], {
  cwd: root,
  env: { ...process.env, ...ENV },
  stdio: "ignore",
});
console.log(`server pid ${server.pid}`);
try {
  const until = Date.now() + 60000;
  let up = false;
  while (Date.now() < until && server.exitCode === null) {
    if ((up = await answers())) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  const ownStart = up ? await servedFromThisBuild("/about") : { ok: false, why: "did not answer" };
  console.log(`serving this build (before the legs): ${ownStart.ok ? "yes" : "NO"} — ${ownStart.why}`);
  codes.serve = ownStart.ok && server.exitCode === null ? 0 : 1;
  if (!codes.serve) {
    codes.faces = await run("pass faces (build)", [script("check-pass-faces.mjs"), LOCAL, "--json", join(out, "faces-build.json")]);
    codes.glyphs = await run("glyph source (build)", [script("check-glyph-source.mjs"), LOCAL, "--paths", "/,/cycles,/methods", "--json", join(out, "glyphs-build.json")]);
    for (const [w, h] of [[320, 568], [360, 560], [390, 664]]) {
      codes[`folds ${w}`] = await run(`entry folds ${w}x${h} (build)`, [script("check-entry-folds.mjs"), LOCAL, "--width", String(w), "--height", String(h)]);
    }
    // First-screen frames of /cycles for a human frame read (2026-11-29 manager review): a
    // geometry number is not a frame read. Saved under tmp/prose-faces/, judged by eye.
    try {
      const { chromium } = await import("../../scripts/lib/no-analytics-playwright.mjs");
      const browser = await chromium.launch();
      for (const [w, h] of [[320, 568], [360, 560], [390, 664], [600, 800]]) {
        const page = await browser.newPage({ viewport: { width: w, height: h } });
        await page.goto(`${LOCAL}/cycles`, { waitUntil: "load" });
        await page.evaluate(() => document.fonts.ready);
        const file = join(out, `frame-build-cycles-${w}x${h}.png`);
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
    for (const p of PAGES) codes[`text ${p}`] = await run(`rendered text ${p}: production -> build`, [script("check-rendered-text.mjs"), "diff", snapFile(p), LOCAL + p]);
    const ownEnd = await servedFromThisBuild("/methods");
    console.log(`serving this build (after the legs): ${ownEnd.ok ? "yes" : "NO"} — ${ownEnd.why}`);
    codes.serveAtEnd = ownEnd.ok ? 0 : 1;
  }
} finally {
  await stopTree(server.pid);
  console.log(`stopped server tree ${server.pid}`);
}
console.log(`\nexits: ${JSON.stringify(codes)}`);
const required = ["build", "serve", "serveAtEnd", "faces", "glyphs", "frames", "folds 320", "folds 360", "folds 390", ...PAGES.map((p) => `text ${p}`)];
const missing = required.filter((k) => !(k in codes));
if (missing.length) console.log(`not run: ${missing.join(", ")}`);
const ok = missing.length === 0 && Object.values(codes).every((c) => c === 0);
console.log(`RESULT: ${ok ? "PASS" : "FAIL"}`);
process.exit(ok ? 0 : 1);
