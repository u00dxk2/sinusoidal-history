// check-pass-faces.mjs (I-093, 2026-11-28): is every piece of text on the design pass's prose
// pages set in a face the pass actually loads?
//
//   node scripts/check-pass-faces.mjs <origin> [--paths /cycles,/methods] [--json <file>]
//
// For each page and viewport it takes the page's `[data-dp]` root and reads every visible element
// that has a non-whitespace text node of its own. An element passes when its computed style names,
// FIRST in its font-family list, one of the two pass families, and asks for a weight and style that
// family loads: the display face (the first family in --font-dp-display) at 600 upright, or the text
// face (the first family in --font-dp-text) at 400 or 600 upright. Any other face (Geist, Fraunces,
// a system font) fails, and so does a weight or a slant the browser would have to synthesise. The
// family names are read from the page's own CSS variables, never typed here, because next/font
// generates them. Because those variables are the page's own answer key (Codex r1 on 5d98d14),
// two checks do not trust them: each family/weight must have a LOADED upright face in
// `document.fonts`, and Chromium is asked (CDP CSS.getPlatformFontsForNode) which font file drew
// one plain-letter "witness" element of each family, which must be a web font named
// --expect-family (default "IBM Plex"). So a variable pointed at Geist fails at the witness.
// On the default paths the root must also read `data-dp="prose"` (--expect-root).
//
// Exits: 0 PASS · 1 FAIL (an element in another face, weight or style; a page that failed to load
// or landed on another path; a page with no text probed) · 2 CANNOT JUDGE (a page has no
// `[data-dp]` root, which means the flag is off on that origin, or the pass variables are unset).
//
// Blind to: which font DRAWS each glyph (the browser falls back per glyph, so a Plex element can
// still draw an arrow in Arial: scripts/check-glyph-source.mjs owns that), states it does not open
// (hover, a 404 under another path, Methods' closed #cross-grid), text outside the `[data-dp]`
// root (the site header and footer) and the root's own direct text, SVG text (skipped: the
// cycle-page figures are judged by their own runners), generated text (::before, ::marker), direct
// text in a `display: contents` element (no box), clipping (it counts an opacity-0 or clipped
// element as visible), and whether the face is the RIGHT one of the two for the element
// (docs/DESIGN.md, by hand). The 404 leg compares the final pathname and status only.
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";

