import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { cycles } from "@/data/cycles";
import CurveFigure from "@/components/CycleCurveFigure";
import {
  CARD_CURVE_HEIGHT_ALONE,
  CARD_CURVE_HEIGHT_PAIRED,
  CARD_CURVE_WIDTH,
  cardCurve,
  cardRecordStats,
} from "@/lib/cardCurve";
import { judgedCut } from "@/lib/testedSeries";
import { FIGURE_WIDTH } from "@/lib/curveGeometry";
import { seriesForCycle } from "@/lib/cycleRoutes";
import { DEFAULT_YEAR_RANGE } from "@/lib/siteConfig";
import { spectralVerdictForCycle } from "@/lib/spectral";
import { chartLinePoints, judgedRecord } from "@/lib/seriesOverlay";

// I-098: the share card draws the record under the curve, from the page figure's geometry.

const YEAR = new Date().getUTCFullYear();

function pageFigure(cycle: (typeof cycles)[number]): string {
  const judged = judgedRecord(cycle);
  const overlay = judged
    ? chartLinePoints(judged, DEFAULT_YEAR_RANGE.start, DEFAULT_YEAR_RANGE.end)
    : [];
  return renderToStaticMarkup(
    createElement(CurveFigure, {
      cycle,
      year: YEAR,
      judged,
      overlay,
      verdict: spectralVerdictForCycle(cycle.id) ?? null,
    }),
  );
}

function polylines(svg: string): { mark: string | null; points: string }[] {
  return [...svg.matchAll(/<polyline\b([^>]*)>/g)].map((m) => ({
    mark: /data-mark="([^"]+)"/.exec(m[1])?.[1] ?? null,
    points: /\bpoints="([^"]*)"/.exec(m[1])?.[1] ?? "",
  }));
}

/** The page figure's points, scaled into the card's box the way the card should draw them. */
function scaled(points: string, sx: number, sy: number): string {
  return points
    .split(" ")
    .map((p) => {
      const [x, y] = p.split(",").map(Number);
      return `${(x * sx).toFixed(1)},${(y * sy).toFixed(1)}`;
    })
    .join(" ");
}

describe("I-098: the per-cycle share card's curve", () => {
  it("draws a record strip on every paired cycle (9 of 10 on 2026-12-01), and only those", () => {
    const withStrip = cycles.filter((c) => cardCurve(c, YEAR, "#000").keys !== null).map((c) => c.id);
    expect(withStrip).toEqual(cycles.filter((c) => seriesForCycle(c)).map((c) => c.id));
    expect(withStrip).toHaveLength(9);
  });

  it("draws the page figure's curve and record, scaled into the card's box", () => {
    for (const cycle of cycles) {
      const card = cardCurve(cycle, YEAR, "#000");
      const svg = decodeURIComponent(card.uri.replace(/^data:image\/svg\+xml;utf8,/, ""));
      const page = pageFigure(cycle);
      const pageHeight = Number(/viewBox="0 0 \d+ (\d+)"/.exec(page)?.[1]);
      const sx = CARD_CURVE_WIDTH / FIGURE_WIDTH;
      const sy = card.height / pageHeight;
      const pageLines = polylines(page);
      const pageCurve = pageLines.find((l) => l.mark === null)!.points;
      const pageRecord = pageLines.find((l) => l.mark === "paired-series")?.points;
      const cardLines = polylines(svg).map((l) => l.points);

      expect(card.height, cycle.id).toBe(pageRecord ? CARD_CURVE_HEIGHT_PAIRED : CARD_CURVE_HEIGHT_ALONE);
      expect(cardLines, cycle.id).toContain(scaled(pageCurve, sx, sy));
      if (pageRecord) {
        expect(cardLines, cycle.id).toContain(scaled(pageRecord, sx, sy));
        expect(cardLines, cycle.id).toHaveLength(2);
      } else {
        expect(cardLines, cycle.id).toHaveLength(1);
      }
      // No hatch on the card: it has no room for the key that explains one.
      expect(svg, cycle.id).not.toMatch(/pattern|url\(#/);
    }
  });

  it("says the curve is not fitted, and names the record it draws", () => {
    for (const cycle of cycles) {
      const { keys } = cardCurve(cycle, YEAR, "#000");
      if (!keys) continue;
      expect(keys.curveKey, cycle.id).toBe(
        `${cycle.period_years}-year sinusoid drawn by this site, not fitted to the record`,
      );
      // The strip is the judged record (a cut on Kondratiev and Turchin), and the key names it.
      expect(keys.recordKey, cycle.id).toBe(`${judgedRecord(cycle)!.keyName}, drawn below on its own scale`);
    }
  });

  it("names the drawn cut in the stats where the verdict counts one, as the page does (Codex r1)", () => {
    const withCut: string[] = [];
    for (const cycle of cycles) {
      const stats = cardRecordStats(cycle);
      const series = seriesForCycle(cycle);
      expect(stats[0], cycle.id).toEqual([
        "Paired data",
        series ? (series.legend_short ?? series.name) : "None this round",
      ]);
      const cut = judgedCut(series?.id, spectralVerdictForCycle(cycle.id)?.series_id);
      if (cut) {
        withCut.push(cycle.id);
        expect(stats[1], cycle.id).toEqual(["Judged on", cut.judgedOn]);
        // The strip's key names that same cut.
        expect(cardCurve(cycle, YEAR, "#000").keys?.recordKey, cycle.id).toBe(
          `${cut.name}, drawn below on its own scale`,
        );
      } else {
        expect(stats, cycle.id).toHaveLength(1);
      }
    }
    expect(withCut).toEqual(["kondratiev", "turchin"]);
  });

  it("makes no verdict or testability claim and says nothing about the present", () => {
    for (const cycle of cycles) {
      const { keys } = cardCurve(cycle, YEAR, "#000");
      if (!keys) continue;
      const text = `${keys.curveKey}\n${keys.recordKey}`;
      expect(text, cycle.id).not.toMatch(
        /verdict|\btest|testab|confirm|hold(s)? up|not yet|\bgate\b|full periods|\bnow\b|today|present/i,
      );
      expect(text, cycle.id).not.toContain(String(YEAR));
    }
  });
});
