// 2026-12-25: two claims the site's own data contradicts (found by a cold walk).
// 1. The chart card's legend called the drawn sine curve "theory". cycles.json says how this site
//    built each curve; Dalio's joins two of his constructs, "this site's choice, not Dalio's".
// 2. The poster, home dek, colophon, /cycles and cycle pages said each curve sits on a "documented
//    peak". For several cycles the year is this site's own choice.
// Ceiling: the sweep bans known wordings in the files it lists. The same false claim in new words
// still passes; the exact sentences pinned in countWords.test.ts and i080Claims.test.ts are the
// other half.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CycleFacet from "@/components/CycleFacet";
import annotations from "@/data/annotations.json";
import { cycles } from "@/data/cycles";
import { dataSeries } from "@/data/series";
import { posterStandfirst } from "@/lib/countWords";
import { WAVE_LEGEND } from "@/lib/overviewReading";

const root = process.cwd();
const flat = (s: string) =>
  s.replace(/\{" "\}/g, " ").replace(/&apos;/g, "'").replace(/\s+/g, " ");

const DOCUMENTED_PEAK = /\bdocumented (?:reference )?(?:peak|period)\b/i;

function sources(dir: string): string[] {
  return readdirSync(join(root, dir)).flatMap((n) => {
    const p = `${dir}/${n}`;
    if (statSync(join(root, p)).isDirectory()) return sources(p);
    return /\.(tsx?|json)$/.test(n) && !/\.test\.tsx?$/.test(n) ? [p] : [];
  });
}

const surfaces = [
  ...sources("src"),
  ...readdirSync(join(root, "public")).filter((n) => /\.(md|txt)$/.test(n)).map((n) => `public/${n}`),
  "README.md",
  "CITATION.cff",
];

const facet = (id: string, mode: "normal" | "expanded", readOnly = false) => {
  const cycle = cycles.find((c) => c.id === id)!;
  return renderToStaticMarkup(
    createElement(CycleFacet, {
      cycle,
      series: dataSeries.find((s) => s.associated_cycle_id === id),
      mode,
      startYear: 1600,
      endYear: 2050,
      currentYear: 2026,
      override: {},
      onChangeOverride: () => {},
      onResetOverride: () => {},
      onFocus: () => {},
      onBlur: () => {},
      readOnly,
    }),
  );
};

describe("the peak years are not all documented", () => {
  it("the data itself says this site chose some of them", () => {
    const why = (id: string) => cycles.find((c) => c.id === id)!.reference_peak_rationale;
    expect(why("khaldun")).toContain("Project's editorial choice");
    expect(why("schlesinger_jr")).toContain("this project's construction, not a peak date Schlesinger states");
    expect(why("huntington")).toContain("didn't designate a single peak year");
    expect(why("turchin")).toContain("This site's choice of year within the 2020s");
  });

  it("the poster says so in its own sentence", () => {
    expect(posterStandfirst(cycles.length)).toContain("some of those years chosen by this site");
  });

  it("no page, component, data file or served text calls the peak documented", () => {
    expect(surfaces.length).toBeGreaterThan(60);
    for (const must of ["src/lib/countWords.ts", "src/app/(app)/cycles/[id]/page.tsx", "public/colophon.md", "public/llms.txt"]) {
      expect(surfaces).toContain(must);
    }
    const hits = surfaces.filter((p) => DOCUMENTED_PEAK.test(flat(readFileSync(join(root, p), "utf8"))));
    expect(hits).toEqual([]);
  });

  it("the ban catches the sentences it replaced, across a line break", () => {
    for (const s of [
      "calibrated to a single documented peak.",
      "around one documented peak, cut at today",
      "one\n          explicitly documented peak.",
      "a single documented\n          reference peak.",
      "built from one documented period",
    ]) {
      expect(DOCUMENTED_PEAK.test(flat(s)), s).toBe(true);
    }
  });
});

describe("the chart's year marks do not hand this site's choices to a theorist", () => {
  const said = (id: string) => annotations.find((a) => a.id === id)!.description;

  it("credits 1789 and 1968 to this site, and Dalio's peak to the 1950s", () => {
    expect(said("french_revolution")).toContain("This site anchors its Khaldun curve here");
    expect(said("1968")).toContain("This site anchors its Huntington curve here");
    expect(said("wwii_end")).toContain("Dalio puts the peak of US power in the 1950s");
    for (const a of annotations) {
      expect(a.description, a.id).not.toMatch(/anchors his cycle|canonical US-empire peak|Huntington's creedal-passion peak/);
    }
  });

  it("the Kondratiev caveat does not call the drawn wave a theory", () => {
    expect(cycles.find((c) => c.id === "kondratiev")!.caveat).not.toMatch(/wave is shown here as a theory/);
  });
});

describe("the chart card does not call the drawn wave the theory", () => {
  it("the data says Dalio's wave is this site's", () => {
    expect(cycles.find((c) => c.id === "dalio")!.reference_peak_rationale).toContain(
      "Joining them into one sine wave is this site's choice, not Dalio's",
    );
    expect(WAVE_LEGEND).toBe("wave drawn by this site");
  });

  const paired = cycles.filter((c) => dataSeries.some((s) => s.associated_cycle_id === c.id));

  it("every paired card's legend says who drew the wave, open, closed and embedded", () => {
    expect(paired.length).toBe(9);
    for (const c of paired) {
      for (const html of [facet(c.id, "normal"), facet(c.id, "expanded"), facet(c.id, "normal", true)]) {
        expect(html.split(`<span>${WAVE_LEGEND}</span>`).length - 1, c.id).toBe(1);
        expect(html, c.id).not.toMatch(/>\s*theory\s*</i);
      }
    }
  });
});
