// I-096 (2026-11-30): every check for the per-cycle curve file in ONE heavy-gate admission.
//
//   node docs/claims/run-curve-file.mjs [--origin https://sinusoidalhistory.com]
//
// Without --origin (the BUILD run):
// 1. Snaps production's rendered text on all ten /cycles/<slug> pages (the "before": production is
//    in sync with the base tree, check-deployed-sha-drift at the start of the day).
// 2. Builds the working tree with the flag on (NEXT_PUBLIC_DESIGN_PASS_VARIANT=a, as production) and
//    serves it on 127.0.0.1:3933.
// 3. Reads, on the build: each page's rendered-text line MULTISET against production (a paired page
//    may gain exactly "Curve SVG ↓" and "Curve PNG ↓" and lose nothing; the unpaired page is
//    identical); each /cycles/<slug>/curve.svg (200 + image/svg+xml with explicit width/height for
//    a paired cycle, 404 for the unpaired one); a frame of every file at 1200px; the PNG the button
//    saves on two pages (its name, and its pixel size = 2x the SVG's width/height, so the aspect
//    holds); the file's own background, read as a pixel of the file drawn on a black canvas; and
//    check-entry-folds at 320x568, 360x560 and 390x664.
// With --origin (the LIVE run, after the deploy): the same file, frame, PNG, background and fold
// reads against that origin, and no build and no text diff (production IS the after).
//
// Whose server answered is decided by content, as in run-prose-faces.mjs (servedFromThisBuild):
// a guard against a collision on the port, not a proof of ownership. Blind to: how a file looks to
// a person (the frames are judged by eye, saved under tmp/curve-file/); viewers other than Chromium;
// the PNG button on a browser that refuses canvas export. Run it through heavy-run.mjs.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..", "..");
const next = join(root, "node_modules/next/dist/bin/next");
const script = (name) => join(root, "scripts", name);
const PROD = "https://sinusoidalhistory.com";
const PORT = 3933;
const originArg = process.argv.indexOf("--origin");
const LIVE = originArg > 0 ? process.argv[originArg + 1] : null;
const BASE = LIVE ?? `http://127.0.0.1:${PORT}`;
const ENV = { NEXT_PUBLIC_DESIGN_PASS_VARIANT: "a" };
const out = join(root, "tmp", "curve-file");
mkdirSync(out, { recursive: true });
const cycles = JSON.parse(readFileSync(join(root, "src", "data", "cycles.json"), "utf8"));
const series = JSON.parse(readFileSync(join(root, "src", "data", "series.json"), "utf8"));
const list = (Array.isArray(cycles) ? cycles : cycles.cycles).map((c) => ({
  id: c.id,
  slug: c.id.replace(/_/g, "-"),
  paired: (Array.isArray(series) ? series : series.series).some((s) => s.associated_cycle_id === c.id),
}));
const tag = LIVE ? "live" : "build";
const snapFile = (slug, side) => join(out, `${side}-${slug}.txt`);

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
  for (const [l, n] of b) for (let i = (a.get(l) ?? 0); i < n; i++) added.push(l);
  for (const [l, n] of a) for (let i = (b.get(l) ?? 0); i < n; i++) removed.push(l);
  return { added, removed };
}

