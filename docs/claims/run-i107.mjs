// I-107 (2026-12-07): every check for the /embed/docs Copy buttons, in ONE heavy-gate admission.
//
//   node docs/claims/run-i107.mjs [--origin https://sinusoidalhistory.com]
//
// Without --origin (the BUILD run): snaps production's /embed/docs text (the "before"), builds the
// working tree with the design-pass flag on (as production) and serves it on 127.0.0.1:3934, then
// runs the legs. With --origin (the LIVE run, after the deploy): the legs only, against that origin.
// Legs:
//   text   (build run only) the rendered-text line multiset against production: the only change
//          allowed is four added "Copy" lines (the status lines are empty until a tap).
//   faces  check-pass-faces --paths /embed/docs --expect-root prose (0 failed).
//   embed  check-embed-snippets against the origin (the <pre> text it pastes is unchanged).
//   copy   HEADED Chromium at 390x664, touch on, clipboard permission. Each read is scoped to one
//          snippet block. The button is found by its COMPUTED accessible name, 'Copy the "<h3>"
//          snippet'; EVERY button is reached by Tab (counted from the browser's focus starting point, i.e. the last control used, not the page top) and pressed with Enter, and then
//          tapped, and each activation must produce a new writeText call. The string the page passes to writeText is identical to that <pre>'s
//          textContent; the OS clipboard read-back is that text exactly or exactly its CRLF form
//          (Windows); the status line shows "Copied." within 5 s.
//   fail   writeText forced to reject: the status says the snippet is selected and the page
//          selection equals it. stale: a second failed snippet withdraws the first one's
//          "selected", and clearing the selection withdraws the second one's.
//   drift  (live run only) check-deployed-sha-drift --service sinusoidal-history.
//   width  no horizontal overflow at 320x568 and 390x664; a full-page frame at 390 saved to tmp/i107/.
// Blind to: Safari and Firefox clipboard behaviour (Chromium only); how the page looks (the frame is
// read by eye); a real phone's long-press after a failed write.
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
const out = join(root, "tmp", "i107");
mkdirSync(out, { recursive: true });
const tag = LIVE ? "live" : "build";
const SELECTED = "Couldn't copy here. The snippet is selected, so use your device's Copy.";

