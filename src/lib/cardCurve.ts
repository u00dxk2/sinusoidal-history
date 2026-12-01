import type { Cycle } from "@/data/types";
import { curveGeometry } from "@/lib/curveGeometry";
import { curveFileWords } from "@/lib/curveFile";
import { seriesForCycle } from "@/lib/cycleRoutes";
import { DEFAULT_YEAR_RANGE } from "@/lib/siteConfig";
import { spectralVerdictForCycle } from "@/lib/spectral";
import { chartLinePoints, judgedRecord } from "@/lib/seriesOverlay";
import { judgedCut } from "@/lib/testedSeries";

/**
 * The card's record stats, the same pair the page's stats line carries (cycles/[id]/page.tsx,
 * "Paired data" and "Judged on"). Where the verdict counts a different cut of the paired series
 * (Kondratiev, Turchin), the strip draws that cut, so the card names it beside "Paired data";
 * without it the big "TFP growth · 5-yr" read as the name of an annual line (Codex r1 on I-098).
 */
export function cardRecordStats(cycle: Cycle): [string, string][] {
  const series = seriesForCycle(cycle);
  const stats: [string, string][] = [
    ["Paired data", series ? (series.legend_short ?? series.name) : "None this round"],
  ];
  const cut = judgedCut(series?.id, spectralVerdictForCycle(cycle.id)?.series_id);
  if (cut) stats.push(["Judged on", cut.judgedOn]);
  return stats;
}

/**
 * The share card's curve (/og?cycle=<slug>, I-098): the page figure's own geometry
 * (curveGeometry, shared with the page and the curve file), so the friend a page is sent to
 * sees the curve over the record it is judged on, not a wave alone.
 *
 * The figure is 900 units wide; the card's box is wider and flatter, so x and y are scaled
 * apart and the points are written in card pixels (no transform, so every stroke keeps its
 * width). No hatch: the card has no room for the key that explains it, and a hatch without
 * its key says nothing (manager review, 2026-12-01).
 *
 * Off the page a record drawn under a curve can read as the curve fitted to it (Codex r1 on
 * the curve file), so a paired card carries the file's two reviewed key lines: the curve is
 * drawn by this site and not fitted, and the record is drawn on its own scale.
 */

export const CARD_CURVE_WIDTH = 1088;
/** The box's height with no record: the card's curve as it was before I-098. */
export const CARD_CURVE_HEIGHT_ALONE = 148;
/** With a record the image gives up the key row's height, so the card keeps its layout. */
export const CARD_CURVE_HEIGHT_PAIRED = 124;

export type CardCurve = {
  uri: string;
  width: number;
  height: number;
  /** The card-pixel polylines, exported for the tests. */
  curvePoints: string[];
  recordPoints: string[];
  /** Null when no record is drawn. */
  keys: { curveKey: string; recordKey: string; curveColor: string; recordColor: string } | null;
};

function remap(points: string[], sx: number, sy: number): string[] {
  return points.map((p) => {
    const [x, y] = p.split(",").map(Number);
    return `${(x * sx).toFixed(1)},${(y * sy).toFixed(1)}`;
  });
}

export function cardCurve(cycle: Cycle, year: number, rule: string): CardCurve {
  const judged = judgedRecord(cycle);
  const overlay = judged
    ? chartLinePoints(judged, DEFAULT_YEAR_RANGE.start, DEFAULT_YEAR_RANGE.end)
    : [];
  const verdict = spectralVerdictForCycle(cycle.id) ?? null;
  const g = curveGeometry({ cycle, year, judged, overlay, verdict });

  const w = CARD_CURVE_WIDTH;
  const h = g.strip ? CARD_CURVE_HEIGHT_PAIRED : CARD_CURVE_HEIGHT_ALONE;
  const sx = w / g.width;
  const sy = h / g.height;

  const curvePoints = remap(g.points, sx, sy);
  const recordPoints = g.drawnSeries ? remap(g.seriesPoints, sx, sy) : [];

  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`,
    `<line x1="0" y1="${((g.curveHeight / 2) * sy).toFixed(1)}" x2="${w}" y2="${((g.curveHeight / 2) * sy).toFixed(1)}" stroke="${rule}" stroke-width="1" opacity="0.2"/>`,
  ];
  if (g.strip) {
    const top = g.strip.top * sy;
    parts.push(
      `<rect x="0.5" y="${top.toFixed(1)}" width="${w - 1}" height="${((g.strip.bottom - g.strip.top) * sy - 0.5).toFixed(1)}" fill="none" stroke="${rule}" stroke-width="1" opacity="0.35"/>`
    );
  }
  if (g.showPeakMarker) {
    const px = (g.peakX * sx).toFixed(1);
    parts.push(
      `<line x1="${px}" y1="0" x2="${px}" y2="${(g.curveHeight * sy).toFixed(1)}" stroke="${cycle.color}" stroke-width="1" stroke-dasharray="4 4" opacity="0.6"/>`,
      `<circle cx="${px}" cy="${(g.y(1) * sy).toFixed(1)}" r="4" fill="${cycle.color}"/>`
    );
  }
  if (g.drawnSeries) {
    parts.push(
      `<polyline points="${recordPoints.join(" ")}" fill="none" stroke="${g.drawnSeries.color}" stroke-width="2" stroke-opacity="0.75" stroke-linejoin="round"/>`
    );
  }
  parts.push(
    `<polyline points="${curvePoints.join(" ")}" fill="none" stroke="${cycle.color}" stroke-width="2.5" stroke-linejoin="round"/>`,
    `</svg>`
  );

  let keys: CardCurve["keys"] = null;
  if (g.drawnSeries) {
    const words = curveFileWords(cycle, seriesForCycle(cycle), g.drawnSeries, false);
    if (words.recordKey) {
      keys = {
        curveKey: words.curveKey,
        recordKey: words.recordKey,
        curveColor: cycle.color,
        recordColor: g.drawnSeries.color,
      };
    }
  }

  return {
    uri: `data:image/svg+xml;utf8,${encodeURIComponent(parts.join(""))}`,
    width: w,
    height: h,
    curvePoints,
    recordPoints,
    keys,
  };
}
