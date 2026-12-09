// I-071 walker read (pre-registered in docs/walks/2026-12-09-i071-preregistration.md): screenshot
// ONLY the at-a-glance figure on a zoomed production page, so a walker reads the start year from
// the axis and not from the readout or the status line.
// Usage: node scripts/shoot-i071-axis.mjs <origin> <out-dir>
import { chromium } from "./lib/no-analytics-playwright.mjs";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const origin = process.argv[2] || "https://sinusoidalhistory.com";
const outDir = process.argv[3];
if (!outDir) {
  console.error("usage: node scripts/shoot-i071-axis.mjs <origin> <out-dir>");
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
let failed = 0;
try {
  for (const [w, h] of [[320, 568], [390, 664]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    await page.goto(`${origin}/?range=1800-1950&synthetic=1`, { waitUntil: "networkidle" });
    const fig = page.locator('figure[aria-labelledby="cycle-overview-title"]');
    await fig.waitFor({ state: "visible", timeout: 20000 });
    const labels = await fig.locator("div[aria-hidden] > span").allInnerTexts();
    const file = join(outDir, `axis-${w}x${h}.png`);
    await fig.screenshot({ path: file });
    console.log(`${w}x${h}: ${file} · axis labels in DOM: ${labels.join(", ")}`);
    if (labels[0] !== "1800") failed++;
    await ctx.close();
  }
} finally {
  await browser.close();
}
console.log(failed ? `RED: ${failed} size(s) do not label 1800 first` : "OK: both sizes label 1800 first");
process.exit(failed ? 3 : 0);
