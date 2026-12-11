// iOS reload investigation (2026-12-11): the first iPhone reader loaded /?focus=turchin four times
// in under four minutes, two of them ~0.5-1s after leaving the previous load. This reads the
// production page in WebKit at iPhone sizes and records the facts a reload theory rests on:
//   1. does the page reload ITSELF (document loads counted over an idle window and after taps/scrolls)?
//   2. where is the page scrolled on arrival (Safari's pull-to-refresh needs scroll-top)?
//   3. what touch-action / overscroll-behavior do the document and the charts compute?
//   4. does a touchmove started on each chart get cancelled by the page (if not, the document gets it)?
//   5. console errors and page errors.
// Playwright cannot fire Safari's own pull-to-refresh, so (2)+(4) test its precondition, not the reload.
// Usage: node scripts/check-ios-touch-reload.mjs <origin> [idleSeconds]
// Exit 0: no self-reload, no page error. Exit 3: a self-reload or a page error was seen.
import { webkit } from "./lib/no-analytics-playwright.mjs";

const origin = process.argv[2] || "https://sinusoidalhistory.com";
const idleMs = Number(process.argv[3] || 20) * 1000;
const UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const SIZES = [
  [390, 664],
  [402, 656],
];
const URLS = ["/?focus=turchin", "/?focus=dalio"];

const browser = await webkit.launch();
let red = 0;
try {
  for (const path of URLS) {
    for (const [w, h] of SIZES) {
      const ctx = await browser.newContext({
        viewport: { width: w, height: h },
        userAgent: UA,
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 3,
      });
      const page = await ctx.newPage();
      let loads = 0;
      const errors = [];
      page.on("load", () => loads++);
      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(`console: ${m.text().slice(0, 160)}`);
      });
      const url = `${origin}${path}${path.includes("?") ? "&" : "?"}synthetic=1`;
      await page.goto(url, { waitUntil: "networkidle" });
      // The home chart renders client-side; wait for a sizeable svg before reading anything.
      await page
        .waitForFunction(
          () => [...document.querySelectorAll("svg")].some((s) => s.getBoundingClientRect().width > 200),
          null,
          { timeout: 20000 },
        )
        .catch(() => {});
      await page.waitForTimeout(1500);

      const facts = await page.evaluate(() => {
        const cs = (el) => {
          if (!el) return null;
          const s = getComputedStyle(el);
          return `${s.touchAction}/${s.overscrollBehaviorY}`;
        };
        const overview = document.querySelector('figure[aria-labelledby="cycle-overview-title"]');
        const svgs = [...document.querySelectorAll("svg")]
          .map((s) => ({ s, r: s.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 200 && r.height > 120);
        // WebKit refuses `new Touch()` from page script, so a synthetic touchmove cannot be
        // dispatched here. The app's own src has no touch or pointer handler on the charts
        // (git grep, 2026-12-11), so the computed touch-action up the ancestor chain is the read.
        const chain = (el) => {
          const out = [];
          for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
            const t = getComputedStyle(n).touchAction;
            if (t && t !== "auto") out.push(`${n.tagName.toLowerCase()}:${t}`);
          }
          return out.join(",") || "auto all the way up";
        };
        const probe = (el) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          const x = r.left + r.width / 2;
          const y = Math.max(1, Math.min(innerHeight - 1, r.top + r.height / 2));
          const target = document.elementFromPoint(x, y) || el;
          return {
            tag: `${target.tagName.toLowerCase()}${target.getAttribute("class") ? "." + String(target.getAttribute("class")).split(" ")[0] : ""}`,
            touch: cs(target),
            chain: chain(target),
            top: Math.round(r.top),
            height: Math.round(r.height),
          };
        };
        return {
          h1: document.querySelector("h1")?.textContent?.trim().slice(0, 60) ?? null,
          variant: document.documentElement.getAttribute("data-design-variant") ?? document.body.getAttribute("data-design-variant"),
          svgCount: document.querySelectorAll("svg").length,
          figures: [...document.querySelectorAll("figure")].map((f) => f.getAttribute("aria-labelledby") || "?").join(","),
          scrollY: Math.round(scrollY),
          docHeight: document.documentElement.scrollHeight,
          html: cs(document.documentElement),
          body: cs(document.body),
          overview: probe(overview),
          bigSvgs: svgs.slice(0, 4).map(({ s }) => probe(s)),
          domNodes: document.getElementsByTagName("*").length,
        };
      });

      // Ordinary use: taps on the chart centres and a few scrolls, then an idle window.
      for (const t of [facts.overview, ...facts.bigSvgs].filter(Boolean)) {
        if (t.top >= 0 && t.top < h) await page.touchscreen.tap(w / 2, Math.min(h - 5, t.top + t.height / 2)).catch(() => {});
        await page.waitForTimeout(300);
      }
      for (const dy of [300, 600, -900]) {
        await page.evaluate((d) => window.scrollBy(0, d), dy);
        await page.waitForTimeout(400);
      }
      await page.waitForTimeout(idleMs);
      const selfReload = loads > 1;
      if (selfReload || errors.length) red++;
      const fmt = (p) =>
        p ? `${p.tag} touch/overscroll=${p.touch} non-auto touch-action up the chain: ${p.chain} · top=${p.top} h=${p.height}` : "absent";
      console.log(
        `${path} ${w}x${h}: ${selfReload || errors.length ? "RED" : "OK"} · loads ${loads} over ${idleMs / 1000}s idle + taps/scrolls · ` +
          `arrival scrollY ${facts.scrollY} of ${facts.docHeight} · html ${facts.html} · body ${facts.body} · dom ${facts.domNodes} · ` +
          `h1 "${facts.h1}" · variant ${facts.variant} · svg ${facts.svgCount} · figures [${facts.figures}]`,
      );
      console.log(`  overview: ${fmt(facts.overview)}`);
      facts.bigSvgs.forEach((p, i) => console.log(`  svg[${i}]: ${fmt(p)}`));
      for (const e of errors.slice(0, 5)) console.log(`  ${e}`);
      await ctx.close();
    }
  }
} finally {
  await browser.close();
}
console.log(`RESULT: ${red ? `RED — ${red} run(s) saw a self-reload or a page error` : "OK — no self-reload, no page error"} (exit ${red ? 3 : 0})`);
process.exit(red ? 3 : 0);
