// Press the home page's "Move a peak yourself" and say whether the reader ends up at the sliders.
//
//   node scripts/check-move-a-peak.mjs [origin]
//
// origin defaults to https://sinusoidalhistory.com; the page needs the design-pass flag on, as
// production has it. Exit 0 all PASS, 3 any FAIL. The link shows from 640px up, so the sizes are
// laptop and tablet. Per run: the curve's top, the peak slider and r are on screen after the press,
// focus is on the peak slider, and an arrow key then moves the drawn curve. Also: a second press
// after scrolling back up lands again, Back returns to the Facets tab on the same page, and the
// link's own address (new tab, no JavaScript routing) lands on the curve.
// Red arm: production on 2026-12-25 before the change (e7cf44f), where the page never moved.
// NOT SEEN: whether a reader understands the slider; touch; a press before the page is ready.
import { chromium } from "./lib/no-analytics-playwright.mjs";

const origin = (process.argv[2] ?? "https://sinusoidalhistory.com").replace(/\/$/, "");
const results = [];
const check = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};

const read = (page) =>
  page.evaluate(() => {
    const at = (sel) => document.querySelector(sel)?.getBoundingClientRect();
    const chart = at('[data-facet-id] svg[role="img"]');
    const slider = at('[data-facet-id] [role="slider"]');
    const r = at('[data-facet-id] [aria-live="polite"]');
    const on = (b, whole) => !!b && b.height > 0 && b.top >= 0 && (whole ? b.bottom : b.top) <= innerHeight;
    return {
      landed: on(chart, false) && on(slider, true) && on(r, true),
      focus: document.activeElement?.getAttribute("role") === "slider" ? document.activeElement.getAttribute("aria-label") : null,
      detail: `scrollY=${Math.round(scrollY)} chart=${Math.round(chart?.top ?? -1)} slider=${Math.round(slider?.top ?? -1)} r bottom=${Math.round(r?.bottom ?? -1)} of ${innerHeight}`,
      path: [...document.querySelectorAll('[data-facet-id] svg[role="img"] path')].map((p) => p.getAttribute("d")).join("|"),
    };
  });

const browser = await chromium.launch();
try {
  for (const [w, h, how, motion] of [
    [1366, 768, "mouse", "no-preference"],
    [1366, 768, "keyboard", "reduce"],
    [820, 1180, "mouse", "no-preference"],
  ]) {
    const tag = `${w}x${h} ${how}${motion === "reduce" ? " reduced-motion" : ""}`;
    const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: motion });
    await page.goto(`${origin}/`, { waitUntil: "networkidle" });
    const link = page.getByRole("link", { name: "Move a peak yourself" });
    const press = async () => {
      if (how === "mouse") await link.click();
      else {
        await link.focus();
        await page.keyboard.press("Enter");
      }
      await page.waitForTimeout(1200);
    };
    await press();
    const a = await read(page);
    check(`${tag}: curve, slider and r on screen`, a.landed, a.detail);
    check(`${tag}: focus on the peak slider`, a.focus === "Reference peak year", `focus=${a.focus}`);
    for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(300);
    check(`${tag}: an arrow key moves the curve`, a.path !== "" && (await read(page)).path !== a.path);

    await page.evaluate(() => window.scrollTo(0, 0));
    await press();
    const b = await read(page);
    check(`${tag}: a second press lands again`, b.landed && b.focus !== null, b.detail);

    await page.goBack();
    await page.waitForTimeout(800);
    const back = await page.evaluate(() => ({
      path: location.pathname,
      tab: document.querySelector('[role="tab"][aria-selected="true"]')?.textContent ?? "none",
    }));
    check(`${tag}: Back returns to the Facets tab`, back.path === "/" && back.tab === "Facets", `${back.path} ${back.tab}`);

    if (how === "mouse") {
      await page.goto(`${origin}/`, { waitUntil: "networkidle" });
      const href = await link.getAttribute("href");
      await page.goto(origin + href, { waitUntil: "networkidle" });
      await page.waitForTimeout(800);
      const c = await read(page);
      check(`${tag}: the link's own address lands on the curve`, c.landed, `${href} ${c.detail}`);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
const failed = results.filter((ok) => !ok).length;
console.log(`RESULT: ${results.length - failed} of ${results.length} pass (exit ${failed ? 3 : 0})`);
process.exit(failed ? 3 : 0);
