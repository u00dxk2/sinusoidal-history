import type { Cycle } from "@/data/types";
import { drawnSpan, sampleDrawnPeriod } from "@/lib/cycleMath";
import { DEFAULT_YEAR_RANGE } from "@/lib/siteConfig";
import type { SpectralVerdictRow } from "@/lib/spectral";
import { missingYears, type JudgedRecord } from "@/lib/seriesOverlay";
import type { NormalizedPoint } from "@/lib/seriesMath";

// The curve's band and the record's strip, in viewBox units of a 900-wide
// figure. 164 against the old 150 costs 4px at 320x568, where the tightest
// first screen (Perez) went from 9px to spare to 5 (measured 2026-10-12). The
// strip draws 15px tall at 320 and 19px at 390; the record fills all but its
// 5-unit padding.
const CURVE_BAND = 104;
const STRIP = { top: 116, bottom: 164, pad: 5 } as const;

export const FIGURE_WIDTH = 900;

/**
 * Everything the cycle figure draws, in the figure's own 900-wide units. One function for
 * the page's figure (CycleCurveFigure) and the downloadable file (curveFile), so the file
 * cannot draw a different period or a different record than the page (I-096).
 */
export function curveGeometry({
  cycle,
  year,
  judged,
  overlay,
  verdict,
}: {
  cycle: Cycle;
  year: number;
  judged: JudgedRecord | null;
  overlay: NormalizedPoint[];
  verdict: SpectralVerdictRow | null;
}) {
  const { start, end } = DEFAULT_YEAR_RANGE;
  const width = FIGURE_WIDTH;

  // The judged record gets its own strip under the curve, on its own scale,
  // sharing only the time axis (I-033 shape (a), 2026-10-12). Drawn on the
  // curve's axes, a rescaled record sat on the sinusoid by construction, and a
  // reader who glanced and did not read took its swing for the cycle fitting:
  // a key (10-10) and a hatch (10-12) did not undo that. With nothing to draw
  // the figure keeps its single 150-unit band.
  const drawnSeries = judged && overlay.length > 1 ? judged : undefined;
  const strip = drawnSeries ? STRIP : null;
  const curveHeight = strip ? CURVE_BAND : 150;
  const height = strip ? strip.bottom : curveHeight;
  const padY = strip ? 10 : 14;

  const x = (yr: number) => ((yr - start) / (end - start)) * width;
  const y = (value: number) => curveHeight / 2 - value * (curveHeight / 2 - padY);

  // One period around the stored peak, cut at today (cycleMath `drawnPeriod`;
  // I-061, David 2026-10-21). Until then this drew the wave across the whole
  // window, and Dalio's 2025 repeat read as "peaking now".
  const points = sampleDrawnPeriod(cycle, start, end, year, 1).map(
    (p) => `${x(p.year).toFixed(2)},${y(p.value).toFixed(2)}`
  );
  const drawn = drawnSpan(cycle, start, end, year);

  // The record, in its strip. Straight segments between the CSV's points: no
  // smoothing invents a shape between points.
  const sy = (value: number) =>
    strip
      ? (strip.top + strip.bottom) / 2 - value * ((strip.bottom - strip.top) / 2 - strip.pad)
      : 0;
  const seriesPoints = drawnSeries
    ? overlay.map((p) => `${x(p.year).toFixed(2)},${sy(p.value).toFixed(2)}`)
    : [];

  // Every year before the record, hatched from the window's start (I-033, I-039). Only on a
  // not-testable verdict. Until 2026-10-13 it hatched just the shortfall to the 3-period
  // floor, so on 8 of 9 pages blank pre-record years sat beside a key reading "years missing
  // from the record", and Perez's 7-year hatch was ~4px at 320 (cold walk 2026-10-13). The
  // shortfall in years stays in the verdict box's words. "The record" is the one the verdict
  // counts: Turchin's hatch ends at 1913 although its file starts in 1820, because the five
  // rough points before 1913 are not part of that record (testedSeries.ts, whyTwoLabels).
  const missing =
    drawnSeries && verdict ? missingYears(verdict, overlay[overlay.length - 1].year) : null;
  const hatch =
    missing && missing.to > start
      ? { from: start, to: missing.to, x1: x(start), x2: x(Math.min(end, missing.to)) }
      : null;

  const centuryTicks: number[] = [];
  for (let t = Math.ceil(start / 100) * 100; t <= end; t += 100) centuryTicks.push(t);

  const peakX = x(cycle.reference_peak_year);
  const showPeakMarker =
    cycle.reference_peak_year >= start && cycle.reference_peak_year <= end;

  return {
    start,
    end,
    width,
    height,
    curveHeight,
    padY,
    strip,
    drawnSeries,
    points,
    drawn,
    seriesPoints,
    hatch,
    centuryTicks,
    x,
    y,
    peakX,
    showPeakMarker,
  };
}