const argv = process.argv.slice(2);
const origin = argv.find((a) => /^https?:\/\//.test(a));
const opt = (name) => {
  const i = argv.indexOf(name);
  return i > -1 ? argv[i + 1] : null;
};
if (!origin) {
  console.log("usage: node scripts/check-pass-faces.mjs <origin> [--paths /cycles,/methods] [--json <file>]");
  process.exit(2);
}
// The prose pages that carry data-dp="prose", plus a path that 404s. /cycles is not one yet
// (its first screen loses the 360x560 fold in Plex Serif, I-093); pass --paths to read it.
const NOT_FOUND = "/no-such-page-check-pass-faces";
const PATHS = (opt("--paths") ?? `/methods,/about,/colophon,${NOT_FOUND}`).split(",");
// The root value every default path must carry; --expect-root "" (or any --paths) drops the check.
const EXPECT_ROOT = opt("--expect-root") ?? (opt("--paths") ? "" : "prose");
const EXPECT_FAMILY = opt("--expect-family") ?? "IBM Plex";
// For red-arming only: a stylesheet injected after load (e.g. one that points the pass variables
// and every element at Geist). Never used by a gate run.
const INJECT_CSS = opt("--inject-css");
// Git Bash rewrites an argument that starts with "/" into a Windows path. Refuse it.
const badPath = PATHS.find((p) => !p.startsWith("/") || /^[A-Za-z]:/.test(p));
if (badPath) {
  console.log(`RESULT: CANNOT JUDGE — path ${JSON.stringify(badPath)} is not a site path (a shell rewrote it? from Git Bash, set MSYS_NO_PATHCONV=1 or run from PowerShell) (exit 2)`);
  process.exit(2);
}
const VIEWPORTS = [
  [1280, 900],
  [390, 664],
];

// Runs in the page.
function census() {
  const root = document.querySelector("[data-dp]");
  if (!root) return { root: null };
  // The first family of a CSS font-family list, honouring quotes (a comma inside a quoted name
  // does not end it; Codex r1 on 5d98d14).
  const first = (list) => {
    const m = list.trim().match(/^\s*(?:"([^"]*)"|'([^']*)'|([^,]*))/);
    return (m[1] ?? m[2] ?? m[3] ?? "").trim();
  };
  const htmlStyle = getComputedStyle(document.documentElement);
  const displayVar = htmlStyle.getPropertyValue("--font-dp-display").trim();
  const textVar = htmlStyle.getPropertyValue("--font-dp-text").trim();
  if (!displayVar || !textVar) return { root: root.getAttribute("data-dp"), vars: false };
  const display = first(displayVar);
  const text = first(textVar);
  // The variables are the page's own answer key (Codex r1 on 5d98d14), so each family/weight they
  // name must also be a FontFace the document actually LOADED from a file. A variable naming Geist,
  // or a family with no loaded face, leaves that weight off the allowed list.
  const loaded = new Set();
  for (const f of document.fonts) {
    if (f.status === "loaded") loaded.add(`${first(f.family)}|${String(f.weight)}|${f.style}`);
  }
  const keep = (fam, ws) => ws.filter((w) => loaded.has(`${fam}|${w}|normal`));
  const allowed = { [display]: keep(display, ["600"]), [text]: keep(text, ["400", "600"]) };
  if (!allowed[display].length || !allowed[text].length) {
    return { root: root.getAttribute("data-dp"), vars: true, display, text, unloaded: true, loaded: [...loaded] };
  }
  const bad = [];
  let probed = 0;
  for (const el of root.querySelectorAll("*")) {
    if (el.closest("svg")) continue;
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own) continue;
    if (!el.getClientRects().length || !el.checkVisibility({ visibilityProperty: true, opacityProperty: false })) continue;
    probed += 1;
    const cs = getComputedStyle(el);
    const fam = first(cs.fontFamily);
    const weights = allowed[fam];
    const why = !weights
      ? `face ${fam}`
      : !weights.includes(cs.fontWeight)
        ? `weight ${cs.fontWeight} of ${fam}`
        : cs.fontStyle !== "normal"
          ? `style ${cs.fontStyle} of ${fam}`
          : null;
    if (why) {
      const cls = [...el.classList].slice(0, 3).join(".");
      bad.push({ why, el: `${el.tagName.toLowerCase()}${cls ? "." + cls : ""}`, text: el.textContent.trim().replace(/\s+/g, " ").slice(0, 50) });
    } else {
      // One witness element per pass family, for the CDP read below: the first passing element
      // whose own text is plain letters (so every glyph is in the latin subset).
      const role = fam === display ? "display" : "text";
      const ownText = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
      if (!root.querySelector(`[data-pass-face-witness="${role}"]`) && /^[A-Za-z ]{4,}$/.test(ownText)) {
        el.setAttribute("data-pass-face-witness", role);
      }
    }
  }
  return { root: root.getAttribute("data-dp"), vars: true, display, text, probed, bad };
}