function run(label, args, env = {}) {
  return new Promise((done) => {
    console.log(`\n--- ${label}`);
    const child = spawn(process.execPath, args, { cwd: root, env: { ...process.env, ...env }, stdio: "inherit" });
    child.on("exit", (code) => done(code ?? 1));
  });
}
function capture(args) {
  return new Promise((done) => {
    const child = spawn(process.execPath, args, { cwd: root, stdio: ["ignore", "pipe", "inherit"] });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.on("exit", (code) => done({ code: code ?? 1, out }));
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

async function copyLegs(codes) {
  const { chromium } = await import("../../scripts/lib/no-analytics-playwright.mjs");
  const browser = await chromium.launch({ headless: false });
  const url = `${BASE}/embed/docs${LIVE ? "?synthetic=1" : ""}`;
  try {
    // Every read is scoped to ONE snippet block (the <pre>'s parent: its h3, <pre>, button and status),
    // the button is found by its COMPUTED accessible name, and a wait that times out FAILS the leg
    // (Codex r1 on 5e7d5aa: global nth() pairing, aria-label reads and swallowed waits).
    const block = (pg, i) => pg.locator(`pre#snippet-${i}`).locator("..");
    async function waitStatus(status) {
      try {
        await status.filter({ hasText: /\S/ }).waitFor({ state: "visible", timeout: 5000 });
        return true;
      } catch {
        return false;
      }
    }

    // copy: permission granted, a touch context, each snippet in turn.
    const ctx = await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true });
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(BASE).origin });
    // Record the exact string the page hands to writeText (the product's own bytes), keeping the
    // caller's receiver, so a detached call still fails as it would without the wrapper. The OS
    // clipboard read-back is judged separately: it must equal the snippet exactly, or exactly its
    // CRLF form (Windows stores text with CRLF line ends); anything else fails.
    await ctx.addInitScript(() => {
      const orig = navigator.clipboard.writeText;
      window.__written = [];
      navigator.clipboard.writeText = function (t) {
        window.__written.push(t);
        return orig.call(this, t);
      };
    });
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: "networkidle" });
    const n = await page.locator("pre[id^='snippet-']").count();
    let copyFails = n === 4 ? 0 : 1;
    console.log(`\n--- copy (${tag}): ${n} snippet block(s) (want 4)`);
    // EVERY button is reached by Tab (from the browser's focus starting point, the last control used) and pressed with Enter, then tapped (Codex r2).
    // Each activation must produce a NEW writeText call (a positive event, not an absence).
    for (let i = 0; i < n; i++) {
      const b = block(page, i);
      const title = (await b.locator("h3").textContent())?.trim() ?? "";
      const want = `Copy the "${title}" snippet`;
      const btn = b.getByRole("button", { name: want, exact: true });
      const named = (await btn.count()) === 1;
      const pre = await page.evaluate((k) => document.getElementById(`snippet-${k}`)?.textContent ?? null, i);
      for (const how of ["keyboard", "tap"]) {
        await page.evaluate(() => navigator.clipboard.writeText(""));
        const calls = await page.evaluate(() => window.__written.length);
        let reached = true;
        let detail = how;
        if (how === "keyboard") {
          await page.evaluate(() => document.activeElement?.blur());
          let tabs = 0;
          let focused = false;
          while (tabs < 80 && !focused) {
            await page.keyboard.press("Tab");
            tabs++;
            focused = named && (await btn.evaluate((el) => el === document.activeElement));
          }
          reached = focused;
          detail = focused ? `Tab x${tabs} + Enter` : "NOT reached by Tab";
          if (focused) await page.keyboard.press("Enter");
        } else if (named) {
          await btn.tap();
        } else {
          reached = false;
        }
        let wrote = false;
        if (reached) {
          try {
            await page.waitForFunction((c) => window.__written.length > c, calls, { timeout: 5000 });
            wrote = true;
          } catch {
            wrote = false;
          }
        }
        const status = b.getByRole("status");
        const shown = wrote && (await waitStatus(status));
        const statusText = (await status.textContent())?.trim();
        const clip = await page.evaluate(() => navigator.clipboard.readText());
        const written = await page.evaluate(() => window.__written.at(-1) ?? null);
        const clipForm = pre === null ? "n/a" : clip === pre ? "exact" : clip === pre.replace(/\n/g, "\r\n") ? "exact CRLF form" : "DIFFERENT";
        const ok = named && reached && wrote && shown && statusText === "Copied." && pre !== null && written === pre && clipForm !== "DIFFERENT";
        console.log(
          `snippet ${i + 1} (${detail}): computed name ${named ? JSON.stringify(want) : "NOT FOUND"} · new write ${wrote} · status ${shown ? JSON.stringify(statusText) : "NOT SHOWN"} · <pre> ${pre?.length} chars · written identical: ${written === pre} · clipboard ${clip.length} chars, ${clipForm} -> ${ok ? "ok" : "FAIL"}`,
        );
        if (!ok) copyFails++;
      }
    }
    codes.copy = copyFails ? 1 : 0;
    await ctx.close();

    // fail: writeText rejects. One snippet: it ends up selected, and the status says so.
    // Then a second snippet: the first one's "selected" is withdrawn; clearing the selection
    // withdraws the second one's too (Codex r1: a stale "selected" stayed on screen).
    const ctx2 = await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true });
    await ctx2.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: () => Promise.reject(new Error("blocked by the check")) },
        configurable: true,
      });
    });
    const page2 = await ctx2.newPage();
    await page2.goto(url, { waitUntil: "networkidle" });
    const pick = async (i) => {
      const b = block(page2, i);
      await b.getByRole("button", { name: /^Copy/ }).tap();
      return b.getByRole("status");
    };
    const s1 = await pick(1);
    const shown1 = await waitStatus(s1);
    const t1 = (await s1.textContent())?.trim();
    const sel1 = await page2.evaluate(() => window.getSelection()?.toString() ?? "");
    const pre1 = await page2.evaluate(() => document.getElementById("snippet-1")?.textContent ?? null);
    const failOk = shown1 && t1 === SELECTED && sel1 === pre1;
    console.log(`\n--- fail (${tag}): status ${shown1 ? JSON.stringify(t1) : "NOT SHOWN in 5s"} · selection identical to <pre>: ${sel1 === pre1} -> ${failOk ? "ok" : "FAIL"}`);
    const s2 = await pick(2);
    const shown2 = await waitStatus(s2);
    await page2.waitForTimeout(300);
    const t1After = (await s1.textContent())?.trim();
    const t2 = (await s2.textContent())?.trim();
    // Positive state first (Codex r2): the selection must have MOVED to snippet 3, or the empty
    // snippet-2 status proves nothing.
    const sel2 = await page2.evaluate(() => window.getSelection()?.toString() ?? "");
    const pre2 = await page2.evaluate(() => document.getElementById("snippet-2")?.textContent ?? null);
    await page2.evaluate(() => window.getSelection()?.removeAllRanges());
    await page2.waitForTimeout(300);
    const t2Cleared = (await s2.textContent())?.trim();
    const staleOk = shown2 && sel2 === pre2 && t2 === SELECTED && t1After === "" && t2Cleared === "";
    console.log(
      `stale (${tag}): after snippet 3 failed, selection is snippet 3: ${sel2 === pre2} · snippet 2 status ${JSON.stringify(t1After)} (want empty) · snippet 3 ${JSON.stringify(t2)} · after the selection is cleared, snippet 3 ${JSON.stringify(t2Cleared)} (want empty) -> ${staleOk ? "ok" : "FAIL"}`,
    );
    codes.fail = failOk ? 0 : 1;
    codes.stale = staleOk ? 0 : 1;
    await ctx2.close();

    // width
    for (const [w, h] of [[320, 568], [390, 664]]) {
      const p = await browser.newPage({ viewport: { width: w, height: h } });
      await p.goto(url, { waitUntil: "networkidle" });
      await p.evaluate(() => document.fonts.ready);
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (w === 390) await p.screenshot({ path: join(out, `frame-${tag}-390.png`), fullPage: true });
      console.log(`width ${w}x${h} (${tag}): horizontal overflow ${overflow}px -> ${overflow > 0 ? "FAIL" : "ok"}`);
      codes[`overflow ${w}`] = overflow > 0 ? 1 : 0;
      await p.close();
    }
  } finally {
    await browser.close();
  }
}

