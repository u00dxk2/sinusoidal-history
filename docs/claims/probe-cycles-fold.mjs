// I-093 /cycles first-screen re-fit probe (2026-11-29, P1 prep). No build: it reads PRODUCTION
// /cycles (flag a is on there, and production's globals.css already carries the
// `[data-dp="prose"]` rules since a2cf3a12), switches the page root from data-dp="" to
// data-dp="prose" the way the change would, and measures check-entry-folds' /cycles answer
// (`header + ul > li:first-child p`) under candidate CSS applied below sm.
//
// Controls, both must reproduce before any candidate row is read:
//   served   data-dp="" untouched    -> 2026-11-28 live folds: 320x568 30px, 360x560 41px spare
//   baseline data-dp="prose", no CSS -> 2026-11-28 flag-on build: 320x568 11px spare, 360x560 CUT 18px
// If either misses by more than 2px the probe is not measuring the same page and every
// candidate row is UNREAD.
//
// Claims: the fold bottom of that one element per candidate, and the line counts of the lede and
// the first description. Blind to: paint, faces (check-pass-faces judges those), every other leg
// of check-entry-folds, widths other than 320 and 360, and whether a candidate reads well.
//
//   node docs/claims/probe-cycles-fold.mjs
import { chromium } from "../../scripts/lib/no-analytics-playwright.mjs";

const URL = "https://sinusoidalhistory.com/cycles";
const ANSWER = "header + ul > li:first-child p";
const LEDE = "header > p:nth-of-type(2)";
const R = '[data-dp="prose"]';
const PHONE = "@media (max-width: 639.98px)";
// Each candidate: CSS below sm. The classes it would become are noted beside it.
const CANDIDATES = {
  served: null,
  baseline: "",
  // root pt-4 -> pt-2; header mb-4 -> mb-2; h1 mt-2 -> mt-1; rule mt-3 -> mt-2; lede mt-3 -> mt-2;
  // ul mt-3 -> mt-2
  spacing: `${PHONE} {
    ${R} { padding-top: 8px !important; }
    ${R} > header { margin-bottom: 8px !important; }
    ${R} > header > h1 { margin-top: 4px !important; }
    ${R} > header > .editorial-rule { margin-top: 8px !important; }
    ${R} > header > p:nth-of-type(2) { margin-top: 8px !important; }
    ${R} > ul { margin-top: 8px !important; }
  }`,
  // lede leading 1.55 -> 1.45 (leading-[1.45])
  ledeLead: `${PHONE} { ${R} > header > p:nth-of-type(2) { line-height: 1.45 !important; } }`,
  // h1 34px -> 30px (text-[30px])
  h1: `${PHONE} { ${R} > header > h1 { font-size: 30px !important; } }`,
  // first-entry description leading-snug (1.375) -> leading-[1.3]
  descLead: `${PHONE} { ${R} > ul > li > div p:first-of-type { line-height: 1.3 !important; } }`,
};
// The 2026-09-26 fix for 320 (name flex-1 beside its bar, tag on its own line), extended from
// max-[360px] to max-sm. Run 2 showed the 360x560 cut is this defect: the name wraps in the pass
// face, falls off the bar's line, and the bar sits alone on a 32px line.
CANDIDATES.nameFlex = `${PHONE} {
    ${R} > ul > li > div > div > h2 { flex: 1 1 0% !important; }
    ${R} > ul > li > div > div > h2 + span { flex-basis: 100% !important; }
  }`;
CANDIDATES.nameFlexSpacing = CANDIDATES.nameFlex + CANDIDATES.spacing;
// Run 4 (P3, Codex r1 on d22b68a). "shipped" = d22b68a: name fix and spacing both below 390.
// "revised" = name fix below 390, spacing below sm, and the header's bottom margin 12px, not 8px,
// so the collapsed gap above the list stays 12px (r1 finding 3: the header link's 13px padding).
const B390 = "@media (max-width: 389.98px)";
const nameFix390 = `${B390} {
    ${R} > ul > li > div > div > h2 { flex: 1 1 0% !important; }
    ${R} > ul > li > div > div > h2 + span { flex-basis: 100% !important; }
  }`;
const spacingWith = (media, headerMb) => `${media} {
    ${R} { padding-top: 8px !important; }
    ${R} > header { margin-bottom: ${headerMb}px !important; }
    ${R} > header > h1 { margin-top: 4px !important; }
    ${R} > header > .editorial-rule { margin-top: 8px !important; }
    ${R} > header > p:nth-of-type(2) { margin-top: 8px !important; }
    ${R} > ul { margin-top: 8px !important; }
  }`;
CANDIDATES.shipped = nameFix390 + spacingWith(B390, 8);
CANDIDATES.revised = nameFix390 + spacingWith(PHONE, 12);
CANDIDATES.all =CANDIDATES.spacing + CANDIDATES.ledeLead + CANDIDATES.h1 + CANDIDATES.descLead;
CANDIDATES.spacingLede = CANDIDATES.spacing + CANDIDATES.ledeLead;

