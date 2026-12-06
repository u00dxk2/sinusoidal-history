// I-103 (2026-12-06): every check for /embed/docs joining the design pass, in ONE heavy-gate admission.
//
//   node docs/claims/run-i103.mjs [--origin https://sinusoidalhistory.com]
//
// Without --origin (the BUILD run):
// 1. Snaps production's rendered text on /embed/docs, /colophon and /methods (the "before": production
//    is in sync with the base tree, check-deployed-sha-drift at the start of the day).
// 2. Builds the working tree with the flag on (NEXT_PUBLIC_DESIGN_PASS_VARIANT=a, as production) and
//    serves it on 127.0.0.1:3934.
// 3. Reads, on the build: each page's rendered-text line multiset against production (faces only, so
//    identical); check-pass-faces on /embed/docs (root must be "prose") and on the default prose
//    pages; two red-arms of the faces check (code forced into a shipped web face at 400 must FAIL; prose
//    forced into a system monospace must FAIL, so the code rule exempts code only); check-entry-folds
//    at 320x568, 360x560 and 390x664; frames of /embed/docs at 1280x900 and 390x664, full page,
//    saved under tmp/i103/ for a read by eye.
// With --origin (the LIVE run, after the deploy): the faces reads, the red-arms and the frames against
// that origin, and no build and no text diff (production IS the after).
//
// Whose server answered is decided by content (servedFromThisBuild, as in run-curve-file.mjs): a
// guard against a collision on the port, not a proof of ownership. Blind to: how the page looks to a
// person (the frames are judged by eye); the flag-off build (unchanged by construction: the attribute
// is omitted and every new CSS rule is scoped to [data-dp]); browsers other than Chromium.
// Run it through the shared heavy gate.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..", "..");
const next = join(root, "node_modules/next/dist/bin/next");
const script = (name) => join(root, "scripts", name);
const PROD = "https://sinusoidalhistory.com";
const PORT = 3934;
const originArg = process.argv.indexOf("--origin");
const LIVE = originArg > 0 ? process.argv[originArg + 1] : null;
const BASE = LIVE ?? `http://127.0.0.1:${PORT}`;
const ENV = { NEXT_PUBLIC_DESIGN_PASS_VARIANT: "a" };
const out = join(root, "tmp", "i103");
mkdirSync(out, { recursive: true });
const tag = LIVE ? "live" : "build";
const TEXT_PAGES = ["/embed/docs", "/colophon", "/methods"];
const snapFile = (path, side) => join(out, `${side}${path.replace(/\//g, "_")}.txt`);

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
async function servedFromThisBuild(path) {
  let html;
  try {
    html = await (await fetch(`${BASE}${path}`)).text();
  } catch {
    return { ok: false, why: "no answer" };
  }
  const assets = [...new Set(html.match(/\/_next\/static\/[^"'\s)?#\\]+/g) ?? [])];
  const missing = assets.filter((a) => !existsSync(join(root, ".next", decodeURIComponent(a.slice("/_next/".length)))));
  if (!assets.length) return { ok: false, why: "the page references no /_next/static asset" };
  if (missing.length) return { ok: false, why: `${missing.length} of ${assets.length} asset(s) are not in this build` };
  return { ok: true, why: `${assets.length} asset(s), all in this build's .next/static` };
}
async function answers() {
  try {
    return (await fetch(`${BASE}/`)).ok;
  } catch {
    return false;
  }
}
const multiset = (text) => {
  const m = new Map();
  for (const l of text.split("\n")) m.set(l, (m.get(l) ?? 0) + 1);
  return m;
};
function multisetDelta(before, after) {
  const a = multiset(before);
  const b = multiset(after);
  const added = [];
  const removed = [];
  for (const [l, n] of b) for (let i = a.get(l) ?? 0; i < n; i++) added.push(l);
  for (const [l, n] of a) for (let i = b.get(l) ?? 0; i < n; i++) removed.push(l);
  return { added, removed };
}

async function legs(codes) {
  const faces = script("check-pass-faces.mjs");
  codes["faces embed/docs"] = await run(`faces /embed/docs (${tag})`, [faces, BASE, "--paths", "/embed/docs", "--expect-root", "prose", "--json", join(out, `faces-embed-docs-${tag}.json`)]);
  codes["faces prose pages"] = await run(`faces default prose pages (${tag})`, [faces, BASE]);
  // Red-arms: each must exit 1. Recorded as 0 when it does (the check went red as it should).
  // Weight stays 400 and the face is the shipped Plex Serif 400, so only the code rule's web-font
  // branch can fail it (Codex r1 on b7fee60: forcing 600 too let the weight branch mask it).
  // Codex r2 on 018fe17: an exit 1 alone could come from a page that failed to load. So the red-arm
  // counts only when its JSON report holds both viewport legs, each with at least one rejected run,
  // and every rejection the JSON records names the web-font branch.
  const redJson = join(out, `redarm-code-${tag}.json`);
  rmSync(redJson, { force: true });
  const redCode = await run(`RED-ARM code in a web face at 400 (${tag})`, [faces, BASE, "--paths", "/embed/docs", "--json", redJson, "--inject-css", "[data-dp] :is(code,pre){font-family:var(--dp-text)!important;font-weight:400!important}"]);
  let redWhy = "no JSON report";
  if (existsSync(redJson)) {
    const legsRead = JSON.parse(readFileSync(redJson, "utf8")).pages.filter((pg) => Array.isArray(pg.bad));
    const allWebFont = legsRead.every((pg) => pg.bad.length > 0 && pg.bad.every((b) => b.why.startsWith("code drawn by web font")));
    // Says what the JSON shows and no more: it cannot rule out a second failure the report does not
    // record (a CDP read short of the tagged runs is counted as a failure but not written to the
    // JSON; Codex r3 on 49b8e63).
    redWhy = legsRead.length === 2 && allWebFont ? "both legs report web-font rejections of code, and no other rejection" : `legs read ${legsRead.length}, all rejections web-font: ${allWebFont}`;
  }
  const redOk = redCode === 1 && redWhy.startsWith("both legs");
  console.log(`red-arm code->web face: exit ${redCode}, ${redWhy} -> ${redOk ? "ok (went RED with web-font rejections)" : "FAIL"}`);
  codes["red-arm code"] = redOk ? 0 : 1;
  const redProse = await run(`RED-ARM prose in a system monospace (${tag})`, [faces, BASE, "--paths", "/about", "--inject-css", "[data-dp] p{font-family:ui-monospace,Consolas,monospace!important;font-weight:400!important}"]);
  console.log(`red-arm prose->monospace: exit ${redProse} -> ${redProse === 1 ? "ok (went RED)" : "FAIL (did not go red)"}`);
  codes["red-arm prose"] = redProse === 1 ? 0 : 1;

  const { chromium } = await import("../../scripts/lib/no-analytics-playwright.mjs");
  const browser = await chromium.launch();
  try {
    for (const [w, h] of [[1280, 900], [390, 664]]) {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      await page.goto(`${BASE}/embed/docs`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const file = join(out, `frame-${tag}-embed-docs-${w}.png`);
      await page.screenshot({ path: file, fullPage: true });
      console.log(`frame ${file} (horizontal overflow ${overflow}px)`);
      codes[`overflow ${w}`] = overflow > 0 ? 1 : 0;
      await page.close();
    }
  } finally {
    await browser.close();
  }

  for (const [w, h] of [[320, 568], [360, 560], [390, 664]]) {
    codes[`folds ${w}`] = await run(`entry folds ${w}x${h} (${tag})`, [script("check-entry-folds.mjs"), BASE, "--width", String(w), "--height", String(h)]);
  }
}

const codes = {};
let server = null;
if (!LIVE) {
  for (const p of TEXT_PAGES) {
    codes[`snap ${p}`] = await run(`snap production ${p}`, [script("check-rendered-text.mjs"), "snap", `${PROD}${p}`, snapFile(p, "before")]);
  }
  if (await answers()) {
    console.log(`RESULT: FAIL — something already answers on ${BASE}; refusing to read evidence from it`);
    process.exit(1);
  }
  codes.build = await run("next build (flag ON, a)", [next, "build"], ENV);
  if (codes.build) {
    console.log("RESULT: FAIL — the build failed");
    process.exit(1);
  }
  server = spawn(process.execPath, [next, "start", "-p", String(PORT), "-H", "127.0.0.1"], {
    cwd: root,
    env: { ...process.env, ...ENV },
    stdio: "ignore",
  });
  console.log(`server pid ${server.pid}`);
}
try {
  if (server) {
    const until = Date.now() + 60000;
    let up = false;
    while (Date.now() < until && server.exitCode === null) {
      if ((up = await answers())) break;
      await new Promise((r) => setTimeout(r, 500));
    }
    const own = up ? await servedFromThisBuild("/embed/docs") : { ok: false, why: "did not answer" };
    console.log(`serving this build (before the legs): ${own.ok ? "yes" : "NO"} — ${own.why}`);
    codes.serve = own.ok && server.exitCode === null ? 0 : 1;
  }
  if (!codes.serve) {
    if (!LIVE) {
      let textFails = 0;
      for (const p of TEXT_PAGES) {
        rmSync(snapFile(p, "after"), { force: true });
        const snapCode = await run(`snap build ${p}`, [script("check-rendered-text.mjs"), "snap", `${BASE}${p}`, snapFile(p, "after")]);
        if (snapCode !== 0 || !existsSync(snapFile(p, "after"))) {
          console.log(`text ${p}: the build snapshot failed (exit ${snapCode}) -> FAIL`);
          textFails++;
          continue;
        }
        const { added, removed } = multisetDelta(readFileSync(snapFile(p, "before"), "utf8"), readFileSync(snapFile(p, "after"), "utf8"));
        const ok = added.length === 0 && removed.length === 0;
        console.log(`text ${p}: added ${JSON.stringify(added)} removed ${JSON.stringify(removed)} -> ${ok ? "ok (identical)" : "FAIL"}`);
        if (!ok) textFails++;
      }
      codes.text = textFails ? 1 : 0;
    }
    await legs(codes);
    if (server) {
      const ownEnd = await servedFromThisBuild("/colophon");
      console.log(`serving this build (after the legs): ${ownEnd.ok ? "yes" : "NO"} — ${ownEnd.why}`);
      codes.serveAtEnd = ownEnd.ok ? 0 : 1;
    }
  }
} catch (e) {
  console.log(`leg threw: ${e.message}`);
  codes.threw = 1;
} finally {
  if (server) {
    await stopTree(server.pid);
    console.log(`stopped server tree ${server.pid}`);
  }
}
console.log(`\nexits: ${JSON.stringify(codes)}`);
const required = ["faces embed/docs", "faces prose pages", "red-arm code", "red-arm prose", "overflow 1280", "overflow 390", "folds 320", "folds 360", "folds 390", ...(LIVE ? [] : ["build", "serve", "serveAtEnd", "text"])];
const missing = required.filter((k) => !(k in codes));
if (missing.length) console.log(`not run: ${missing.join(", ")}`);
const ok = missing.length === 0 && Object.values(codes).every((c) => c === 0);
console.log(`RESULT: ${ok ? "PASS" : "FAIL"}`);
process.exit(ok ? 0 : 1);
