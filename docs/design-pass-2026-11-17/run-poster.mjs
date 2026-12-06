// I-102 (2026-12-03): every check for moving /poster into the design pass, in ONE heavy-gate
// admission.
//
//   node docs/design-pass-2026-11-17/run-poster.mjs                 BUILD run (via heavy-run.mjs)
//   node docs/design-pass-2026-11-17/run-poster.mjs --origin <url>  LIVE run, after the deploy
//
// BUILD run:
// 1. Measures production's /poster as the "before" (production is in sync with the base tree:
//    check-deployed-sha-drift at the start of the day).
// 2. Builds the working tree with the flag on (NEXT_PUBLIC_DESIGN_PASS_VARIANT=a, as production)
//    and serves it on 127.0.0.1:3934.
// 3. Measures the build the same way, and compares: the page's whole textContent (whitespace
//    collapsed) must be identical, and no row description (`h3 + p`) may be newly clipped.
// 4. On the build: check-pass-faces --paths /poster, the PNG the "Download PNG" button saves (its
//    pixel size, and a copy kept for a read by eye), full-page frames at 1280 and 390, and
//    check-entry-folds at 320x568, 360x560 and 390x664.
// LIVE run: the same legs against <origin>, with no build and no before/after compare (the build
// run already compared the text; production IS the after).
//
// Blind to: how the faces LOOK (the frames and the PNG are read by eye, under tmp/poster/);
// whether the PNG's glyphs are Plex (html-to-image re-embeds the fonts; only the eye-read sees a
// fallback); a synthesised slant that check-pass-faces would not see (the eye-read again; the
// computed style is printed per element); the flag-off build (judged by inspection: every new
// selector starts `[data-dp="poster"]`, and the inline italic is kept when the flag is unset).
// Whose server answered is decided by content (servedFromThisBuild), as in run-curve-file.mjs: a
// guard against a collision on the port, not a proof of ownership; a stale flag-on server whose
// assets happen to be in .next would pass it, and the build run refuses to start if anything
// already answers on the port. The LIVE run has no identity check: pair it with
// check-deployed-sha-drift, and note that check-pass-faces compares the final pathname and status
// only, so a redirect to another host ending at /poster would be read (Codex r1, recorded).
// I-104 (2026-12-04): the `clipped` leg finds each row description by structure (`h3 + p`) and
// wants exactly one per cycle in cycles.json, none whose own box overflows (scrollWidth or
// scrollHeight past its client size), and none hidden by `visibility` or a zero `opacity`
// (checkVisibility with those two options, and only those; every match counts, Codex r1). It claims
// nothing else about whether a reader can SEE the text: a paint effect (filter, clip-path, colour,
// covering element) is the eye-read's job, by choice (Codex r2 found filter: opacity(0); per
// portable rule 2 the check claims less rather than growing a matcher per CSS property). The 1px
// tolerance is DELIBERATE: scroll and client sizes are rounded to whole pixels separately. Also
// blind to clipping by an ANCESTOR's overflow, and at 390 to the difference between a sheet you pan
// sideways and one cut off. Red arm: `--origin <url> --inject-css "h3 + p { visibility: hidden }"`
// must print hidden 10. --inject-css is accepted with --origin only (a build run refuses it); such a
// run ends "RESULT: RED-ARM" (exit 1, never PASS), echoes the CSS as one quoted JSON string, and
// writes its frames and PNG under a "live-inject" tag, so it cannot stand in for evidence.
// textContent is compared whitespace-collapsed over the whole page, controls included, so a space
// swapped for a no-break space would read identical (Codex r1 LOW, recorded; the diff edits no
// text node).
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..", "..");
const next = join(root, "node_modules/next/dist/bin/next");
const script = (name) => join(root, "scripts", name);
const PROD = "https://sinusoidalhistory.com";
const PORT = 3934;
// A flag whose value is missing or is another flag is refused (Codex 12-04 r2 LOW).
function flagValue(name) {
  const i = process.argv.indexOf(name);
  if (i < 0) return null;
  const v = process.argv[i + 1];
  if (!v || v.startsWith("--")) {
    console.log(`RESULT: USAGE — ${name} needs a value`);
    process.exit(2);
  }
  return v;
}
const LIVE = flagValue("--origin");
const BASE = LIVE ?? `http://127.0.0.1:${PORT}`;
// Red arm only: CSS added to the measured page (never the "before"), e.g. "h3 + p { visibility: hidden }".
// A run with it can never read PASS, and its files carry an "inject" tag (Codex r2 MEDIUM).
// LIVE runs only (Codex r3): the build run's shared "before" files and its port refusal stay
// untouched. A value starting with "--" is refused by flagValue (DELIBERATE: fails closed).
const INJECT = flagValue("--inject-css");
if (INJECT && !LIVE) {
  console.log("RESULT: USAGE — --inject-css is a red arm for a LIVE run (--origin <url>) only");
  process.exit(2);
}
if (INJECT) console.log(`INJECTED CSS (red arm; never evidence of the page): ${JSON.stringify(INJECT)}`);
const ENV = { NEXT_PUBLIC_DESIGN_PASS_VARIANT: "a" };
const out = join(root, "tmp", "poster");
mkdirSync(out, { recursive: true });
const tag = (LIVE ? "live" : "build") + (INJECT ? "-inject" : "");
const cyclesJson = JSON.parse(readFileSync(join(root, "src", "data", "cycles.json"), "utf8"));
const CYCLE_COUNT = (Array.isArray(cyclesJson) ? cyclesJson : cyclesJson.cycles).length;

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
async function answers() {
  try {
    return (await fetch(`${BASE}/`)).ok;
  } catch {
    return false;
  }
}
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

