import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import recorded from "@/data/pageChanges.json";
import { cycles } from "@/data/cycles";
import { cycleRoutePath, cycleSlug } from "@/lib/cycleRoutes";
import { SITE_URL } from "@/lib/siteConfig";

// The gate behind the sitemap's `lastModified` (src/app/sitemap.ts, 2026-12-26).
//
// src/data/pageChanges.json holds, per page, the day its words last changed and a seal over that
// day AND the words. This test renders every page in the sitemap and recomputes the seal, so it
// goes red when a page's words change and nobody stamped it, and when a date is edited by hand.
// The fix is always the same: `node scripts/stamp-page-dates.mjs`, on the day you ship.
//
// "Words" = the page's own title, its description, and the text its own component renders. It
// does NOT see (Codex r1, 2026-12-26):
//   - the shared header, footer and the site name after each title (one edit is not 17 changes);
//   - text a browser adds after its CSV files load, and the "Loading" text shown before that;
//   - attribute text (alt, aria-label), pictures, styling, and a space lost beside a tag;
//   - turning the design pass off, or a rewrite that serves another page at this address.
// And it cannot see history. A REVERT brings back the old words WITH their old, still valid
// stamp, so this stays green while the date is wrong. After one, name the pages it changed back:
// `node scripts/stamp-page-dates.mjs /cycles/dalio`.
//
// The clock and the design-pass flag are pinned. Without the pin every page that draws a curve
// would go red on 1 January, when "cut at today" moves by a year and nobody changed a word.
// So the yearly tick moves no date, on purpose.
const PINNED_NOW = new Date("2026-12-01T12:00:00Z");

type Entry = { changed: string; seal: string };
type Meta = { title?: unknown; description?: unknown };

export const seal = (changed: string, words: string) =>
  createHash("sha256").update(`${changed}\n${words}`).digest("hex").slice(0, 24);

const visibleText = (html: string) =>
  html
    .replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const render = (node: ReactNode) =>
  visibleText(renderToStaticMarkup(createElement(NuqsTestingAdapter, null, node)));

const wordsOf = (meta: Meta, node: ReactNode) =>
  [String(meta.title ?? ""), String(meta.description ?? ""), render(node)].join("\n");

/** Every page's words, keyed by path. Imports are lazy so the pins below are set first. */
async function allPageWords(): Promise<Record<string, string>> {
  const plain = {
    "/": await import("@/app/(app)/page"),
    "/cycles": await import("@/app/(app)/cycles/page"),
    "/poster": await import("@/app/poster/page"),
    "/methods": await import("@/app/(app)/methods/page"),
    "/about": await import("@/app/(app)/about/page"),
    "/colophon": await import("@/app/(app)/colophon/page"),
    "/embed/docs": await import("@/app/embed/docs/page"),
  };
  const out: Record<string, string> = {};
  for (const [route, page] of Object.entries(plain)) {
    out[route] = wordsOf(page.metadata as Meta, createElement(page.default));
  }
  const cyclePage = await import("@/app/(app)/cycles/[id]/page");
  for (const c of cycles) {
    const params = Promise.resolve({ id: cycleSlug(c) });
    out[cycleRoutePath(c)] = wordsOf(
      (await cyclePage.generateMetadata({ params })) as Meta,
      await cyclePage.default({ params }),
    );
  }
  return out;
}

/** Paths whose recorded seal does not match the words the page renders now. */
export function unstamped(record: Record<string, Entry>, words: Record<string, string>): string[] {
  return Object.keys(words).filter(
    (p) => !record[p] || record[p].seal !== seal(record[p].changed, words[p]),
  );
}

describe("the sitemap's per-page dates", () => {
  let words: Record<string, string> = {};
  let record = recorded as Record<string, Entry>;

  beforeAll(async () => {
    vi.stubEnv("NEXT_PUBLIC_DESIGN_PASS_VARIANT", "a");
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(PINNED_NOW);
    words = await allPageWords();
    vi.useRealTimers();

    // Write mode, set by scripts/stamp-page-dates.mjs: pages whose words moved, and pages named on
    // its command line, get today's date; every other entry is kept as it was.
    const today = process.env.PAGE_DATES_STAMP;
    if (today) {
      // In CI a stamp would turn this gate green on a file nobody committed.
      if (process.env.CI) throw new Error("PAGE_DATES_STAMP is set in CI: stamp locally and commit");
      const named = (process.env.PAGE_DATES_PAGES ?? "").split(" ").filter(Boolean);
      const unknown = named.filter((p) => !(p in words));
      if (unknown.length) throw new Error(`not a page in the sitemap: ${unknown.join(", ")}`);
      const moved = new Set([...unstamped(record, words), ...named]);
      record = Object.fromEntries(
        Object.keys(words).map((p) => [
          p,
          moved.has(p) ? { changed: today, seal: seal(today, words[p]) } : record[p],
        ]),
      );
      writeFileSync(
        path.resolve(process.cwd(), "src/data/pageChanges.json"),
        `${JSON.stringify(record, null, 2)}\n`,
      );
      console.log(`stamped ${today}: ${[...moved].join(", ") || "nothing, no page's words moved"}`);
    }
  }, 60_000);

  afterAll(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("every page's words match its stamp (red? run: node scripts/stamp-page-dates.mjs)", () => {
    expect(unstamped(record, words)).toEqual([]);
  });

  it("goes red for a changed word, a hand-edited date and a missing page", () => {
    const p = "/cycles/dalio";
    expect(unstamped(record, { ...words, [p]: `${words[p]} more` })).toEqual([p]);
    const redated = { ...record, [p]: { ...record[p], changed: "2026-01-01" } };
    expect(unstamped(redated, words)).toEqual([p]);
    const missing = { ...record };
    delete missing[p];
    expect(unstamped(missing, words)).toEqual([p]);
  });

  it("reads real pages, not loading fallbacks", () => {
    // Exactly the words a reader sees, so an empty or half-rendered page cannot be sealed.
    expect(words["/poster"]).not.toContain("Loading poster");
    for (const c of cycles) expect(words["/"]).toContain(c.name.replace(/&/g, "&amp;"));
    for (const [p, w] of Object.entries(words)) expect({ p, long: w.length > 400 }).toEqual({ p, long: true });
  });

  // Skipped while stamping: the sitemap has already imported the record as it was.
  it.skipIf(process.env.PAGE_DATES_STAMP)("the sitemap lists exactly the recorded pages, each with its own recorded date", async () => {
    const { default: sitemap } = await import("@/app/sitemap");
    const listed = Object.fromEntries(
      sitemap().map((e) => [new URL(e.url).pathname, e.lastModified]),
    );
    expect(sitemap().every((e) => e.url.startsWith(`${SITE_URL}/`))).toBe(true);
    expect(listed).toEqual(
      Object.fromEntries(Object.entries(record).map(([p, e]) => [p, e.changed])),
    );
    expect(Object.keys(listed).sort()).toEqual(Object.keys(words).sort());
  });

  it("every date is a real day, and none is in the future", () => {
    // A day of slack: the stamp is Denver's day and CI runs in UTC.
    const latest = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    for (const { changed } of Object.values(record)) {
      expect(new Date(`${changed}T00:00:00Z`).toISOString().slice(0, 10)).toBe(changed);
      expect(changed <= latest).toBe(true);
    }
  });
});
