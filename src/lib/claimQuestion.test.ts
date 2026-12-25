import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import About from "@/app/(app)/about/page";
import CyclesIndex from "@/app/(app)/cycles/page";
import CyclePage from "@/app/(app)/cycles/[id]/page";
import { cycles } from "@/data/cycles";
import { ANSWER_SOURCES, claimAnswer } from "@/lib/claimQuestion";
import { cycleJsonLd, cycleMetaTitle, cycleRoutePath, cycleSlug } from "@/lib/cycleRoutes";

const byId = (id: string) => cycles.find((c) => c.id === id)!;
const dalio = byId("dalio");
const claims = cycles.filter((c) => c.question);

// The answer states no year's position (I-061, David 2026-10-21). Until then it went on
// "… on that wave, 2026 sits at a peak (the curve tops out in 2025 …)".
// "since 2008" is Howe's own date for his theory, named as his in the same sentence.
const HOWES_DATE = "Co-author Neil Howe says yes, since 2008.";
const NO_POSITION = /\b20[0-9]{2}\b|sits at|peaking|rising|falling|tops out/;

const NOT_EVIDENCE =
  "The wave on this page is this site's drawing. It is not a forecast, and not evidence for or against the cycle.";

// The reviewed words, whole. A change here needs a claims review of the new words first.
const REVIEWED: Record<string, string> = {
  kondratiev:
    "Unsettled: studies disagree, and our US record spans 1.4 of the 3.0 cycles our test needs.",
  turchin:
    "He forecast peak US instability in the 2020s, but expects no strict period. Our wealth record is too short for our cycle test.",
  dalio:
    "On his chart US power is long past its 1950s peak. Our GDP record is too short to test the 75-year wave we drew.",
  strauss_howe:
    "Co-author Neil Howe says yes, since 2008. Our US record can't test the cycle: it spans 2.8 of the 3.0 cycles our test needs.",
};

type Row = { cycle_id: string; period_years: number; span_years: number; eligible: boolean };
const primary: Row[] = JSON.parse(
  readFileSync(join(process.cwd(), "public", "data", "spectral", "verdicts.json"), "utf8"),
).primary;

const markup = (el: unknown) =>
  renderToStaticMarkup(el as Parameters<typeof renderToStaticMarkup>[0])
    .replace(/<!-- -->/g, "")
    .replace(/&#x27;/g, "'");

describe("claim pages (cycles.json `question`)", () => {
  it("is these four today, so the other six pages are untouched", () => {
    expect(claims.map((c) => c.id)).toEqual(Object.keys(REVIEWED));
    for (const c of cycles.filter((x) => !x.question)) expect(claimAnswer(c)).toBeNull();
  });

  it("titles the page by the question plus the searchers' own words", () => {
    expect(cycleMetaTitle(dalio)).toBe("Is Ray Dalio's Big Cycle peaking? The theory against the record");
    expect(cycleMetaTitle(byId("kondratiev"))).toBe("Is the Kondratiev wave real? The theory against the record");
  });

  it.each(claims.map((c) => [c.id, c] as const))("%s: every lifted string leads with the reviewed answer", (id, c) => {
    const a = claimAnswer(c)!;
    expect(a.answer).toBe(REVIEWED[id]);
    expect(a.description).toBe(`${c.question} ${REVIEWED[id]}`);
    expect(a.description.length).toBeLessThanOrEqual(165);
    expect(a.text).toBe(`${REVIEWED[id]} ${NOT_EVIDENCE}`);
    expect(a.text.replace(HOWES_DATE, "")).not.toMatch(NO_POSITION);
  });

  // The numbers, recomputed from the frozen file's raw years, not its rounded cycles_covered.
  it.each(claims.map((c) => [c.id, c] as const))("%s: the figures are in this repo's own data", (id, c) => {
    const row = primary.find((r) => r.cycle_id === id)!;
    expect(row.eligible).toBe(false);
    const span = REVIEWED[id].match(/(\d\.\d) of the 3\.0/)?.[1];
    if (span) expect(span).toBe((row.span_years / row.period_years).toFixed(1));
    else expect(["turchin", "dalio"]).toContain(id);
    if (id === "turchin") {
      expect(row.span_years / row.period_years).toBeLessThan(3);
      expect(c.reference_peak_rationale).toContain("the 2020s, the decade in which Turchin forecast that US instability would peak");
    }
    if (id === "dalio") {
      expect(c.reference_peak_rationale).toContain("reached their peaks in the 1950s");
      expect(c.reference_peak_rationale).toContain("shows US decline after 1950");
      expect(c.period_years).toBe(75);
    }
    if (id === "kondratiev") expect(c.caveat).toContain("The periodicity claim is contested.");
  });

  it.each(Object.entries(ANSWER_SOURCES))("%s: links where the theorist says it, under the box", async (id, s) => {
    const html = markup(await CyclePage({ params: Promise.resolve({ id: cycleSlug(byId(id)) }) }));
    expect(html).toContain(s.lead);
    for (const l of s.links) expect(html).toContain(`href="${l.url}"`);
  });

  it("serves the FAQ question and answer in exactly those words (Codex r1, MED)", () => {
    const a = claimAnswer(dalio)!;
    const faq = (cycleJsonLd(dalio, a) as { "@graph": Record<string, unknown>[] })["@graph"].filter(
      (n) => n["@type"] === "FAQPage",
    );
    expect(faq).toHaveLength(1);
    expect(faq[0].mainEntity).toEqual({
      "@type": "Question",
      name: "Is Ray Dalio's Big Cycle peaking?",
      acceptedAnswer: { "@type": "Answer", text: a.text },
    });
  });

  it("adds a FAQPage node only on a claim page", () => {
    const types = (c: (typeof cycles)[number]) =>
      (cycleJsonLd(c, claimAnswer(c)) as { "@graph": { "@type": string }[] })["@graph"].map(
        (n) => n["@type"],
      );
    expect(types(dalio)).toContain("FAQPage");
    for (const c of cycles.filter((x) => !x.question)) expect(types(c)).not.toContain("FAQPage");
  });
});

describe("the claim pages are linked by their question", () => {
  const link = (html: string, c: (typeof cycles)[number]) =>
    new RegExp(`<a[^>]*href="${cycleRoutePath(c)}"[^>]*>${c.question!.replace(/[?]/g, "\\?")}</a>`).test(html);

  it("from /cycles, /about and its markdown mirror", () => {
    const md = readFileSync(join(process.cwd(), "public", "about.md"), "utf8");
    for (const c of claims) {
      expect(link(markup(CyclesIndex()), c), c.id).toBe(true);
      expect(link(markup(About()), c), c.id).toBe(true);
      expect(md).toContain(`- [${c.question}](https://sinusoidalhistory.com${cycleRoutePath(c)})`);
    }
  });

  it("from every cycle page, except a link to itself", async () => {
    for (const page of cycles) {
      const html = markup(await CyclePage({ params: Promise.resolve({ id: cycleSlug(page) }) }));
      for (const c of claims) expect(link(html, c), `${page.id} -> ${c.id}`).toBe(c.id !== page.id);
    }
  });
});
