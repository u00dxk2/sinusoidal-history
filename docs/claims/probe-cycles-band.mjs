// I-093 /cycles name-row band probe (2026-11-29, P3 prep, on the manager review of P1 3c71b28b).
// The review's HYPOTHESIS: moving the 320 name-row fix from max-[360px]: to max-sm: puts every
// entry's period tag on its own line up to 639px, not only at 320. This reads PRODUCTION /cycles
// with the root switched to data-dp="prose" (production serves the prose rules since a2cf3a12) and,
// for each of the ten entries, whether the tag shares the name's last line, and the name row's
// height, with and without the fix, at widths from 360 to 639.
//
// Claims: per-entry geometry (tag line vs name line, name line count, row height) and one
// first-screen screenshot per (state, viewport) for a human frame read. Blind to: faces (judged by
// check-pass-faces), paint quality, every other part of the page, and whether a row reads well;
// the screenshots are where that judgement is made, by eye.
//
//   node docs/claims/probe-cycles-band.mjs <screenshot dir>
import { chromium } from "../../scripts/lib/no-analytics-playwright.mjs";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const URL = "https://sinusoidalhistory.com/cycles";
const OUT = process.argv[2];
if (!OUT) {
  console.log("usage: node docs/claims/probe-cycles-band.mjs <screenshot dir>");
  process.exit(2);
}
mkdirSync(OUT, { recursive: true });
const R = '[data-dp="prose"]';
const BELOW_SM = "@media (max-width: 639.98px)";
const fixAt = (media) => `${media} {
    ${R} > ul > li > div > div > h2 { flex: 1 1 0% !important; }
    ${R} > ul > li > div > div > h2 + span { flex-basis: 100% !important; }
  }`;
const BELOW_390 = "@media (max-width: 389.98px)";
const spacingAt = (media) => `${media} {
    ${R} { padding-top: 8px !important; }
    ${R} > header { margin-bottom: 8px !important; }
    ${R} > header > h1 { margin-top: 4px !important; }
    ${R} > header > .editorial-rule { margin-top: 8px !important; }
    ${R} > header > p:nth-of-type(2) { margin-top: 8px !important; }
    ${R} > ul { margin-top: 8px !important; }
  }`;
// Run 1 (fixSm, both rules below sm) moved every tag to its own line from 430 to 639 (name rows
// 328px -> 560px total at 600), and showed the bar-alone defect only at 360. Run 2 adds fix390,
// both rules below 390 only.
const STATES = {
  prose: "",
  fixSm: fixAt(BELOW_SM) + spacingAt(BELOW_SM),
  fix390: fixAt(BELOW_390) + spacingAt(BELOW_390),
};
const WIDTHS = [320, 340, 360, 375, 389, 390, 430, 480, 540, 600, 639];
const SHOTS = { "320": 568, "360": 560, "390": 664, "600": 800 };

const browser = await chromium.launch();
let problems = 0;
try {
  for (const w of WIDTHS) {
    for (const [name, css] of Object.entries(STATES)) {
      const h = SHOTS[w] ?? 800;
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      await page.goto(URL, { waitUntil: "load" });
      const rows = await page.evaluate(
        async ({ css, R }) => {
          const root = document.querySelector("[data-dp]");
          root.setAttribute("data-dp", "prose");
          const s = document.createElement("style");
          s.textContent = css;
          document.head.appendChild(s);
          await document.fonts.ready;
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          const lineTops = (el) => {
            const range = document.createRange();
            range.selectNodeContents(el);
            return [...new Set([...range.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top)))];
          };
          return [...document.querySelectorAll(`${R} > ul > li > div > div`)].map((row) => {
            const h2 = row.querySelector("h2");
            const tag = row.querySelector("h2 + span");
            const bar = row.querySelector("span[aria-hidden]");
            const nameTops = lineTops(h2);
            const barBox = bar.getBoundingClientRect();
            const h2Box = h2.getBoundingClientRect();
            // Run 1 compared line TOPS within 6px and read 0/10 even where the row was one line:
            // the 11px tag is baseline-aligned with the 18px name, so its top sits lower. Beside =
            // the tag starts above the name box's bottom edge.
            const tagBox = tag.getBoundingClientRect();
            return {
              name: h2.textContent.trim(),
              nameLines: nameTops.length,
              tagBesideName: tagBox.top < h2Box.bottom - 2,
              barAlone: h2Box.top - barBox.top > 6,
              rowH: Math.round(row.getBoundingClientRect().height),
            };
          });
        },
        { css, R },
      );
      if (rows.length !== 10) {
        problems += 1;
        console.log(`${w} ${name}: ${rows.length} entries, expected 10`);
      }
      const firstBottom = await page.evaluate(() =>
        Math.round(document.querySelector("header + ul > li:first-child p").getBoundingClientRect().bottom + scrollY),
      );
      const beside = rows.filter((r) => r.tagBesideName).length;
      const alone = rows.filter((r) => r.barAlone).map((r) => r.name);
      const twoLine = rows.filter((r) => r.nameLines > 1).length;
      const total = rows.reduce((a, r) => a + r.rowH, 0);
      console.log(
        `${String(w).padEnd(4)} ${name.padEnd(6)} first-entry bottom ${firstBottom} · tag beside name ${beside}/10 · names on 2+ lines ${twoLine}/10 · bar alone ${alone.length ? alone.join("; ") : "none"} · name rows total ${total}px`,
      );
      if (SHOTS[w]) {
        const file = join(OUT, `cycles-${name}-${w}x${h}.png`);
        await page.screenshot({ path: file });
        console.log(`     frame ${file}`);
      }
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
