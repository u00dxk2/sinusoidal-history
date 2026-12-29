#!/usr/bin/env node
/**
 * W-008: has Google fetched each rewritten page since its rewrite went live?
 *
 *   doppler run --project skylark-site --config dev_personal -- node scripts/read-google-last-crawl.mjs
 *   node scripts/read-google-last-crawl.mjs --selfcheck     (no key, no network)
 *
 * Asks Search Console's URL Inspection, through skylark-site's cc-gsc-inspect.mjs, one page each,
 * side by side. LIVE_SINCE is the Render deploy's finishedAt for the last change to that page:
 * move it when a page here changes again. Exit 0 = every page read (YES or NO), 2 = any UNREAD.
 */
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const INSPECT = "C:/dev/skylark/skylark-site/scripts/cc-gsc-inspect.mjs";
const SITE = "https://sinusoidalhistory.com";
const LIVE_SINCE = {
  "/cycles/dalio": "2026-12-25T15:06:02Z",
  "/cycles/strauss-howe": "2026-12-25T15:06:02Z",
  "/cycles/turchin": "2026-12-25T15:06:02Z",
  "/cycles/kondratiev": "2026-12-25T15:06:02Z",
  "/cycles": "2026-12-26T02:55:54Z",
};

/** YES = crawled after the rewrite went live, NO = before it, UNREAD = no usable crawl time. */
function judge(lastCrawl, liveSince) {
  const at = Date.parse(lastCrawl ?? "");
  if (Number.isNaN(at)) return "UNREAD";
  return at > Date.parse(liveSince) ? "YES" : "NO";
}

if (process.argv.includes("--selfcheck")) {
  const live = LIVE_SINCE["/cycles"];
  const cases = [
    ["2026-12-26T02:55:55Z", "YES"],
    ["2026-12-26T02:55:53Z", "NO"],
    [null, "UNREAD"],
    ["never", "UNREAD"],
  ];
  const bad = cases.filter(([crawl, want]) => judge(crawl, live) !== want);
  console.log(bad.length ? `RESULT: FAIL ${JSON.stringify(bad)}` : `RESULT: PASS ${cases.length} cases`);
  process.exit(bad.length ? 1 : 0);
}

const run = promisify(execFile);
const rows = await Promise.all(
  Object.entries(LIVE_SINCE).map(async ([path, liveSince]) => {
    try {
      const { stdout } = await run(
        process.execPath,
        [INSPECT, "--project", "sinusoidal-cycles", "--url", SITE + path, "--json"],
        { timeout: 45_000 }
      );
      const { lastCrawlTime, coverageState } = JSON.parse(stdout);
      return { path, liveSince, lastCrawlTime, coverageState, back: judge(lastCrawlTime, liveSince) };
    } catch {
      return { path, liveSince, back: "UNREAD" };
    }
  })
);
for (const r of rows) {
  console.log(
    `${r.back.padEnd(6)} ${r.path.padEnd(22)} last crawl ${r.lastCrawlTime ?? "-"} · live since ${r.liveSince} · ${r.coverageState ?? "-"}`
  );
}
const n = (word) => rows.filter((r) => r.back === word).length;
console.log(`RESULT: ${n("UNREAD") ? "UNREAD" : "READ"} · back ${n("YES")} · not back ${n("NO")} · unread ${n("UNREAD")} of ${rows.length}`);
process.exitCode = n("UNREAD") ? 2 : 0;