async function legs(codes) {
  // Files: 200 + SVG + explicit size for paired, 404 for unpaired.
  const sizes = {};
  let fileFails = 0;
  for (const c of list) {
    const res = await fetch(`${BASE}/cycles/${c.slug}/curve.svg`);
    const body = await res.text();
    const type = res.headers.get("content-type") ?? "";
    const m = /^<svg[^>]*\swidth="(\d+)" height="(\d+)"/.exec(body);
    const ok = c.paired ? res.status === 200 && type.startsWith("image/svg+xml") && Boolean(m) : res.status === 404;
    if (m) sizes[c.slug] = { w: Number(m[1]), h: Number(m[2]) };
    console.log(`file ${c.slug}: HTTP ${res.status} ${type}${m ? ` ${m[1]}x${m[2]}` : ""} -> ${ok ? "ok" : "FAIL"} (expected ${c.paired ? "200 svg" : "404"})`);
    if (!ok) fileFails++;
  }
  codes.files = fileFails ? 1 : 0;

  const { chromium } = await import("../../scripts/lib/no-analytics-playwright.mjs");
  const browser = await chromium.launch();
  try {
    // Frames of every file, for a read by eye.
    for (const c of list.filter((x) => x.paired)) {
      const page = await browser.newPage({ viewport: { width: 1200, height: sizes[c.slug]?.h ?? 700 } });
      await page.goto(`${BASE}/cycles/${c.slug}/curve.svg`, { waitUntil: "load" });
      const file = join(out, `frame-${tag}-${c.slug}.png`);
      await page.screenshot({ path: file });
      console.log(`frame ${file}`);
      await page.close();
    }
    codes.frames = 0;

    // The PNG the button saves, on two pages (both hatched: every paired verdict is
    // not testable on 2026-11-30, so no unhatched case exists to sample).
    let pngFails = 0;
    for (const slug of ["khaldun", "kondratiev"]) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
      await page.goto(`${BASE}/cycles/${slug}`, { waitUntil: "load" });
      const button = page.getByRole("button", { name: "Curve PNG ↓" });
      const [download] = await Promise.all([page.waitForEvent("download", { timeout: 20000 }), button.click()]);
      const path = join(out, `saved-${tag}-${download.suggestedFilename()}`);
      await download.saveAs(path);
      const png = readFileSync(path);
      const w = png.readUInt32BE(16);
      const h = png.readUInt32BE(20);
      const want = sizes[slug];
      const ok =
        download.suggestedFilename() === `${slug}-curve.png` && want && w === want.w * 2 && h === want.h * 2 && png.length > 20000;
      console.log(`png ${slug}: ${download.suggestedFilename()} ${w}x${h} ${png.length} bytes (svg ${want?.w}x${want?.h}) -> ${ok ? "ok" : "FAIL"}`);
      if (!ok) pngFails++;
      await page.close();
    }
    codes.png = pngFails ? 1 : 0;

    // The file paints its own background: draw it on a black canvas and read a corner pixel.
    const page = await browser.newPage();
    await page.goto(`${BASE}/cycles/khaldun`, { waitUntil: "load" });
    const pixel = await page.evaluate(async () => {
      const img = new Image();
      img.src = "/cycles/khaldun/curve.svg";
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      return [...ctx.getImageData(4, 4, 1, 1).data];
    });
    const paperOk = pixel[0] > 240 && pixel[1] > 240 && pixel[2] > 230;
    console.log(`background over black: rgba(${pixel.join(",")}) -> ${paperOk ? "ok (paper)" : "FAIL"}`);
    codes.background = paperOk ? 0 : 1;
    await page.close();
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
  for (const c of list) {
    codes[`snap ${c.slug}`] = await run(`snap production /cycles/${c.slug}`, [script("check-rendered-text.mjs"), "snap", `${PROD}/cycles/${c.slug}`, snapFile(c.slug, "before")]);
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
    const own = up ? await servedFromThisBuild("/cycles/khaldun") : { ok: false, why: "did not answer" };
    console.log(`serving this build (before the legs): ${own.ok ? "yes" : "NO"} — ${own.why}`);
    codes.serve = own.ok && server.exitCode === null ? 0 : 1;
  }
  if (!codes.serve) {
    if (!LIVE) {
      let textFails = 0;
      for (const c of list) {
        // A failed snap must not leave an earlier run's file to compare (Codex r1 on ae42eee).
        rmSync(snapFile(c.slug, "after"), { force: true });
        const snapCode = await run(`snap build /cycles/${c.slug}`, [script("check-rendered-text.mjs"), "snap", `${BASE}/cycles/${c.slug}`, snapFile(c.slug, "after")]);
        if (snapCode !== 0 || !existsSync(snapFile(c.slug, "after"))) {
          console.log(`text ${c.slug}: the build snapshot failed (exit ${snapCode}) -> FAIL`);
          textFails++;
          continue;
        }
        const { added, removed } = multisetDelta(readFileSync(snapFile(c.slug, "before"), "utf8"), readFileSync(snapFile(c.slug, "after"), "utf8"));
        const expected = c.paired ? ["Curve PNG ↓", "Curve SVG ↓"] : [];
        const ok = removed.length === 0 && JSON.stringify([...added].sort()) === JSON.stringify(expected);
        console.log(`text ${c.slug}: added ${JSON.stringify(added)} removed ${JSON.stringify(removed)} -> ${ok ? "ok" : "FAIL"}`);
        if (!ok) textFails++;
      }
      codes.text = textFails ? 1 : 0;
    }
    await legs(codes);
    if (server) {
      const ownEnd = await servedFromThisBuild("/cycles/kondratiev");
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
const required = ["files", "frames", "png", "background", "folds 320", "folds 360", "folds 390", ...(LIVE ? [] : ["build", "serve", "serveAtEnd", "text"])];
const missing = required.filter((k) => !(k in codes));
if (missing.length) console.log(`not run: ${missing.join(", ")}`);
const ok = missing.length === 0 && Object.values(codes).every((c) => c === 0);
console.log(`RESULT: ${ok ? "PASS" : "FAIL"}`);
process.exit(ok ? 0 : 1);
