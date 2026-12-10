// I-071 left-edge walker read (pre-registered in docs/walks/2026-12-10-i071-left-edge-preregistration.md):
// screenshot ONLY the at-a-glance figure on zoomed production pages, and read the live page in its
// own right: is the start label the edge tick (data-axis-edge), and where does its box sit against
// the axis row's left edge? The geometry is what a failed walk is read against before any revert.
// Usage: node scripts/shoot-i071-edge.mjs <origin> <out-dir>
import { chromium } from "./lib/no-analytics-playwright.mjs";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const origin = process.argv[2] || "https://sinusoidalhistory.com";
const outDir = process.argv[3];
if (!outDir) {
  console.error("usage: node scripts/shoot-i071-edge.mjs <origin> <out-dir>");
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });

const WINDOWS = [
  ["1800-1950", "1800"],
  ["1815-1965", "1815"],
];
const browser = await chromium.launch();
let failed = 0;
try {
  for (const [range, start] of WINDOWS) {
    for (const [w, h] of [[320, 568], [390, 664]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      await page.goto(`${origin}/?range=${range}&synthetic=1`, { waitUntil: "networkidle" });
      const fig = page.locator('figure[aria-labelledby="cycle-overview-title"]');
      await fig.waitFor({ state: "visible", timeout: 20000 });
      const row = fig.locator("div[aria-hidden].relative");
      const read = await row.evaluate((el) => {
        const rowBox = el.getBoundingClientRect();
        return [...el.children].map((s) => {
          const b = s.getBoundingClientRect();
          return {
            text: s.textContent,
            edge: s.hasAttribute("data-axis-edge"),
            left: Math.round((b.left - rowBox.left) * 10) / 10,
            right: Math.round((b.right - rowBox.left) * 10) / 10,
            rowWidth: Math.round(rowBox.width * 10) / 10,
          };
        });
      });
      const file = join(outDir, `edge-${range}-${w}x${h}.png`);
      await fig.screenshot({ path: file });
      const first = read[0];
      const ok =
        first && first.text === start && first.edge && first.left >= 0 && first.left <= 4 &&
        read.slice(1).every((t) => !t.edge && t.left >= first.right && t.right <= t.rowWidth);
      if (!ok) failed++;
      console.log(
        `${range} ${w}x${h}: ${ok ? "OK" : "RED"} · ${file} · ` +
          read.map((t) => `${t.text}${t.edge ? "[edge]" : ""} ${t.left}–${t.right}`).join(", ") +
          ` · row ${first?.rowWidth}px`,
      );
      await ctx.close();
    }
  }
} finally {
  await browser.close();
}
console.log(failed ? `RED: ${failed} shot(s) fail the edge geometry` : "OK: every shot starts on an edge tick, no overlap");
process.exit(failed ? 3 : 0);