// Runs in the page. The page root is the element holding the Download PNG button (the same on
// both trees, so the before needs no attribute).
function measurePage() {
  const button = [...document.querySelectorAll("button")].find((b) => /Download PNG/.test(b.textContent));
  const pageRoot = button?.closest(".min-h-screen");
  if (!pageRoot) return { error: "no poster root" };
  const whole = pageRoot.textContent.replace(/\s+/g, " ").trim();
  const visible = (el) => el.getClientRects().length > 0;
  // I-104 (2026-12-04): a row description is the <p> right after the row's <h3>, found by
  // STRUCTURE, not by class (the old `.truncate` selector read "0 of 0" once the class went, a pass
  // for the wrong reason). Clipped = the box overflows either way, so a line-clamp is caught too.
  // No visibility FILTER (Codex 12-04 r1): a filter let an unrelated h3 + p refill the count when a
  // real description was hidden. Every match counts, and a hidden one is its own failure.
  const descs = [...pageRoot.querySelectorAll("h3 + p")];
  const truncated = descs
    .filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
    .map((el) => el.textContent.trim().slice(0, 60));
  const hidden = descs
    .filter((el) => !el.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
    .map((el) => el.textContent.trim().slice(0, 60));
  const truncateCount = descs.length;
  const own = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const faces = [...pageRoot.querySelectorAll("*")]
    .filter((el) => own(el) && visible(el) && !el.closest("svg"))
    .map((el) => {
      const cs = getComputedStyle(el);
      return `${cs.fontFamily.split(",")[0].replace(/["']/g, "").trim()} ${cs.fontWeight} ${cs.fontStyle} ${cs.textTransform} | ${el.textContent.trim().replace(/\s+/g, " ").slice(0, 40)}`;
    });
  return { root: pageRoot.getAttribute("data-dp"), whole, truncated, hidden, truncateCount, faces };
}

async function measure(base, label, browser) {
  const res = {};
  for (const [w, h] of [[1280, 900], [390, 664]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(`${base}/poster`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    if (INJECT && label !== "before") await page.addStyleTag({ content: INJECT });
    res[`${w}`] = await page.evaluate(measurePage);
    const file = join(out, `frame-${label}-${w}.png`);
    await page.screenshot({ path: file, fullPage: true });
    console.log(`${label} ${w}x${h}: root ${JSON.stringify(res[`${w}`].root)}, ${res[`${w}`].whole?.length} chars, ${res[`${w}`].truncated?.length} of ${res[`${w}`].truncateCount} row descriptions clipped · frame ${file}`);
    await page.close();
  }
  writeFileSync(join(out, `measure-${label}.json`), JSON.stringify(res, null, 1));
  return res;
}

async function legs(codes, browser) {
  // --expect-root poster: a page with another root, or none, fails instead of passing (Codex r1).
  codes.faces = await run(`check-pass-faces --paths /poster (${tag})`, [script("check-pass-faces.mjs"), BASE, "--paths", "/poster", "--expect-root", "poster"]);

  // The PNG the button saves: 2x the 1200px sheet.
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await page.goto(`${BASE}/poster`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const button = page.getByRole("button", { name: "Download PNG" });
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 30000 }), button.click()]);
  const path = join(out, `saved-${tag}-${download.suggestedFilename()}`);
  await download.saveAs(path);
  const png = readFileSync(path);
  const w = png.readUInt32BE(16);
  const h = png.readUInt32BE(20);
  const ok = /^sinusoidal-history-\d{4}\.png$/.test(download.suggestedFilename()) && w === 2400 && h >= 1600 && png.length > 50000;
  console.log(`png: ${download.suggestedFilename()} ${w}x${h} ${png.length} bytes -> ${ok ? "ok" : "FAIL"} (saved ${path}; read it by eye)`);
  codes.png = ok ? 0 : 1;
  await page.close();

  for (const [fw, fh] of [[320, 568], [360, 560], [390, 664]]) {
    codes[`folds ${fw}`] = await run(`entry folds ${fw}x${fh} (${tag})`, [script("check-entry-folds.mjs"), BASE, "--width", String(fw), "--height", String(fh)]);
  }
}

