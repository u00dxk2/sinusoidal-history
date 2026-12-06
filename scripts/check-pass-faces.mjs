// check-pass-faces.mjs (I-093, 2026-11-28): is every piece of text on the design pass's prose
// pages DRAWN by a font file the pass ships, at a weight and slant it ships?
//
//   node scripts/check-pass-faces.mjs <origin> [--paths /cycles,/methods | --cycles] [--json <file>]
//
// --cycles reads the 10 cycle pages (I-100): run it beside the default prose paths.
//
// For each page and viewport it takes the page's `[data-dp]` root and every visible element in it
// that has a non-whitespace text node of its own, wraps each such text node in a probe span, and
// asks Chromium (CDP CSS.getPlatformFontsForNode) which fonts drew that run. A run passes when:
//   1. every font that drew it is a web font whose name starts with --expect-family ("IBM Plex"),
//      apart from the glyphs Plex does not have at all (KNOWN_ABSENT below, counted and printed);
//   2. the font FILE's name agrees with the weight the element asks for: 600 is drawn by a
//      "SemiBold" file, 400 by a file that is not SemiBold (the pass ships Plex Sans Condensed 600,
//      Plex Serif 400 and 600, src/lib/designPassFonts.ts). Any other computed weight fails;
//   3. its computed font-style is normal (no italic is shipped, so a slant is synthesised).
// CODE RUNS (I-103, 2026-12-06): a run whose element sits inside a `<code>` or `<pre>` is judged by
// the code rule instead (docs/DESIGN.md, Type: real code keeps the reader's system monospace). It
// passes only when every font that drew it is a SYSTEM font (CDP isCustomFont false: no web font,
// so neither Plex nor the retired Geist Mono), at computed weight 400, upright. It does NOT check
// that the system font is a monospace: CDP names the drawn file, not its metrics, so an upright
// Arial 400 inside a `<code>` passes (Codex r1 on b7fee60; the claim was narrowed, not patched).
// The exemption is decided by the ELEMENT, never by a font name, so adding a family to a list
// cannot exempt prose. The count of code runs is printed per leg.
// Nothing here reads a family name from the page's CSS: the drawn file is the evidence. (Rounds 1
// and 2 of Codex on 5d98d14 and 26aae50 found that a check keyed on the page's own CSS variables,
// or on one sampled witness element, can be satisfied without the text being in Plex.)
// On the default paths the root must also read `data-dp="prose"` (--expect-root).
//
// Exits: 0 PASS · 1 FAIL (an element drawn by another font, at another weight, or slanted; a page
// that failed to load or landed on another path; a page with no text probed) · 2 CANNOT JUDGE (a
// page has no `[data-dp]` root, which means the flag is off on that origin).
//
// WHAT IT CLAIMS, and no more (narrowed after Codex r3 on 249928c; three rounds hardened it and
// each found a new hostile construction, so per the lane's "stop patching on the second
// appearance" rule the claim shrank instead): on THIS site's own markup and CSS, every text run is
// drawn by a font file Chromium names "IBM Plex ...", with the file's SemiBold-ness matching a
// 600/400 weight, upright. It is a regression check on our own pages, not a proof against a page
// written to fool it. In particular it cannot tell:
//   - CSS that styles the probe span differently from the text it wraps (`p > span { ... }`, or a
//     `:first-child` that the inserted span now matches): the span is what gets measured;
//   - which glyph fell back, when a run holds a known-absent character AND another face covers it
//     (the allowance is a count per run);
//   - the shipped file from any other face whose platform name starts "IBM Plex" (a local()
//     install, a Light file declared 400, an Italic declared normal): the files themselves are
//     owned by scripts/build_plex_subsets.py --check, and the site ships only three.
// The JSON report omits legs that fail before the CDP read (load, status, empty population).
// Blind to: states it does not open (hover, Methods' closed #cross-grid), text outside the
// `[data-dp]` root (the site header and footer) and the root's own direct text, SVG text (skipped:
// the cycle-page figures are judged by their own runners), generated text (::before, ::marker),
// direct text in a `display: contents` element (no box), clipping (an opacity-0 or clipped element
// counts as visible), whether the face is the RIGHT one of the two for the element
// (docs/DESIGN.md, by hand), and a file NAMED "IBM Plex" that is not the shipped one
// (scripts/build_plex_subsets.py --check owns the files). The 404 leg compares the final pathname
// and status only.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "./lib/no-analytics-playwright.mjs";

