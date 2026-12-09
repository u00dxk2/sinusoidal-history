// I-071 (2026-12-09): after zooming, the overview axis had no year at its left edge ("the starting
// year can only be read from the text", I-066 walk). The window's start year is now the axis's
// first label, and an interior tick that would collide with it drops.
import { scaleLinear } from "d3-scale";
import { describe, expect, it } from "vitest";
import { overviewAxisTicks } from "./overviewAxis";

// CycleOverview's geometry: the label row spans chartWidth = width - 104 (name column), the scale
// spans chartWidth - 2 * 3 (stroke inset), and a label is placed at xScale(year) + 3.
function ticksAt(width: number, start: number, end: number) {
  const chartWidth = width - 104;
  const x = scaleLinear().domain([start, end]).range([0, chartWidth - 6]);
  return overviewAxisTicks(x, start, chartWidth);
}

describe("overviewAxisTicks: the zoomed axis names its start year", () => {
  for (const width of [320, 390, 1024]) {
    it(`a zoomed window labels its start year first at ${width}px`, () => {
      const ticks = ticksAt(width, 1800, 1950);
      expect(ticks[0].year).toBe(1800);
    });

    it(`an odd-year window from a URL labels its own start at ${width}px`, () => {
      expect(ticksAt(width, 1803, 1953)[0].year).toBe(1803);
    });

    it(`no two labels overlap at ${width}px`, () => {
      for (const [s, e] of [[1800, 1950], [1803, 1953], [1600, 2050], [1900, 2050]]) {
        const xs = ticksAt(width, s, e).map((t) => t.x);
        for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1]).toBeGreaterThanOrEqual(32);
      }
    });
  }

  it("the full range still reads 1600 first, once", () => {
    const years = ticksAt(390, 1600, 2050).map((t) => t.year);
    expect(years[0]).toBe(1600);
    expect(years.filter((y) => y === 1600)).toHaveLength(1);
  });
});
