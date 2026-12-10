import type { LinearScale } from "@/lib/hooks";
import { DEFAULT_YEAR_RANGE } from "@/lib/siteConfig";

/** Horizontal inset of the overview rows, so a curve's stroke is not clipped (CycleOverview PAD). */
const PAD = 3;
/** Half the rendered width of a four-digit year label at 11px mono (CycleOverview LABEL_HALF). */
const LABEL_HALF = 16;
/** The edge label's rule and the gap after it (CycleOverview draws a 1px border-left, then 3px padding). */
export const EDGE_RULE_AND_GAP = 4;
/** Right end of a left-aligned edge label: its rule, gap and four digits, from the chart's left edge. */
const EDGE_RIGHT = PAD + EDGE_RULE_AND_GAP + LABEL_HALF * 2;

export interface AxisTick {
  year: number;
  /** The label's anchor: its centre for a round tick, its LEFT end for an edge tick. */
  x: number;
  /** The zoomed window's start, drawn left-aligned at the chart's edge and unlike the round ticks. */
  edge?: boolean;
}

/**
 * The year labels under the at-a-glance rows. I-071 (2026-12-09): the window's start year comes
 * first, so a zoomed axis names the year it starts at (the I-066 walk: "after zooming there is no
 * left-edge year label"). Then the scale's round ticks, each kept only if it clears every label
 * already kept. Spacing is judged on PLACED positions: an edge label clamped inward can land on its
 * neighbour even when the raw ticks are far apart (320px phone, default range: "16001700").
 *
 * I-071 label half (2026-12-10): the 12-09 walker read a centred start label as "simply the leftmost
 * label". When the WINDOW is zoomed (either end inside the full range, so `?range=1600-1950` counts),
 * the start is an EDGE tick: anchored at the year's own x, left-aligned, and drawn with a rule by
 * CycleOverview. The full range keeps the centred 1600 it always had.
 */
export function overviewAxisTicks(
  xScale: LinearScale,
  startYear: number,
  endYear: number,
  chartWidth: number,
): AxisTick[] {
  const place = (x: number) => Math.min(Math.max(x, LABEL_HALF), chartWidth - LABEL_HALF);
  const zoomed = startYear > DEFAULT_YEAR_RANGE.start || endYear < DEFAULT_YEAR_RANGE.end;
  const rounds = xScale.ticks(4).filter((t) => Number.isInteger(t) && t !== startYear);
  const out: AxisTick[] = [];
  if (zoomed) {
    out.push({ year: startYear, x: xScale(startYear) + PAD, edge: true });
  }
  for (const year of zoomed ? rounds : [startYear, ...rounds]) {
    const x = place(xScale(year) + PAD);
    const clears = out.every((k) =>
      k.edge ? x - LABEL_HALF >= EDGE_RIGHT : Math.abs(x - k.x) >= LABEL_HALF * 2,
    );
    if (clears) out.push({ year, x });
  }
  return out;
}