const EXPECT = {
  "320x568": { served: 30, baseline: 11 },
  "360x560": { served: 41, baseline: -18 },
  "390x664": {}, // no recorded reading to reproduce; read only
  "390x490": {}, // r1 finding 2's shorter screen; read only
};

const browser = await chromium.launch();
let problems = 0;
try {
  for (const [w, h] of [[320, 568], [360, 560], [390, 664], [390, 490]]) {
    for (const [name, css] of Object.entries(CANDIDATES)) {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      await page.goto(URL, { waitUntil: "load" });
      const r = await page.evaluate(
        async ({ css, answer, lede }) => {
          const roots = document.querySelectorAll("[data-dp]");
          if (roots.length !== 1) return { error: `${roots.length} [data-dp] elements, expected 1` };
          const root = roots[0];
          const servedValue = root.getAttribute("data-dp");
          if (css !== null) {
            root.setAttribute("data-dp", "prose");
            const s = document.createElement("style");
            s.textContent = css;
            document.head.appendChild(s);
          }
          await document.fonts.ready;
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          const lines = (el) => {
            const range = document.createRange();
            range.selectNodeContents(el);
            return new Set([...range.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top))).size;
          };
          const ans = document.querySelector(answer);
          const l = root.querySelector(lede);
          const box = ans.getBoundingClientRect();
          // Diagnostic (run 2): where each block above the answer starts and how tall it is.
          const parts = {
            h1: "header > h1",
            rule: "header > .editorial-rule",
            lede: "header > p:nth-of-type(2)",
            nameRow: "ul > li:first-child > div > div",
            name: "ul > li:first-child h2",
            tag: "ul > li:first-child h2 + span",
          };
          const geo = Object.entries(parts)
            .map(([k, sel]) => {
              const el = root.querySelector(sel);
              if (!el) return `${k}:missing`;
              const b = el.getBoundingClientRect();
              return `${k}@${Math.round(b.top + scrollY)}+${Math.round(b.height)}`;
            })
            .join(" ");
          // Run 4: the first verdict line's bottom (r1 finding 1), and which link a tap at the
          // header link's lower edge reaches (r1 finding 3): 1, 3 and 5px above its padded bottom.
          const verdict = root.querySelector("[data-entry-verdict]");
          const hash = root.querySelector('header a[href="#does-any-hold-up"]');
          let edge = "no link";
          if (hash) {
            const rects = [...hash.getClientRects()];
            const lr = rects[rects.length - 1];
            const x = lr.left + lr.width / 2;
            edge = [1, 3, 5]
              .map((d) => {
                const y = lr.bottom - d;
                if (y < 0 || y > innerHeight) return `-${d}:offscreen`;
                const a = document.elementFromPoint(x, y)?.closest("a");
                return `-${d}:${a === hash ? "header" : a ? a.getAttribute("href") : "none"}`;
              })
              .join(",");
          }
          return {
            verdictBottom: verdict ? Math.round(verdict.getBoundingClientRect().bottom + scrollY) : null,
            edge,
            geo,
            servedValue,
            bottom: Math.round(box.bottom + scrollY),
            ledeLines: lines(l),
            ledeFace: getComputedStyle(l).fontFamily.split(",")[0],
            descLines: lines(ans),
            descFace: getComputedStyle(ans).fontFamily.split(",")[0],
          };
        },
        { css, answer: ANSWER, lede: LEDE },
      );
      if (r.error) {
        problems += 1;
        console.log(`${w}x${h} ${name}: ${r.error}`);
        await page.close();
        continue;
      }
      // Codex r2 on 3accaa5: a missing verdict printed "null" with the whole viewport spare.
      if (r.verdictBottom === null) {
        problems += 1;
        console.log(`${w}x${h} ${name}: first [data-entry-verdict] MISSING (verdict leg UNREAD)`);
      }
      const room = h - r.bottom;
      const exp = EXPECT[`${w}x${h}`][name];
      let control = "";
      if (exp !== undefined) {
        const ok = Math.abs(room - exp) <= 2;
        if (!ok) problems += 1;
        control = ` · CONTROL expected ${exp} -> ${ok ? "REPRODUCED" : "MISSED (candidate rows UNREAD)"}`;
      }
      if (name === "served" && r.servedValue !== "") {
        problems += 1;
        control += ` · served data-dp="${r.servedValue}", expected ""`;
      }
      console.log(
        `${w}x${h} ${name.padEnd(11)} answer bottom ${r.bottom} -> ${room >= 0 ? `${room}px spare` : `CUT ${-room}px`} · lede ${r.ledeLines} line(s) in ${r.ledeFace} · desc ${r.descLines} line(s) in ${r.descFace}${control} · verdict bottom ${r.verdictBottom} (${h - r.verdictBottom >= 0 ? `${h - r.verdictBottom}px spare` : `CUT ${r.verdictBottom - h}px`}) · link edge ${r.edge}`,
      );
      if (["served", "baseline", "nameFlex"].includes(name)) console.log(`    ${r.geo}`);
      await page.close();
    }
  }
} catch (e) {
  problems += 1;
  console.log(`probe error: ${e.message}`);
} finally {
  await browser.close();
}
process.exit(problems ? 1 : 0);
