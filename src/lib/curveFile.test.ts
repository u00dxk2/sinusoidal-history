import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { cycles } from "@/data/cycles";
import CurveFigure from "@/components/CycleCurveFigure";
import { curveFileForCycle, curveFilePath } from "@/lib/curveFile";
import { seriesForCycle } from "@/lib/cycleRoutes";
import { DEFAULT_YEAR_RANGE } from "@/lib/siteConfig";
import { spectralVerdictForCycle } from "@/lib/spectral";
import { chartLinePoints, judgedRecord } from "@/lib/seriesOverlay";

// I-096: each cycle page's figure as a file a reader can keep.

const YEAR = new Date().getUTCFullYear();
const files = cycles.map((cycle) => ({ cycle, svg: curveFileForCycle(cycle, YEAR) }));
const withFile = files.filter((f): f is { cycle: (typeof cycles)[number]; svg: string } => f.svg !== null);

function polylinePoints(svg: string, mark: string | null): string | undefined {
  for (const m of svg.matchAll(/<polyline\b([^>]*)>/g)) {
    const attrs = m[1];
    const dataMark = /data-mark="([^"]+)"/.exec(attrs)?.[1] ?? null;
    if (dataMark === mark) return /\bpoints="([^"]*)"/.exec(attrs)?.[1];
  }
  return undefined;
}

/** The text a reader sees in the file: every <text> and the <title>. */
function fileText(svg: string): string {
  return [...svg.matchAll(/<(text|title)\b[^>]*>([^<]*)<\/\1>/g)].map((m) => m[2]).join("\n");
}

describe("I-096: the per-cycle curve file", () => {
  it("exists for every cycle with a paired series (9 of 10 on 2026-11-30), and only those", () => {
    const paired = cycles.filter((c) => seriesForCycle(c)).map((c) => c.id);
    expect(withFile.map((f) => f.cycle.id)).toEqual(paired);
    expect(withFile).toHaveLength(9);
  });

  it("draws the same period and the same record as the page's figure", () => {
    for (const { cycle, svg } of withFile) {
      const judged = judgedRecord(cycle);
      const overlay = judged
        ? chartLinePoints(judged, DEFAULT_YEAR_RANGE.start, DEFAULT_YEAR_RANGE.end)
        : [];
      const page = renderToStaticMarkup(
        createElement(CurveFigure, {
          cycle,
          year: YEAR,
          judged,
          overlay,
          verdict: spectralVerdictForCycle(cycle.id) ?? null,
        }),
      );
      const pageCurve = polylinePoints(page, null);
      expect(pageCurve, cycle.id).toBeTruthy();
      expect(polylinePoints(svg, "cycle-curve"), cycle.id).toBe(pageCurve);
      expect(polylinePoints(svg, "paired-series"), cycle.id).toBe(
        polylinePoints(page, "paired-series"),
      );
      // The hatch is drawn where the page draws one.
      expect(svg.includes('fill="url(#file-hatch)" opacity="0.16"'), cycle.id).toBe(
        page.includes('data-mark="missing-years"'),
      );
    }
  });

  it("carries explicit width and height, paints its own background, and is one document", () => {
    for (const { cycle, svg } of withFile) {
      expect(svg, cycle.id).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="1200" height="\d+" viewBox="0 0 1200 \d+"/);
      expect(svg, cycle.id).toMatch(/<rect width="100%" height="100%" fill="#fafaf6"\/>/);
      expect(svg.trimEnd().endsWith("</svg>"), cycle.id).toBe(true);
      expect(svg.match(/<svg xmlns=/g), cycle.id).toHaveLength(1);
      // Every <text> that opens closes (escaping keeps a stray '<' out of the words).
      expect((svg.match(/<text\b/g) ?? []).length, cycle.id).toBe(
        (svg.match(/<\/text>/g) ?? []).length,
      );
    }
  });

  it("names the cycle, its peak ring, its record, its credit and its page", () => {
    for (const { cycle, svg } of withFile) {
      const text = fileText(svg);
      expect(text, cycle.id).toContain(cycle.name.replace(/&/g, "&amp;"));
      expect(text, cycle.id).toContain(`reference peak ${cycle.reference_peak_year}`);
      expect(text, cycle.id).toContain("drawn below on its own scale");
      // Off the page, the curve over the record must not read as a fit (Codex r1).
      expect(text, cycle.id).toContain(`${cycle.period_years}-year sinusoid drawn by this site, not fitted to the record`);
      expect(text, cycle.id).toMatch(/^Data: /m);
      expect(text, cycle.id).toMatch(/^Data license: /m);
      expect(text, cycle.id).toContain(`sinusoidalhistory.com${curveFilePath(cycle).replace(/\/curve\.svg$/, "")}`);
      expect(svg, cycle.id).toContain('data-mark="ref-peak"');
    }
  });

  it("makes no verdict or testability claim and says nothing about the present", () => {
    for (const { cycle, svg } of withFile) {
      const text = fileText(svg);
      expect(text, cycle.id).not.toMatch(
        /verdict|\btest|testab|confirm|hold(s)? up|not yet|\bgate\b|full periods|\bnow\b|today|present/i,
      );
      // The current year appears nowhere the file draws, apart from a data credit's own
      // citation year (Voteview's credit reads "(2026)").
      const drawnText = text
        .split("\n")
        .filter((line) => !line.startsWith("Data: "))
        .join("\n");
      if (cycle.reference_peak_year !== YEAR) {
        expect(drawnText, cycle.id).not.toContain(String(YEAR));
      }
    }
  });

  it("is served beside its page", () => {
    expect(curveFilePath(withFile[0].cycle)).toMatch(/^\/cycles\/[a-z-]+\/curve\.svg$/);
  });
});
