import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import recorded from "@/data/pageChanges.json";
import { SITE_URL } from "@/lib/siteConfig";

// The gate behind the four dates in the sitemap (src/app/sitemap.ts, 2026-12-26).
//
// THE ONE PROMISE: each date in src/data/pageChanges.json is the day the text that page's own
// component shows on load last changed. Four pages carry one: Dalio, Strauss-Howe, Turchin and
// Kondratiev. This test renders each and goes red when its text changes and its date does not.
// The red message prints the entry to paste. Paste it on the day you ship.
//
// NOT covered: the site-wide header, footer and description text; the page's own title and
// description; text that appears after load (a data file, a click); attribute text, pictures and
// styling; the design pass switched off.
//
// It compares text with a stored seal and cannot see history, so it does NOT catch a revert (the
// old text returns with its old entry), or an entry pasted on one day and shipped on another.
// After a revert, blank that page's seal: the test goes red and prints a fresh entry.
//
// The clock is real on purpose. Turchin's curve is drawn up to this year, so its text changes on
// 1 January and this goes red then, for a true reason (checked against 2027 on 2026-12-26).
const PAGES = ["dalio", "strauss-howe", "turchin", "kondratiev"];

type Entry = { changed: string; seal: string };
const record: Record<string, Entry> = recorded;

const seal = (changed: string, text: string) =>
  createHash("sha256").update(`${changed}\n${text}`).digest("hex").slice(0, 24);

const matches = (entry: Entry | undefined, text: string) =>
  entry !== undefined && entry.seal === seal(entry.changed, text);

const visibleText = (html: string) =>
  html
    .replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const entryToPaste = (route: string, text: string) => {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Denver" }).format(new Date());
  return `The text of ${route} changed and its date did not. In src/data/pageChanges.json set:\n"${route}": ${JSON.stringify({ changed: today, seal: seal(today, text) })}`;
};

describe("the sitemap's four dates", () => {
  const text: Record<string, string> = {};

  beforeAll(async () => {
    // Production has the design pass on; CI builds with it off.
    vi.stubEnv("NEXT_PUBLIC_DESIGN_PASS_VARIANT", "a");
    const { default: CyclePage } = await import("@/app/(app)/cycles/[id]/page");
    for (const id of PAGES) {
      const page = await CyclePage({ params: Promise.resolve({ id }) });
      text[`/cycles/${id}`] = visibleText(
        renderToStaticMarkup(createElement(NuqsTestingAdapter, null, page)),
      );
    }
  }, 60_000);

  afterAll(() => {
    vi.unstubAllEnvs();
  });

  it.each(PAGES)("/cycles/%s: the text it shows on load matches its date", (id) => {
    const route = `/cycles/${id}`;
    expect(text[route].length).toBeGreaterThan(400);
    expect(matches(record[route], text[route]), entryToPaste(route, text[route])).toBe(true);
  });

  it("a changed word, a hand-edited date and a missing entry all fail to match", () => {
    const now = text["/cycles/dalio"];
    const entry = record["/cycles/dalio"];
    expect(matches(entry, `${now} more`)).toBe(false);
    expect(matches({ ...entry, changed: "2026-01-01" }, now)).toBe(false);
    expect(matches(undefined, now)).toBe(false);
  });

  it("the sitemap dates exactly these four pages, from the record", () => {
    const dated = sitemap().filter((e) => e.lastModified !== undefined);
    expect(Object.fromEntries(dated.map((e) => [e.url, e.lastModified]))).toEqual(
      Object.fromEntries(PAGES.map((id) => [`${SITE_URL}/cycles/${id}`, record[`/cycles/${id}`].changed])),
    );
    expect(Object.keys(record).sort()).toEqual(PAGES.map((id) => `/cycles/${id}`).sort());
    for (const e of dated) expect(e.lastModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
