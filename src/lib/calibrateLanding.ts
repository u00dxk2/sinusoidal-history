/** Height of the "full record START–END · n=N" line r gains once its CSV loads. */
const R_LOAD_RESERVE = 20;

/**
 * Scroll an expanded facet so the curve, the sliders and r share one screen. Returns false, and
 * does nothing, until the facet has drawn its chart and its r block. Two callers: a page load
 * carrying `arrive` (Viz.tsx) and the home page's "Move a peak yourself" (CalibrateLink.tsx).
 * Instant on purpose: no travel, so there is nothing to switch off under reduced motion.
 */
export function scrollToCalibration(facet: HTMLElement): boolean {
  const chart = facet.querySelector('svg[role="img"]');
  const r = facet.querySelector('[aria-live="polite"]');
  if (!chart || !r) return false;
  const facetTop = facet.getBoundingClientRect().top;
  const chartTop = chart.getBoundingClientRect().top;
  const span = r.getBoundingClientRect().bottom - chartTop + R_LOAD_RESERVE;
  // Show as much of the facet's header above the curve as still leaves r on screen; never push
  // the curve's top off it.
  const above = Math.max(0, Math.min(chartTop - facetTop, window.innerHeight - span - 8));
  window.scrollTo({ top: window.scrollY + chartTop - above, behavior: "instant" });
  return true;
}