const argv = process.argv.slice(2);
const origin = argv.find((a) => /^https?:\/\//.test(a));
const opt = (name) => {
  const i = argv.indexOf(name);
  return i > -1 ? argv[i + 1] : null;
};
if (!origin) {
  console.log("usage: node scripts/check-pass-faces.mjs <origin> [--paths /cycles,/methods | --cycles] [--json <file>]");
  process.exit(2);
}
// The prose pages that carry data-dp="prose", plus a path that 404s. /cycles joined on 2026-11-29
// (I-093), once its first screen was re-fitted to keep its phone folds.
const NOT_FOUND = "/no-such-page-check-pass-faces";
// --cycles (I-100, 2026-12-02): every /cycles/<slug> page, read from src/data/cycles.json (the
// slug is the id with "_" as "-"). The default paths never held a cycle page, so the curve
// figure's key, caption and hatch label sat in Geist under the flag and nothing counted them.
// A cycle page's root is `data-dp=""`, so the prose-root check is dropped for these paths.
const CYCLES = argv.includes("--cycles");
// Codex r1 Low on 2b74787: with both, --paths won and the ten cycle pages were skipped while the
// run still passed. They are alternatives, so the pair is refused before a browser starts. The
// rule is presence, not value (Codex r2: a trailing or empty `--paths` read as absent and slipped
// past a value test).
if (CYCLES && argv.includes("--paths")) {
  console.log("RESULT: CANNOT JUDGE — --cycles and --paths are alternatives; pass one (exit 2)");
  process.exit(2);
}
const cyclePaths = () =>
  JSON.parse(readFileSync(new URL("../src/data/cycles.json", import.meta.url), "utf8"))
    .map((c) => `/cycles/${c.id.replace(/_/g, "-")}`)
    .join(",");
const PATHS = (opt("--paths") ?? (CYCLES ? cyclePaths() : `/cycles,/methods,/about,/colophon,${NOT_FOUND}`)).split(",");
// The root value every default path must carry; --paths or --cycles drops the check unless --expect-root.
const EXPECT_ROOT = opt("--expect-root") ?? (opt("--paths") || CYCLES ? "" : "prose");
const EXPECT_FAMILY = opt("--expect-family") ?? "IBM Plex";
// KNOWN_ABSENT: characters upstream IBM Plex Sans Condensed and Plex Serif do not carry (Δ φ ▾,
// read in the I-092 work, scripts/build_plex_subsets.py). They always fall back, so they are
// counted, not failed. The set is written inline in tagElements(), which runs in the page.
// For red-arming only: a stylesheet injected after load. Never used by a gate run.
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

// Runs in the page. CDP reports the fonts for an element's DESCENDANT text too, so a 400 paragraph
// holding a 600 <strong> would read as "400 drawn by SemiBold". So every direct, non-blank text node
// of a visible element is wrapped in its own probe span (it inherits the element's style), and each
// span is read alone. The wrap can change shaping across its edge (kerning) and nothing else.
function tagElements() {
  const root = document.querySelector("[data-dp]");
  if (!root) return { root: null };
  const els = [];
  const targets = [];
  for (const el of root.querySelectorAll("*")) {
    if (el.closest("svg")) continue;
    const nodes = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (!nodes.length) continue;
    if (!el.getClientRects().length || !el.checkVisibility({ visibilityProperty: true, opacityProperty: false })) continue;
    targets.push([el, nodes]);
  }
  for (const [el, nodes] of targets) {
    const cs = getComputedStyle(el);
    const cls = [...el.classList].slice(0, 3).join(".");
    for (const n of nodes) {
      const span = document.createElement("span");
      span.setAttribute("data-pass-face-probe", String(els.length));
      n.replaceWith(span);
      span.appendChild(n);
      els.push({
        weight: cs.fontWeight,
        style: cs.fontStyle,
        el: `${el.tagName.toLowerCase()}${cls ? "." + cls : ""}`,
        text: n.textContent.trim().replace(/\s+/g, " ").slice(0, 50),
        // Inside real code (I-103): judged by the code rule in judge().
        code: !!el.closest("code, pre"),
        // Glyphs upstream Plex lacks (KNOWN_ABSENT in the header).
        absent: (n.textContent.match(/[Δφ▾]/g) ?? []).length,
      });
    }
  }
  return { root: root.getAttribute("data-dp"), els, elements: targets.length };
}

function judge(e, fonts) {
  if (!fonts.length) return "no font reported";
  if (e.code) {
    const web = fonts.filter((f) => f.isCustomFont);
    if (web.length) return `code drawn by web font ${web.map((f) => `${f.familyName} x${f.glyphCount}`).join(" + ")}`;
    if (e.style !== "normal") return `code style ${e.style}`;
    if (e.weight !== "400") return `code weight ${e.weight}`;
    return null;
  }
  const plex = fonts.filter((f) => f.isCustomFont && f.familyName.startsWith(EXPECT_FAMILY));
  const other = fonts.filter((f) => !plex.includes(f));
  const otherGlyphs = other.reduce((n, f) => n + f.glyphCount, 0);
  if (otherGlyphs > e.absent) return `drawn by ${other.map((f) => `${f.familyName}${f.isCustomFont ? " (web)" : " (SYSTEM)"} x${f.glyphCount}`).join(" + ")}`;
  if (e.style !== "normal") return `style ${e.style}`;
  if (e.weight !== "400" && e.weight !== "600") return `weight ${e.weight}`;
  const wrongFile = plex.find((f) => /SemiBold/i.test(f.familyName) !== (e.weight === "600"));
  if (wrongFile) return `weight ${e.weight} drawn by ${wrongFile.familyName}`;
  return null;
}

const browser = await chromium.launch();
const report = { origin, pages: [] };
let failed = 0;
let cannot = 0;
let probedAll = 0;
try {
  for (const [width, height] of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width, height } });
    const page = await ctx.newPage();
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
      const t = await page.evaluate(tagElements);
      if (t.root === null) {
        console.log(`${key}: CANNOT JUDGE — no [data-dp] root (the design pass flag is off here)`);
        report.pages.push({ key, root: null });
        cannot += 1;
        continue;
      }
      if (EXPECT_ROOT && t.root !== EXPECT_ROOT) {
        console.log(`${key}: FAIL — [data-dp="${t.root}"], expected "${EXPECT_ROOT}"`);
        report.pages.push({ key, root: t.root });
        failed += 1;
        continue;
      }
      if (!t.els.length) {
        console.log(`${key}: FAIL — no text probed under [data-dp="${t.root}"]`);
        failed += 1;
        continue;
      }
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("DOM.enable");
      await cdp.send("CSS.enable");
      const { root: doc } = await cdp.send("DOM.getDocument", { depth: -1 });
      const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: doc.nodeId, selector: "[data-pass-face-probe]" });
      const bad = [];
      const drawnBy = new Map();
      let absent = 0;
      let read = 0;
      for (const nodeId of nodeIds) {
        const attrs = (await cdp.send("DOM.getAttributes", { nodeId })).attributes;
        const e = t.els[Number(attrs[attrs.indexOf("data-pass-face-probe") + 1])];
        const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
        read += 1;
        for (const f of fonts) drawnBy.set(f.familyName, (drawnBy.get(f.familyName) ?? 0) + f.glyphCount);
        absent += e.absent;
        const why = judge(e, fonts);
        if (why) bad.push({ ...e, why });
      }
      await cdp.detach();
      probedAll += read;
      const summary = [...drawnBy].map(([n, g]) => `${n} ${g}`).join(", ");
      const codeRuns = t.els.filter((e) => e.code).length;
      report.pages.push({ key, root: t.root, probed: read, bad, drawnBy: Object.fromEntries(drawnBy), knownAbsent: absent });
      if (read !== t.els.length) {
        console.log(`${key}: FAIL — tagged ${t.els.length} text run(s) but CDP read ${read}`);
        failed += 1;
        continue;
      }
      console.log(`${key}: [data-dp="${t.root}"] ${t.elements} element(s), ${read} text run(s) (${codeRuns} in code), ${bad.length} failed their rule; glyphs by file: ${summary}${absent ? `; ${absent} known-absent glyph(s) (Δ φ ▾) allowed to fall back` : ""}`);
      const groups = new Map();
      for (const b of bad) {
        const g = b.why.replace(/ x\d+/g, "");
        groups.set(g, [...(groups.get(g) ?? []), b]);
      }
      for (const [why, list] of groups) {
        console.log(`  BAD  ${why} x${list.length}`);
        for (const b of list.slice(0, 3)) console.log(`         e.g. ${b.el}: "${b.text}"`);
      }
      if (bad.length) failed += 1;
    }
    await ctx.close();
  }
} finally {
  await browser.close();
}
const json = opt("--json");
if (json) writeFileSync(json, JSON.stringify(report, null, 2));
console.log(`population: ${PATHS.length} path(s) x ${VIEWPORTS.length} viewport(s) on ${origin}; ${probedAll} text run(s) of visible elements read through CDP under [data-dp]`);
if (failed) {
  // A count only; each leg's reason is printed on its own line above (Codex r3 on 49b8e63: a cause
  // list here was the third result line to claim more than it could tell apart).
  console.log(`RESULT: FAIL — ${failed} page/viewport leg(s) failed; each reason is printed above (exit 1)`);
  process.exit(1);
}
if (cannot) {
  console.log(`RESULT: CANNOT JUDGE — ${cannot} leg(s) had no [data-dp] root (exit 2)`);
  process.exit(2);
}
// The PASS line states a count, not what the fonts are: the rules (and what they cannot see, e.g.
// the known-absent allowance) live in this header, once (Codex r2 on 018fe17: two rounds found the
// result wording claiming more than the rules, so the wording now claims only the count).
console.log(`RESULT: PASS — 0 probed runs failed their rule (rules: this file's header) (exit 0)`);
