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
// Four more legs from Codex r1: zoomed to Modern, the press returns to the full range so the curve
// can be seen to move, and Back restores the zoom; a window too short for curve and slider still
// shows the slider; a panel that takes 1.5s to appear is still landed on; and if the reader presses
// a key in that wait, nothing pulls them back.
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
  const fresh = async (path, height = 768) => {
    const page = await browser.newPage({ viewport: { width: 1366, height } });
    await page.goto(`${origin}${path}`, { waitUntil: "networkidle" });
    return [page, page.getByRole("link", { name: "Move a peak yourself" })];
  };
  {
    const [page, link] = await fresh("/?range=modern");
    await link.click();
    await page.waitForTimeout(1200);
    const a = await read(page);
    for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(300);
    const moved = (await read(page)).path !== a.path;
    check("from Modern: lands and an arrow key moves the curve", a.landed && moved, `${page.url()} ${a.detail}`);
    await page.goBack();
    await page.waitForTimeout(800);
    check("from Modern: Back restores the zoom", page.url().endsWith("/?range=modern"), page.url());
    await page.close();
  }
  {
    const [page, link] = await fresh("/", 260);
    await link.click();
    await page.waitForTimeout(1200);
    const box = await page.locator('[data-facet-id] [role="slider"]').first().boundingBox();
    check("260px-high window: the peak slider is on screen", !!box && box.y >= 0 && box.y + box.height <= 260, `slider top=${Math.round(box?.y ?? -1)}`);
    await page.close();
  }
  for (const movesOn of [false, true]) {
    const [page, link] = await fresh("/");
    // Hide the panel from the link for 1.5s, as a slow device would.
    await page.evaluate(() => {
      const real = document.querySelector.bind(document);
      const until = performance.now() + 1500;
      document.querySelector = (s) => (s.startsWith("[data-calibrate-panel]") && performance.now() < until ? null : real(s));
    });
    await link.click();
    if (movesOn) await page.keyboard.press("Tab");
    await page.waitForTimeout(2600);
    const a = await read(page);
    if (movesOn) check("slow panel, reader pressed Tab meanwhile: not pulled back", !a.landed && a.focus === null, a.detail);
    else check("slow panel: still lands, with focus", a.landed && a.focus === "Reference peak year", a.detail);
    await page.close();
  }
} finally {
  await browser.close();
}
const failed = results.filter((ok) => !ok).length;
console.log(`RESULT: ${results.length - failed} of ${results.length} pass (exit ${failed ? 3 : 0})`);
process.exit(failed ? 3 : 0);