const codes = {};
let server = null;
const before = join(out, "before_embed_docs.txt");
const after = join(out, "after_embed_docs.txt");
const REUSE = process.argv.includes("--reuse-build");
if (!LIVE && REUSE) {
  // A re-run of the legs on the .next this script built last time (no snap, no rebuild).
  server = spawn(process.execPath, [next, "start", "-p", String(PORT), "-H", "127.0.0.1"], { cwd: root, env: { ...process.env, ...ENV }, stdio: "ignore" });
  console.log(`server pid ${server.pid} (reused build)`);
} else if (!LIVE) {
  codes.snap = await run("snap production /embed/docs", [script("check-rendered-text.mjs"), "snap", `${PROD}/embed/docs`, before]);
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
    console.log(`serving this build: ${own.ok ? "yes" : "NO"} — ${own.why}`);
    codes.serve = own.ok && server.exitCode === null ? 0 : 1;
  }
  if (!codes.serve) {
    if (!LIVE && !REUSE) {
      rmSync(after, { force: true });
      const s = await run("snap build /embed/docs", [script("check-rendered-text.mjs"), "snap", `${BASE}/embed/docs`, after]);
      if (s !== 0 || !existsSync(after)) {
        codes.text = 1;
      } else {
        const { added, removed } = multisetDelta(readFileSync(before, "utf8"), readFileSync(after, "utf8"));
        const ok = removed.length === 0 && added.length === 4 && added.every((l) => l.trim() === "Copy");
        console.log(`text /embed/docs: added ${JSON.stringify(added)} removed ${JSON.stringify(removed)} -> ${ok ? "ok (four Copy labels, nothing else)" : "FAIL"}`);
        codes.text = ok ? 0 : 1;
      }
    }
    codes.faces = await run(`faces /embed/docs (${tag})`, [script("check-pass-faces.mjs"), BASE, "--paths", "/embed/docs", "--expect-root", "prose"]);
    codes.embed = await run(`check-embed-snippets (${tag})`, [script("check-embed-snippets.mjs"), BASE]);
    if (LIVE) {
      // The live run judges production only when production IS the branch head (Codex r1).
      // Exit 0 also covers an in-flight deploy, so the service's own line must read in-sync (Codex r2).
      const drift = await capture(["C:/dev/skylark/skylark-site/scripts/check-deployed-sha-drift.mjs", "--service", "sinusoidal-history"]);
      const line = drift.out.split("\n").find((l) => /^\s*sinusoidal-history\s/.test(l)) ?? "";
      const inSync = drift.code === 0 && /\bin-sync\b/.test(line);
      console.log(`\n--- drift: exit ${drift.code} · ${JSON.stringify(line.trim())} -> ${inSync ? "ok (in-sync)" : "FAIL (not in-sync)"}`);
      codes.drift = inSync ? 0 : 1;
    }
    await copyLegs(codes);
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
const failed = Object.entries(codes).filter(([, c]) => c !== 0);
console.log(`\nlegs: ${JSON.stringify(codes)}`);
console.log(failed.length ? `RESULT: FAIL — ${failed.map(([k]) => k).join(", ")}` : `RESULT: PASS — ${Object.keys(codes).length} leg(s)`);
process.exit(failed.length ? 1 : 0);
