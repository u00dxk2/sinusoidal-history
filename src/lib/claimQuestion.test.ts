import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import About from "@/app/(app)/about/page";
import CyclesIndex from "@/app/(app)/cycles/page";
import CyclePage from "@/app/(app)/cycles/[id]/page";
import { cycles } from "@/data/cycles";
import { claimAnswer } from "@/lib/claimQuestion";
import { cycleJsonLd, cycleMetaTitle, cycleRoutePath, cycleSlug } from "@/lib/cycleRoutes";

const byId = (id: string) => cycles.find((c) => c.id === id)!;
const dalio = byId("dalio");
const claims = cycles.filter((c) => c.question);

// The answer states no year's position (I-061, David 2026-10-21). Until then it went on
// "… on that wave, 2026 sits at a peak (the curve tops out in 2025 …)".
const NO_POSITION = /\b20[0-9]{2}\b|sits at|peaking|rising|falling|tops out/;

const NOT_EVIDENCE =
  "The wave on this page is this site's drawing. It is not a forecast, and not evidence for or against the cycle.";

// The reviewed words, whole. A change here needs a claims review of the new words first.
const REVIEWED: Record<string, string> = {
  kondratiev:
    "Unsettled: studies disagree, and our US record spans 1.4 of the 3.0 cycles our test needs.",
  turchin:
    "Our data can't say. The US crises he names (1780s, 1860s, 2020s) fall about 80 and 160 years apart, not an even 150.",
  dalio:
    "Our data can't say. Dalio's own chart puts the US peak in the 1950s, and our US record spans 2.0 of the 3.0 cycles our test needs.",
  strauss_howe:
    "Our data can't say. One crisis doesn't prove an 84-year cycle, and our US record spans 2.8 of the 3.0 cycles our test needs.",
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
    expect(a.text).not.toMatch(NO_POSITION);
  });

  // The numbers, recomputed from the frozen file's raw years, not its rounded cycles_covered.
  it.each(claims.map((c) => [c.id, c] as const))("%s: the figures are in this repo's own data", (id, c) => {
    const row = primary.find((r) => r.cycle_id === id)!;
    expect(row.eligible).toBe(false);
    const span = REVIEWED[id].match(/(\d\.\d) of the 3\.0/)?.[1];
    if (span) expect(span).toBe((row.span_years / row.period_years).toFixed(1));
    else expect(id).toBe("turchin");
    if (id === "turchin") {
      expect(c.period_years).toBe(150);
      for (const s of ["(1780s, 1860s, 2020s)", "~80 years (1780s → 1860s)", "~160 years (1860s → 2020s)"])
        expect(c.reference_peak_rationale).toContain(s);
    }
    if (id === "dalio") expect(c.reference_peak_rationale).toContain("reached their peaks in the 1950s");
    if (id === "strauss_howe") expect(c.period_years).toBe(84);
    if (id === "kondratiev") expect(c.caveat).toContain("The periodicity claim is contested.");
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
