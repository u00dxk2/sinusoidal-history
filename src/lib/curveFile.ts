import type { Cycle, DataSeries } from "@/data/types";
import { curveGeometry } from "@/lib/curveGeometry";
import { cycleRoutePath, seriesForCycle } from "@/lib/cycleRoutes";
import { DEFAULT_YEAR_RANGE, SITE_DOMAIN, SITE_NAME } from "@/lib/siteConfig";
import { spectralVerdictForCycle } from "@/lib/spectral";
import { chartLinePoints, judgedRecord, type JudgedRecord } from "@/lib/seriesOverlay";
import type { NormalizedPoint } from "@/lib/seriesMath";
import { seriesCredit } from "@/lib/seriesCredit";
import type { SpectralVerdictRow } from "@/lib/spectral";

/**
 * The cycle figure as a file a reader can keep (I-096): the page's own drawing, the same
 * curveGeometry, with everything the page draws in HTML around it (title, peak ring, years,
 * key, credit, address) drawn inside the SVG, so the file reads with no page around it.
 *
 * It says what it draws and nothing more: no verdict, no "test", no present position (I-061,
 * and the rule that short outward text carries no testability claim). Fonts are a system
 * stack because an SVG opened on its own, or drawn into a canvas for the PNG, loads no web
 * font.
 */

export const CURVE_FILE_WIDTH = 1200;

const PAPER = "#fafaf6";
const INK = "#1a1a1a";
const INK_SOFT = "#4a4a48";
const RULE = "#2a2a2a";
const FONT = "Helvetica, Arial, sans-serif";

const MARGIN = 48;
const PLOT_TOP = 128;

