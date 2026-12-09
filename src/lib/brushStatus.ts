import { RANGE_PRESET_OPTIONS } from "@/lib/siteConfig";
import { widenToMinSpan } from "@/lib/urlState";

/**
 * What a gesture on the zoom strip did to the chart's window (I-064, 2026-10-24). Cold walkers
 * on 10-21 and 10-22 could not tell: a drag inside the selection moved it with no word, and every
 * short drag near the present landed on the Modern window ("a slow Modern button"). The strip now
 * names the outcome and the window the chart shows, never the years the reader dragged (I-062).
 */
type BrushOutcome = "chosen" | "widened" | "moved" | "reset";

export interface BrushResult {
  outcome: BrushOutcome;
  start: number;
  end: number;
}

export interface BrushEnd {
  /** The d3-brush start event's mode: "drag" is a pan of the selection, "handle" a resize. */
  mode: string | undefined;
  /** The selection's edges in years as drawn, UNROUNDED (the click test reads the raw span; Codex
      i071 r1 finding 3: rounding first made a 4.8-year drag a window), or null when cleared. */
  lo: number | null;
  hi: number | null;
  visibleStart: number;
  visibleEnd: number;
  fullStart: number;
  fullEnd: number;
}

/** A selection narrower than this is read as a click, and shows every year. */
const CLICK_SPAN = 5;

/**
 * Drag ends land on multiples of this many years (I-071, 2026-12-09). The strip spans 450 years,
 * so at phone width one pixel is more than a year: a walker who aimed at 1800–1950 got 1801–1951.
 * The readout and status line still name the exact window the chart shows.
 */
const SNAP_YEARS = 5;

function snapYear(year: number): number {
  return Math.round(year / SNAP_YEARS) * SNAP_YEARS;
}

function clamp(value: number, lo: number, hi: number): number {
  return Math.min(Math.max(value, lo), hi);
}

export function resolveBrushEnd(e: BrushEnd): BrushResult {
  const reset: BrushResult = { outcome: "reset", start: e.fullStart, end: e.fullEnd };
  if (e.lo === null || e.hi === null) return reset;
  const lo = Math.min(e.lo, e.hi);
  const hi = Math.max(e.lo, e.hi);
  // A pan keeps the span it started with. Each edge is rounded on its own, so the span read back
  // can be off by a year, and a 150-year box would otherwise re-widen (manager review 704be81e).
  // I-071: a pan that moved snaps its start; a still press keeps the window as it was, so an
  // odd-year window from a URL (1803–1953) does not jump when it is only touched.
  if (e.mode === "drag") {
    const span = e.visibleEnd - e.visibleStart;
    // At a rail the rail wins: a URL window whose span is not a multiple of 5 (1803–1954) panned
    // to the right edge lands at 1899–2050, flush with the strip, not one round start short of it
    // (Codex i071 r1 finding 2, DELIBERATE).
    const atYear = Math.round(lo);
    const aimed = atYear === e.visibleStart ? atYear : snapYear(lo);
    const start = clamp(aimed, e.fullStart, e.fullEnd - span);
    return { outcome: "moved", start, end: start + span };
  }
  // The click test reads the RAW years, before any snap (manager review 30223c7c): a 3-year drag
  // across a 5 boundary is still a click, and a snap never turns a click into a window.
  // The tolerance absorbs float error in the pixel-to-year inverse: a 5-year drag can read back as
  // 4.9999999999998 (Codex i071 r2, ?range=1600-1785 at 320px).
  if (hi - lo < CLICK_SPAN - 1e-6) return reset;
  const sLo = clamp(snapYear(lo), e.fullStart, e.fullEnd);
  const sHi = clamp(snapYear(hi), e.fullStart, e.fullEnd);
  if (sLo === e.fullStart && sHi === e.fullEnd) return reset;
  const wide = widenToMinSpan(sLo, sHi, e.fullStart, e.fullEnd);
  const widened = wide.start !== sLo || wide.end !== sHi;
  if (!widened) return { outcome: "chosen", start: sLo, end: sHi };
  // widenToMinSpan centres with Math.round (1900–1955 → 1853–2003); the widened window snaps too,
  // keeping its span. URL windows still go through widenToMinSpan unsnapped (parseRange).
  const span = wide.end - wide.start;
  const start = clamp(snapYear(wide.start), e.fullStart, e.fullEnd - span);
  return { outcome: "widened", start, end: start + span };
}

/**
 * Which sentence the strip shows after a gesture. The status follows OUTCOMES, never pointer
 * events (I-062 r2): only a gesture that changed the window, or widened a drag, says anything.
 * Any other gesture leaves the line exactly as it was, including empty (Codex r1: a still press
 * on a handle erased the widening sentence; r2: a still press inside the box said "Moved").
 * The one exception: a widened drag always says so, even onto the window already shown (a short
 * drag at Modern, the 10-22 walk's "drags … did nothing").
 */
export function nextStatus(
  prev: BrushResult | null,
  r: BrushResult,
  visibleStart: number,
  visibleEnd: number,
): BrushResult | null {
  const unchanged = r.start === visibleStart && r.end === visibleEnd;
  if (!unchanged || r.outcome === "widened") return r;
  const shown = prev !== null && prev.start === visibleStart && prev.end === visibleEnd;
  return shown ? prev : null;
}

/**
 * What the strip says it did to the chart's window. Kept short of everything above and below it:
 * on a phone the chart is far above the strip, so it states the window rather than pointing.
 */
export function widenedNote(span: number): string {
  return `Widened to ${span} years, the shortest view this chart draws.`;
}

/**
 * I-068 (2026-11-11): the axis runs to 2050 (kept on purpose), but nothing after the current
 * year is drawn: no curve (I-061, `drawnPeriod` cuts at the current year) and no data point (no
 * CSV row in public/data is dated later). A window that runs past the current year says so.
 * These words do not say "curves stop at today", because for most cycles the drawn period ends
 * earlier (manager review 22f7531a). Returns null for a window that ends by the current year.
 */
export function drawnEndNote(end: number, currentYear: number): string | null {
  return end > currentYear ? `nothing drawn after ${currentYear}` : null;
}

/**
 * The same fact in the readout's narrowest form, shown under 345px. The full note pushed the
 * readout off the "Range" label's line at 338px and below on production (+24px row height,
 * 2026-11-11); "none" fits at 320px.
 */
export function drawnEndNoteNarrow(end: number, currentYear: number): string | null {
  return end > currentYear ? `none drawn after ${currentYear}` : null;
}

export function brushStatus(
  r: BrushResult,
  currentYear: number,
): { widened: string | null; rest: string } {
  const preset = RANGE_PRESET_OPTIONS.find(
    (p) => p.id !== "all" && p.start === r.start && p.end === r.end,
  );
  const shown =
    r.outcome === "reset"
      ? `Chart now shows every year, ${r.start}–${r.end}.`
      : `Chart now shows ${r.start}–${r.end}${preset ? `, the same as ${preset.label}` : ""}.`;
  const window = r.end > currentYear ? `${shown} Nothing is drawn after ${currentYear}.` : shown;
  return {
    widened: r.outcome === "widened" ? widenedNote(r.end - r.start) : null,
    rest:
      r.outcome === "moved"
        ? `Moved the selection; drag outside it to pick new years. ${window}`
        : window,
  };
}