const browser = await chromium.launch();
const report = { origin, pages: [] };
let failed = 0;
let cannot = 0;
let probedAll = 0;
try {
  for (const [width, height] of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width, height } });
    for (const path of PATHS) {
      const key = `${width}x${height} ${path}`;
      let res;
      try {
        res = await page.goto(origin + path, { waitUntil: "networkidle" });
      } catch (e) {
        console.log(`${key}: FAIL — did not load (${String(e.message).split("\n")[0]})`);
        failed += 1;
        continue;
      }
      const landed = new URL(page.url()).pathname;
      const expectStatus = path === NOT_FOUND ? 404 : 200;
      if (landed !== path.split("?")[0] || res?.status() !== expectStatus) {
        console.log(`${key}: FAIL — status ${res?.status()} at ${landed} (wanted ${expectStatus} at ${path})`);
        failed += 1;
        continue;
      }
      if (INJECT_CSS) await page.addStyleTag({ content: INJECT_CSS });
      await page.evaluate(() => document.fonts.ready);
      const r = await page.evaluate(census);
      report.pages.push({ key, ...r });
      if (r.root === null) {
        console.log(`${key}: CANNOT JUDGE — no [data-dp] root (the design pass flag is off here)`);
        cannot += 1;
        continue;
      }
      if (!r.vars) {
        console.log(`${key}: CANNOT JUDGE — --font-dp-display / --font-dp-text are unset`);
        cannot += 1;
        continue;
      }
      if (r.unloaded) {
        console.log(`${key}: FAIL — the pass families (display ${r.display}, text ${r.text}) have no loaded face at their weights; loaded: ${r.loaded.join(", ") || "none"}`);
        failed += 1;
        continue;
      }
      if (EXPECT_ROOT && r.root !== EXPECT_ROOT) {
        console.log(`${key}: FAIL — [data-dp="${r.root}"], expected "${EXPECT_ROOT}"`);
        failed += 1;
        continue;
      }
      probedAll += r.probed;
      if (r.probed === 0) {
        console.log(`${key}: FAIL — no text probed under [data-dp="${r.root}"]`);
        failed += 1;
        continue;
      }
      // The witness: the computed family names come from the page's own variables, so ask Chromium
      // which font FILE drew one element of each pass family (CDP CSS.getPlatformFontsForNode).
      // Each must be a web font whose name starts with --expect-family, or the variables are lying.
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("DOM.enable");
      await cdp.send("CSS.enable");
      const { root: doc } = await cdp.send("DOM.getDocument", { depth: -1 });
      const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: doc.nodeId, selector: "[data-pass-face-witness]" });
      const witness = [];
      for (const nodeId of nodeIds) {
        const attrs = (await cdp.send("DOM.getAttributes", { nodeId })).attributes;
        const role = attrs[attrs.indexOf("data-pass-face-witness") + 1];
        const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
        const ok = fonts.length > 0 && fonts.every((f) => f.isCustomFont && f.familyName.startsWith(EXPECT_FAMILY));
        witness.push({ role, ok, fonts: fonts.map((f) => `${f.familyName}${f.isCustomFont ? " (web)" : " (SYSTEM)"}`).join(" + ") });
      }
      await cdp.detach();
      r.witness = witness;
      const badWitness = witness.filter((w) => !w.ok);
      if (!witness.length || badWitness.length) {
        console.log(`${key}: FAIL — the drawing font does not confirm the pass families: ${witness.length ? badWitness.map((w) => `${w.role} drawn by ${w.fonts}`).join("; ") : "no witness element found"}`);
        failed += 1;
        continue;
      }
      console.log(`${key}: [data-dp="${r.root}"] ${r.probed} element(s), ${r.bad.length} off the pass faces (display ${r.display}, text ${r.text}; drawn by ${witness.map((w) => `${w.role}: ${w.fonts}`).join(", ")})`);
      const groups = new Map();
      for (const b of r.bad) groups.set(b.why, [...(groups.get(b.why) ?? []), b]);
      for (const [why, list] of groups) {
        console.log(`  BAD  ${why} x${list.length}`);
        for (const b of list.slice(0, 3)) console.log(`         e.g. ${b.el}: "${b.text}"`);
      }
      if (r.bad.length) failed += 1;
    }
    await page.close();
  }
} finally {
  await browser.close();
}
const json = opt("--json");
if (json) writeFileSync(json, JSON.stringify(report, null, 2));
console.log(`population: ${PATHS.length} path(s) x ${VIEWPORTS.length} viewport(s) on ${origin}; ${probedAll} visible text element(s) probed under [data-dp]`);
if (failed) {
  console.log(`RESULT: FAIL — ${failed} page/viewport leg(s) with text off the pass faces or not loaded (exit 1)`);
  process.exit(1);
}
if (cannot) {
  console.log(`RESULT: CANNOT JUDGE — ${cannot} leg(s) had no [data-dp] root or no pass variables (exit 2)`);
  process.exit(2);
}
console.log(`RESULT: PASS — every probed element is in a loaded pass face, weight and style (exit 0)`);
