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
 * HTML pages only. Four theory pages carry the day the text they show on load last changed
 * (2026-12-26); no other page carries a date.
 *
 * The dates are read from `src/data/pageChanges.json`, never from the clock: until 2026-11-21
 * every URL carried `new Date()`, so all of them shared the build time and moved on every deploy,
 * and a lastmod that always says "just now" is one a search engine learns to ignore. No date is
 * honest; a wrong one is not. `src/lib/pageChanges.test.ts` holds the promise and its limits.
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