const codes = {};
let server = null;
const { chromium } = await import("../../scripts/lib/no-analytics-playwright.mjs");
const browser = await chromium.launch();
try {
  let before = null;
  if (!LIVE) {
    before = await measure(PROD, "before", browser);
    if (await answers()) {
      console.log(`RESULT: FAIL — something already answers on ${BASE}; refusing to read evidence from it`);
      process.exit(1);
    }
    codes.build = await run("next build (flag ON, a)", [next, "build"], ENV);
    if (codes.build) throw new Error("the build failed");
    server = spawn(process.execPath, [next, "start", "-p", String(PORT), "-H", "127.0.0.1"], {
      cwd: root,
      env: { ...process.env, ...ENV },
      stdio: "ignore",
    });
    console.log(`server pid ${server.pid}`);
    const until = Date.now() + 60000;
    let up = false;
    while (Date.now() < until && server.exitCode === null) {
      if ((up = await answers())) break;
      await new Promise((r) => setTimeout(r, 500));
    }
    const own = up ? await servedFromThisBuild("/poster") : { ok: false, why: "did not answer" };
    console.log(`serving this build (before the legs): ${own.ok ? "yes" : "NO"} — ${own.why}`);
    codes.serve = own.ok && server.exitCode === null ? 0 : 1;
    if (codes.serve) throw new Error("not serving this build");
  }
  const after = await measure(BASE, tag, browser);
  // The measured page itself is gated in BOTH modes (Codex r1 MEDIUM: the live run never checked
  // that it found the poster, or that the poster carried its root).
  let found = 0;
  for (const [k, m] of Object.entries(after)) {
    const ok = !m.error && m.root === "poster";
    console.log(`measured ${tag} ${k}: ${m.error ?? `root ${JSON.stringify(m.root)}`} -> ${ok ? "ok" : "FAIL"}`);
    if (!ok) found++;
  }
  codes.measured = found ? 1 : 0;
  // I-104: every cycle's description is on the sheet and none is clipped, at both viewports. The
  // expected count comes from the data, so a selector that finds nothing reads FAIL, never 0 of 0.
  let clipFails = 0;
  for (const [k, m] of Object.entries(after)) {
    const ok = !m.error && m.truncateCount === CYCLE_COUNT && m.truncated.length === 0 && m.hidden.length === 0;
    console.log(`clipped ${tag} ${k}: ${m.error ?? `${m.truncated.length} of ${m.truncateCount} (want 0 of ${CYCLE_COUNT}), hidden ${m.hidden.length}`}${m.truncated?.length ? ` ${JSON.stringify(m.truncated)}` : ""}${m.hidden?.length ? ` hidden ${JSON.stringify(m.hidden)}` : ""} -> ${ok ? "ok" : "FAIL"}`);
    if (!ok) clipFails++;
  }
  codes.clipped = clipFails ? 1 : 0;
  if (before) {
    let fails = 0;
    for (const k of Object.keys(before)) {
      const a = before[k];
      const b = after[k];
      if (a.error || b.error) {
        console.log(`compare ${k}: ${a.error ?? ""} ${b.error ?? ""} -> FAIL`);
        fails++;
        continue;
      }
      const same = a.whole === b.whole;
      console.log(`compare ${k}: whole textContent ${same ? "identical" : "DIFFERENT"} (${a.whole.length} -> ${b.whole.length} chars)`);
      if (!same) fails++;
      const was = new Set(a.truncated);
      const newly = b.truncated.filter((t) => !was.has(t));
      console.log(`compare ${k}: row descriptions clipped ${a.truncated.length} of ${a.truncateCount} -> ${b.truncated.length} of ${b.truncateCount}, newly clipped ${newly.length}${newly.length ? ` ${JSON.stringify(newly)}` : ""}`);
      if (newly.length) fails++;
      if (b.root !== "poster") {
        console.log(`compare ${k}: the build's root is ${JSON.stringify(b.root)}, wanted "poster" -> FAIL`);
        fails++;
      }
    }
    codes.compare = fails ? 1 : 0;
  }
  console.log(`\n--- faces on ${tag} (1280; family weight style transform | text)`);
  for (const f of after["1280"].faces ?? []) console.log(`  ${f}`);
  await legs(codes, browser);
  if (server) {
    const ownEnd = await servedFromThisBuild("/poster");
    console.log(`serving this build (after the legs): ${ownEnd.ok ? "yes" : "NO"} — ${ownEnd.why}`);
    codes.serveAtEnd = ownEnd.ok ? 0 : 1;
  }
} catch (e) {
  console.log(`leg threw: ${e.message}`);
  codes.threw = 1;
} finally {
  await browser.close();
  if (server) {
    await stopTree(server.pid);
    console.log(`stopped server tree ${server.pid}`);
  }
}
console.log(`\nexits: ${JSON.stringify(codes)}`);
const required = ["measured", "clipped", "faces", "png", "folds 320", "folds 360", "folds 390", ...(LIVE ? [] : ["build", "serve", "compare", "serveAtEnd"])];
const missing = required.filter((k) => !(k in codes));
if (missing.length) console.log(`not run: ${missing.join(", ")}`);
const ok = !INJECT && missing.length === 0 && Object.values(codes).every((c) => c === 0);
if (INJECT) console.log("RESULT: RED-ARM — CSS was injected, so this run is never a PASS (read the clipped lines above)");
else console.log(`RESULT: ${ok ? "PASS" : "FAIL"}`);
process.exit(ok ? 0 : 1);