function esc(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** The words the file carries, apart from the axis years. Exported for the copy tests. */
export function curveFileWords(
  cycle: Cycle,
  series: DataSeries | undefined,
  judged: JudgedRecord | undefined,
  hatched: boolean,
) {
  return {
    title: cycle.name,
    // The page's own caption under its figure (CycleCurveFigure figcaption).
    subtitle: `Reference peak ${cycle.reference_peak_year} · period ${cycle.period_years} years`,
    // Off the page, the record strip under a curve can read as the curve fitted to it
    // (Codex r1 on ae42eee: Modelski's 1945 peak sits on the record's maximum). The curve
    // is drawn from the stored period and peak alone (sampleDrawnPeriod), never from the data.
    curveKey: `${cycle.period_years}-year sinusoid drawn by this site, not fitted to the record`,
    peakKey: `reference peak ${cycle.reference_peak_year}`,
    recordKey: judged ? `${judged.keyName}, drawn below on its own scale` : null,
    // Not the page's "years missing from the record": off the page "the record" reads as the
    // whole paired file, and Turchin's has five points before its 1913 cut (Codex r1).
    hatchKey: hatched ? "years before the record drawn here begins" : null,
    credit: series ? `Data: ${seriesCredit(series)}` : null,
    license: series ? `Data license: ${series.license}` : null,
    address: `${SITE_NAME} · ${SITE_DOMAIN}${cycleRoutePath(cycle)}`,
  };
}

/** The download's path beside its page: /cycles/<slug>/curve.svg. */
export function curveFilePath(cycle: Cycle): string {
  return `${cycleRoutePath(cycle)}/curve.svg`;
}

/**
 * The file for one cycle, read the way the page reads its figure's inputs. Null when the
 * page's figure draws no record (no paired series, no verdict, or a cut this site cannot
 * name): the file exists to show the curve against its record, so without one there is none.
 */
export function curveFileForCycle(cycle: Cycle, year: number): string | null {
  const judged = judgedRecord(cycle);
  const overlay = judged
    ? chartLinePoints(judged, DEFAULT_YEAR_RANGE.start, DEFAULT_YEAR_RANGE.end)
    : [];
  if (!judged || overlay.length < 2) return null;
  return curveFileSvg({
    cycle,
    year,
    series: seriesForCycle(cycle),
    judged,
    overlay,
    verdict: spectralVerdictForCycle(cycle.id) ?? null,
  });
}

export function curveFileSvg({
  cycle,
  year,
  series,
  judged,
  overlay,
  verdict,
}: {
  cycle: Cycle;
  year: number;
  series: DataSeries | undefined;
  judged: JudgedRecord | null;
  overlay: NormalizedPoint[];
  verdict: SpectralVerdictRow | null;
}): string {
  const g = curveGeometry({ cycle, year, judged, overlay, verdict });
  const scale = (CURVE_FILE_WIDTH - 2 * MARGIN) / g.width;
  const plotHeight = g.height * scale;
  const px = (fx: number) => MARGIN + fx * scale;
  const py = (fy: number) => PLOT_TOP + fy * scale;
  const words = curveFileWords(cycle, series, g.drawnSeries, Boolean(g.hatch));

  const out: string[] = [];
  const axisY = PLOT_TOP + plotHeight + 24;

  // Axis years: every century tick, and the window's end.
  const axisYears = [...g.centuryTicks];
  if (!axisYears.includes(g.end)) axisYears.push(g.end);
  const axis = axisYears
    .map((yr) => {
      const anchor = yr === g.start ? "start" : yr === g.end ? "end" : "middle";
      return `<text x="${px(g.x(yr)).toFixed(1)}" y="${axisY}" text-anchor="${anchor}" font-size="14" fill="${INK_SOFT}">${yr}</text>`;
    })
    .join("");

  // The key, one row each.
  const keyRows: string[] = [];
  let ky = axisY + 40;
  const swatchX = MARGIN;
  const textX = MARGIN + 34;
  const row = (swatch: string, text: string) => {
    keyRows.push(
      `${swatch}<text x="${textX}" y="${ky + 5}" font-size="15" fill="${INK}">${esc(text)}</text>`
    );
    ky += 26;
  };
  row(
    `<line x1="${swatchX}" y1="${ky}" x2="${swatchX + 24}" y2="${ky}" stroke="${cycle.color}" stroke-width="3"/>`,
    words.curveKey
  );
  if (g.showPeakMarker) {
    row(
      `<circle cx="${swatchX + 12}" cy="${ky}" r="5.5" fill="${PAPER}" stroke="${cycle.color}" stroke-width="2.5"/>`,
      words.peakKey
    );
  }
  if (g.drawnSeries && words.recordKey) {
    row(
      `<line x1="${swatchX}" y1="${ky}" x2="${swatchX + 24}" y2="${ky}" stroke="${g.drawnSeries.color}" stroke-width="2.5" stroke-opacity="0.65"/>`,
      words.recordKey
    );
  }
  if (g.hatch && words.hatchKey) {
    // Its own stripes, as the page's key draws them (CycleCurveFigure): the figure's pattern
    // laid into a 16px swatch put its stripes on the corners and the swatch read as empty.
    row(
      `<svg x="${swatchX + 4}" y="${ky - 8}" width="16" height="16" viewBox="0 0 12 12"><path d="M-2 4 L4 -2 M-2 10 L10 -2 M2 14 L14 2 M8 14 L14 8" stroke="${INK}" stroke-width="1.5" opacity="0.45"/></svg>`,
      words.hatchKey
    );
  }

  // Credit and address, under a rule.
  const ruleY = ky + 6;
  const footer: string[] = [
    `<line x1="${MARGIN}" y1="${ruleY}" x2="${CURVE_FILE_WIDTH - MARGIN}" y2="${ruleY}" stroke="${RULE}" stroke-opacity="0.3"/>`,
  ];
  let fy = ruleY + 26;
  for (const line of [words.credit, words.license]) {
    if (!line) continue;
    footer.push(
      `<text x="${MARGIN}" y="${fy}" font-size="13" fill="${INK_SOFT}">${esc(line)}</text>`
    );
    fy += 20;
  }
  footer.push(
    `<text x="${MARGIN}" y="${fy + 4}" font-size="14" font-weight="600" fill="${INK}">${esc(words.address)}</text>`
  );
  const height = Math.ceil(fy + 4 + 32);

  // The plot, drawn in the figure's own units through one transform.
  const plot: string[] = [];
  if (g.hatch && g.strip) {
    plot.push(
      `<rect x="${g.hatch.x1}" y="${g.strip.top}" width="${g.hatch.x2 - g.hatch.x1}" height="${g.strip.bottom - g.strip.top}" fill="url(#file-hatch)" opacity="0.16"/>`
    );
  }
  plot.push(
    `<line x1="0" y1="${g.curveHeight / 2}" x2="${g.width}" y2="${g.curveHeight / 2}" stroke="${RULE}" stroke-opacity="0.2" vector-effect="non-scaling-stroke"/>`
  );
  if (g.strip) {
    plot.push(
      `<rect x="0" y="${g.strip.top}" width="${g.width}" height="${g.strip.bottom - g.strip.top}" fill="none" stroke="${RULE}" stroke-opacity="0.35" vector-effect="non-scaling-stroke"/>`
    );
  }
  for (const tick of g.centuryTicks) {
    plot.push(
      `<line x1="${g.x(tick)}" y1="${g.padY / 2}" x2="${g.x(tick)}" y2="${g.height - g.padY / 2}" stroke="${RULE}" stroke-opacity="0.12" vector-effect="non-scaling-stroke"/>`
    );
  }
  if (g.showPeakMarker) {
    plot.push(
      `<line x1="${g.peakX}" y1="${g.padY / 2}" x2="${g.peakX}" y2="${g.curveHeight - g.padY / 2}" stroke="${cycle.color}" stroke-opacity="0.7" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>`
    );
  }
  if (g.drawnSeries) {
    plot.push(
      `<polyline data-mark="paired-series" points="${g.seriesPoints.join(" ")}" fill="none" stroke="${g.drawnSeries.color}" stroke-width="2" stroke-opacity="0.65" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`
    );
  }
  plot.push(
    `<polyline data-mark="cycle-curve" points="${g.points.join(" ")}" fill="none" stroke="${cycle.color}" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`
  );

  // The peak ring, outside the scaled group so it keeps its size.
  const ring = g.showPeakMarker
    ? `<circle data-mark="ref-peak" cx="${px(g.peakX).toFixed(1)}" cy="${py(g.y(1)).toFixed(1)}" r="6" fill="${PAPER}" stroke="${cycle.color}" stroke-width="2.5"/>`
    : "";

  out.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${CURVE_FILE_WIDTH}" height="${height}" viewBox="0 0 ${CURVE_FILE_WIDTH} ${height}" font-family="${FONT}">`,
    `<title>${esc(words.title)}</title>`,
    `<defs><pattern id="file-hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="12" stroke="${INK}" stroke-width="4"/></pattern></defs>`,
    `<rect width="100%" height="100%" fill="${PAPER}"/>`,
    `<text x="${MARGIN}" y="66" font-size="30" font-weight="600" fill="${INK}">${esc(words.title)}</text>`,
    `<text x="${MARGIN}" y="98" font-size="17" fill="${INK_SOFT}">${esc(words.subtitle)}</text>`,
    `<g transform="translate(${MARGIN} ${PLOT_TOP}) scale(${scale.toFixed(6)})">${plot.join("")}</g>`,
    ring,
    axis,
    ...keyRows,
    ...footer,
    `</svg>`
  );
  return out.join("\n");
}
