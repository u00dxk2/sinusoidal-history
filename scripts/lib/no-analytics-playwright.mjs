/**
 * Playwright, with the analytics endpoints blocked. Browser scripts in scripts/, docs/claims/
 * and docs/design-pass-2026-11-17/ import `chromium` / `webkit` / `firefox` / `devices` from
 * HERE, never from "playwright", so their check, walk and screenshot runs do not reach the
 * site's counter.
 *
 * Two layers: the counter itself never starts under an automated browser (`navigator.webdriver`,
 * src/lib/analytics.ts), and this wrapper installs a route that aborts any request to
 * `*.posthog.com` or to a `/ingest/*` path on every context opened through `launch()` +
 * `newContext()` / `newPage()` or `launchPersistentContext()`, should the first layer ever
 * regress. Not covered: a page-level route a script adds that answers those URLs itself, service
 * workers, and `connect()` / `connectOverCDP()` browsers. `src/lib/noAnalyticsPlaywright.test.ts`
 * holds the three folders (top level) to the import; `node scripts/lib/no-analytics-playwright.mjs
 * --selftest` shows both requests reaching the abort handler and an ordinary request passing
 * (its control run answers locally, so nothing leaves the machine).
 */
import { pathToFileURL } from "node:url";
import * as pw from "playwright";

export const BLOCKED_REQUEST_RE = /^https?:\/\/(?:[^/]*\.)?posthog\.com(?:[:/]|$)|^https?:\/\/[^/]+\/ingest(?:\/|$)/i;

/** Requests the wrapper aborted in this process (url list), for a script that wants to report it. */
export const blockedRequests = [];

async function blockOn(target) {
  await target.route(BLOCKED_REQUEST_RE, (route) => {
    blockedRequests.push(route.request().url());
    return route.abort("blockedbyclient");
  });
  return target;
}

function wrapBrowser(browser) {
  const newContext = browser.newContext.bind(browser);
  const newPage = browser.newPage.bind(browser);
  browser.newContext = async (...args) => blockOn(await newContext(...args));
  browser.newPage = async (...args) => {
    const page = await newPage(...args);
    await blockOn(page.context());
    return page;
  };
  return browser;
}

function wrapType(type) {
  return new Proxy(type, {
    get(t, prop) {
      if (prop === "launch") return async (...args) => wrapBrowser(await t.launch(...args));
      if (prop === "launchPersistentContext") return async (...args) => blockOn(await t.launchPersistentContext(...args));
      const v = Reflect.get(t, prop);
      return typeof v === "function" ? v.bind(t) : v;
    },
  });
}

export const chromium = wrapType(pw.chromium);
export const webkit = wrapType(pw.webkit);
export const firefox = wrapType(pw.firefox);
export const devices = pw.devices;

async function selftest() {
  // A page that tries to reach both endpoints. Served from a data-free local route so nothing
  // touches the network: the requests are intercepted before they leave either way.
  const html = `<script>
    fetch("https://us.i.posthog.com/e/?probe=1").catch(() => {});
    fetch("/ingest/e/?probe=1").catch(() => {});
    fetch("/ok.txt").catch(() => {});
  </script>`;
  // Page routes run before context routes. The page handler serves the probe page and answers
  // the ordinary request locally; in the CONTROL run it also answers the analytics requests
  // locally (so the control sends nothing real) and records them as "would have left". In the
  // wrapped run it falls back on them, to the wrapper's context route.
  const run = async (type, { control }) => {
    const browser = await type.launch();
    const context = await browser.newContext();
    const page = await context.newPage();
    const reached = [];
    await page.route("**/*", (route) => {
      const url = route.request().url();
      if (url === "http://selftest.local/") return route.fulfill({ status: 200, contentType: "text/html", body: html });
      if (control || !BLOCKED_REQUEST_RE.test(url)) { reached.push(url); return route.fulfill({ status: 200, body: "" }); }
      return route.fallback();
    });
    await page.goto("http://selftest.local/");
    await page.waitForTimeout(500);
    await browser.close();
    return reached;
  };
  const before = blockedRequests.length;
  const unwrapped = await run(pw.chromium, { control: true });
  const wrapped = await run(chromium, { control: false });
  const blocked = blockedRequests.slice(before);
  const hit = (list, needle) => list.some((u) => u.includes(needle));
  const results = [
    ["control: without the wrapper the PostHog request goes out", hit(unwrapped, "posthog.com/e/")],
    ["control: without the wrapper the /ingest request goes out", hit(unwrapped, "/ingest/e/")],
    ["wrapped: PostHog request blocked", hit(blocked, "posthog.com/e/") && !hit(wrapped, "posthog.com")],
    ["wrapped: /ingest request blocked", hit(blocked, "/ingest/e/") && !hit(wrapped, "/ingest/")],
    ["wrapped: an ordinary request still goes out", hit(wrapped, "/ok.txt")],
  ];
  for (const [name, ok] of results) console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
  const failed = results.filter(([, ok]) => !ok).length;
  console.log(`RESULT: ${failed ? "FAIL" : "PASS"} (exit ${failed ? 1 : 0})`);
  process.exit(failed ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href && process.argv.includes("--selftest")) {
  await selftest();
}
