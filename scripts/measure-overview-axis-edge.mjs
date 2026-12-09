// Measure whether the at-a-glance axis labels stay inside the figure (I-071 walker finding,
// 2026-12-09: "1950" read as cut off at the right edge at 320x568).
// Usage: node scripts/measure-overview-axis-edge.mjs <origin>
// Exit 0 when every label is inside its figure, 3 when any spills.
import { chromium } from "./lib/no-analytics-playwright.mjs";

const origin = process.argv[2] || "https://sinusoidalhistory.com";
const ranges = ["", "range=1800-1950", "range=modern", "range=1803-1953"];
const browser = await chromium.launch();
let spills = 0;
try {
  for (const [w, h] of [[320, 568], [390, 664]]) {
    for (const r of ranges) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      const q = r ? `?${r}&synthetic=1` : "?synthetic=1";
      await page.goto(`${origin}/${q}`, { waitUntil: "networkidle" });
      const fig = page.locator('figure[aria-labelledby="cycle-overview-title"]');
      await fig.waitFor({ state: "visible", timeout: 20000 });
      const m = await fig.evaluate((f) => {
        const fb = f.getBoundingClientRect();
        const row = f.querySelector("div[aria-hidden]");
        const rb = row ? row.getBoundingClientRect() : null;
        const labels = row ? [...row.querySelectorAll(":scope > span")].map((s) => {
          const b = s.getBoundingClientRect();
          return { t: s.textContent, l: Math.round(b.left * 10) / 10, r: Math.round(b.right * 10) / 10 };
        }) : [];
        return { figL: fb.left, figR: fb.right, rowL: rb?.left, rowR: rb?.right, rowW: rb?.width, labels };
      });
      const out = m.labels.filter((x) => x.r > m.figR + 0.5 || x.l < m.figL - 0.5);
      spills += out.length;
      console.log(`${w}x${h} ${r || "default"}: fig ${m.figL.toFixed(1)}-${m.figR.toFixed(1)} · row ${m.rowL?.toFixed(1)}-${m.rowR?.toFixed(1)} (w ${m.rowW?.toFixed(1)}) · ${m.labels.map((x) => `${x.t}[${x.l}-${x.r}]`).join(" ")}${out.length ? ` · SPILL: ${out.map((x) => x.t).join(",")}` : ""}`);
      await ctx.close();
    }
  }
} finally {
  await browser.close();
}
console.log(spills ? `RED: ${spills} label(s) outside their figure` : "OK: every label inside its figure");
process.exit(spills ? 3 : 0);
