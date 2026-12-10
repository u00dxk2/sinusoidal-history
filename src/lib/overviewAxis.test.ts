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
  return overviewAxisTicks(x, start, end, chartWidth);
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

// I-071 label half (2026-12-10): the 12-09 walker read the zoomed start label as "simply the
// leftmost label" — it was centred 13px right of its year and drawn like every round tick. A
// zoomed window's start is now an EDGE tick: left-aligned at the chart's left edge (x = PAD,
// the year's own position), marked distinct from the round ticks by the renderer.
describe("overviewAxisTicks: a zoomed window's start is an edge tick", () => {
  // The edge label occupies [PAD, PAD + 32 + 4]: a four-digit label (2 * LABEL_HALF) after a
  // 1px rule and its 3px gap. A round tick's centred box must clear it.
  const EDGE_RIGHT = 3 + 32 + 4;

  // Codex r3 #1: the home page pads the figure 16px each side, so a 320px phone's axis is 184px,
  // not 216 (ticksAt's `width - 104`). 352 and 422 here are the 320 and 390 phones' real widths.
  for (const width of [320, 352, 390, 422, 1024]) {
    // 1600–1950: a link window that starts at the full range's own start is still zoomed (manager
    // review 7d507913): "zoomed" is decided by the window, not by the start year.
    for (const [s, e] of [[1800, 1950], [1815, 1965], [1803, 1953], [1900, 2050], [1600, 1950], [1840, 1990]]) {
      it(`${s}–${e} at ${width}px: the start is an edge tick at the year's own x`, () => {
        const [first, ...rest] = ticksAt(width, s, e);
        expect(first).toMatchObject({ year: s, edge: true, x: 3 });
        expect(rest.every((t) => !t.edge)).toBe(true);
      });

      it(`${s}–${e} at ${width}px: every round tick clears the edge label`, () => {
        const [, ...rest] = ticksAt(width, s, e);
        // Codex r3 #1: not vacuous — the axis keeps at least one round tick after the edge.
        expect(rest.length).toBeGreaterThan(0);
        for (const t of rest) expect(t.x - 16).toBeGreaterThanOrEqual(EDGE_RIGHT);
      });
    }
  }

  it("the full range has no edge tick: 1600 is the range's own start", () => {
    for (const width of [320, 390, 1024]) {
      expect(ticksAt(width, 1600, 2050).some((t) => t.edge)).toBe(false);
    }
  });
});
