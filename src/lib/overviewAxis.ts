import type { LinearScale } from "@/lib/hooks";

/** Horizontal inset of the overview rows, so a curve's stroke is not clipped (CycleOverview PAD). */
const PAD = 3;
/** Half the rendered width of a four-digit year label at 11px mono (CycleOverview LABEL_HALF). */
const LABEL_HALF = 16;

export interface AxisTick {
  year: number;
  x: number;
}

/**
 * The year labels under the at-a-glance rows. I-071 (2026-12-09): the window's start year comes
 * first, so a zoomed axis names the year it starts at (the I-066 walk: "after zooming there is no
 * left-edge year label"). Then the scale's round ticks, each kept only if it clears every label
 * already kept. Spacing is judged on PLACED positions: an edge label clamped inward can land on its
 * neighbour even when the raw ticks are far apart (320px phone, default range: "16001700").
 */
export function overviewAxisTicks(
  xScale: LinearScale,
  startYear: number,
  chartWidth: number,
): AxisTick[] {
  const place = (x: number) => Math.min(Math.max(x, LABEL_HALF), chartWidth - LABEL_HALF);
  const candidates = [
    startYear,
    ...xScale.ticks(4).filter((t) => Number.isInteger(t) && t !== startYear),
  ];
  const out: AxisTick[] = [];
  for (const year of candidates) {
    const x = place(xScale(year) + PAD);
    if (out.every((k) => Math.abs(x - k.x) >= LABEL_HALF * 2)) out.push({ year, x });
  }
  return out;
}
