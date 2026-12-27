import type { MetadataRoute } from "next";
import { cycles } from "@/data/cycles";
import pageChanges from "@/data/pageChanges.json";
import { cycleRoutePath } from "@/lib/cycleRoutes";
import { SITE_URL } from "@/lib/siteConfig";

const lastChanged: Record<string, { changed: string }> = pageChanges;

function entry(
  path: string,
  changeFrequency: "monthly" | "yearly",
  priority: number,
): MetadataRoute.Sitemap[number] {
  return {
    url: `${SITE_URL}${path}`,
    lastModified: lastChanged[path]?.changed,
    changeFrequency,
    priority,
  };
}

/**
 * HTML pages only, each with the day its words last changed (2026-12-26).
 *
 * The date is read from `src/data/pageChanges.json`, never from the clock: until 2026-11-21 every
 * URL carried `new Date()`, so all of them shared the build time and moved on every deploy, and a
 * lastmod that always says "just now" is one a search engine learns to ignore. From then until
 * this record existed the honest value was none. `src/lib/pageChanges.test.ts` renders each page
 * and goes red when its words change and its date does not; `node scripts/stamp-page-dates.mjs`
 * sets the date. What counts as "words", and what the check cannot see (a revert, for one), is in
 * that test's header.
 *
 * The plain-text mirrors (`/llms.txt`, `/about.md`, `/methods.md`, `/colophon.md`) left the
 * sitemap on 2026-11-21. Each `.md` repeats an HTML page that is listed here, and carries a
 * `Link: rel="canonical"` header naming that page (next.config.ts). The files are still served
 * and still linked; crawlers fetch them already (crawl read 2026-09-08).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    entry("/", "monthly", 1),
    entry("/cycles", "monthly", 0.9),
    // One static route per cycle — the indexable home of each theory's
    // period, reference peak, calibration rationale, and paired series.
    ...cycles.map((cycle) => entry(cycleRoutePath(cycle), "monthly", 0.8)),
    entry("/poster", "monthly", 0.8),
    entry("/methods", "yearly", 0.7),
    entry("/about", "yearly", 0.6),
    entry("/colophon", "yearly", 0.6),
    entry("/embed/docs", "yearly", 0.5),
  ];
}
