import { cycles } from "@/data/cycles";
import { dataSeries } from "@/data/series";
import { indefiniteArticle } from "@/lib/article";
import type { ConfidenceLevel, Cycle, DataSeries } from "@/data/types";
import { DEFAULT_YEAR_RANGE, SITE_NAME, SITE_URL } from "@/lib/siteConfig";
import { spectralVerdictForCycle } from "@/lib/spectral";
import { judgedCut } from "@/lib/testedSeries";

/**
 * Static per-cycle routes.
 *
 * The cycles previously existed only as query-param states of `/`
 * (`/?focus=<id>`), which gives search and answer engines nothing to index —
 * in particular the `reference_peak_rationale` prose, which is the most
 * substantive per-cycle text the project holds. `/cycles/<slug>` is the
 * indexable surface for that content; it links back into the interactive
 * chart rather than replacing it.
 *
 * Everything in this module is derived from `cycles.json` / `series.json`.
 * No historical claims are authored here — the prose that ships on these
 * pages is the fact-checked prose already in the data files.
 */

/**
 * Cycle ids use underscores (`strauss_howe`); URLs use hyphens, which search
 * engines treat as word separators. The mapping is unambiguous because no
 * cycle id contains a hyphen.
 */
export function cycleSlug(cycle: Cycle): string {
  return cycle.id.replace(/_/g, "-");
}

export function cycleRoutePath(cycle: Cycle): string {
  return `/cycles/${cycleSlug(cycle)}`;
}

/**
 * Deep link into the interactive chart, focused on this cycle.
 * Mirrors the `focus` URL param read by `useFocusState`.
 */
export function cycleChartPath(cycle: Cycle): string {
  return `/?focus=${encodeURIComponent(cycle.id)}`;
}

/**
 * Deep link into the chart's Calibrate tab, open on this cycle. A page load
 * carrying `arrive=1` lands on the curve once; the chart strips the param on
 * arrival (`Viz.tsx`, which states the rule and its one known edge). Only
 * cycles with a paired series have a Calibrate view; the caller checks.
 */
export function cycleCalibratePath(cycle: Cycle): string {
  return `/?tab=calibrate&focus=${encodeURIComponent(cycle.id)}&arrive=1`;
}

/**
 * Resolves a route segment to a cycle. Normalizes hyphens to underscores so
 * internal callers can pass either form — but note the route itself sets
 * `dynamicParams = false`, so only the hyphenated slugs are live URLs;
 * `/cycles/strauss_howe` 404s rather than aliasing.
 */
export function findCycleBySlug(slug: string): Cycle | undefined {
  const normalized = slug.toLowerCase().replace(/-/g, "_");
  return cycles.find((c) => c.id === normalized);
}

export function seriesForCycle(cycle: Cycle): DataSeries | undefined {
  return dataSeries.find((s) => s.associated_cycle_id === cycle.id);
}

/**
 * The theorist half of a cycle name — "Ibn Khaldun — dynastic cycle" reads as
 * "Ibn Khaldun". Names without an em dash are returned whole.
 */
export function cycleTheorist(cycle: Cycle): string {
  const [head] = cycle.name.split("—");
  return head?.trim() || cycle.name;
}

/**
 * Shared display label for `confidence_level`. Also used by the poster.
 */
export function confidenceLabel(level: ConfidenceLevel | string): string {
  switch (level) {
    case "quantitative":
      return "Quantitative";
    case "empirical":
      return "Empirical";
    case "empirical-contested":
      return "Empirical · contested";
    case "narrative":
      return "Narrative";
    default:
      return level;
  }
}

/**
 * One-line reader-facing definition of each confidence tier. The labels were
 * used as mastheads on every cycle page without being defined anywhere on the
 * site (journey-walk 2026-08-24, J8). These describe this site's own rough
 * grading of each theory's evidence base — not a claim about the theories.
 */
export function confidenceGloss(level: ConfidenceLevel | string): string {
  switch (level) {
    case "quantitative":
      return "the period comes from statistical work on historical data";
    case "empirical":
      return "an empirical literature supports the period";
    case "empirical-contested":
      return "an empirical literature exists on the claim, and it is disputed";
    case "narrative":
      return "an interpretive reading of history — no statistical fitting behind the period";
    default:
      return "";
  }
}

/**
 * A claim page (a cycle with a `question`) is titled by the question, followed by words
 * its searchers actually typed: the Dalio queries Search Console recorded were "ray dalio
 * big cycle (theory)", never "peaking" (2026-10-15 night P1; manager review 638840f1).
 */
export function cycleMetaTitle(cycle: Cycle): string {
  if (cycle.question) return `${cycle.question} The theory against the record`;
  return `${cycle.name} · ${cycle.period_years}-year period`;
}

/**
 * The SERP snippet body. Google shows ~155 characters, and in the first GSC
 * window these pages took 32 of 59 impressions and 0 clicks (orchestrator read
 * of David's screenshots, card ef5842ec) — so the budget is spent deliberately:
 *
 * - No leading `cycle.name`. It is already the first thing in the title tag;
 *   repeating it cost the first ~45 characters of every description.
 * - `series.name`, never `legend_short`. The short forms carry chart-legend
 *   qualifiers that read as leaked internals in a sentence — Perez shipped
 *   "Paired with Tech diffusion · site-derived" to the SERP.
 * - The spectral state gets the tail, because "we could not test this" is the
 *   one thing on the page no competing result for these queries will say.
 *   Phrasing is derived from the frozen state, never authored per cycle;
 *   `lay_text` is the body-copy form and is far too long for a snippet.
 * - "Plotted against" names what the page's figure draws: the record the
 *   verdict counts (I-035, 2026-10-11). On Kondratiev and Turchin that is a
 *   cut of the paired series, named as the verdict names it (Codex review).
 */
export function cycleMetaDescription(cycle: Cycle): string {
  const series = seriesForCycle(cycle);
  const article = indefiniteArticle(cycle.period_years);
  const lead = `${article.charAt(0).toUpperCase()}${article.slice(1)} ${cycle.period_years}-year sinusoid anchored to a ${cycle.reference_peak_year} peak`;
  const cut = judgedCut(series?.id, spectralVerdictForCycle(cycle.id)?.series_id);
  const paired = series
    ? `plotted against ${cut?.name ?? series.name}`
    : "with no paired data series in this version";
  const verdict = spectralMetaClause(cycle);
  return `${lead}, ${paired}.${verdict}`;
}

/**
 * A one-sentence rendering of the frozen spectral verdict, or "" when this
 * cycle has no primary row (no paired series means nothing to test).
 */
function spectralMetaClause(cycle: Cycle): string {
  const verdict = spectralVerdictForCycle(cycle.id);
  if (!verdict) return "";
  switch (verdict.state) {
    case "INSUFFICIENT_DATA":
      // "this site's test", never a bare "too short to test": the 3.0-period floor is this site's
      // rule, and a link preview travels without the page's caveats (I-113; holdsUp.ts says the
      // same of the card).
      return " The paired record is too short for this site's test.";
    case "NO_SIGNIFICANT_TARGET_POWER":
      return " The spectral test finds no significant power at that period.";
    case "MODEL_SENSITIVE":
      return " The spectral test is model-sensitive, so it returns no verdict.";
    case "SIGNIFICANT_TARGET_POWER":
      return " The spectral test finds significant power at that period.";
  }
}

/**
 * Peak years this cycle plots inside a year range, computed from the same
 * `reference_peak_year` + `period_years` the curve is drawn from — so these
 * are correct by construction rather than by assertion. (See AGENTS.md on
 * year-claims in prose: this is why they are derived, never written.)
 */
export function peakYearsInRange(
  cycle: Cycle,
  start: number = DEFAULT_YEAR_RANGE.start,
  end: number = DEFAULT_YEAR_RANGE.end
): number[] {
  return extremaInRange(cycle, start, end, 0);
}

/** Trough years, i.e. peaks offset by half a period. */
export function troughYearsInRange(
  cycle: Cycle,
  start: number = DEFAULT_YEAR_RANGE.start,
  end: number = DEFAULT_YEAR_RANGE.end
): number[] {
  return extremaInRange(cycle, start, end, cycle.period_years / 2);
}

function extremaInRange(
  cycle: Cycle,
  start: number,
  end: number,
  offset: number
): number[] {
  const anchor = cycle.reference_peak_year + offset;
  const first = Math.ceil((start - anchor) / cycle.period_years);
  const out: number[] = [];
  for (let k = first; ; k += 1) {
    const year = anchor + k * cycle.period_years;
    if (year > end) break;
    out.push(Math.round(year));
  }
  return out;
}

/**
 * JSON-LD for a cycle page. Emits a WebPage + BreadcrumbList + DefinedTerm,
 * plus a Dataset node for the paired series so the underlying CSV is
 * discoverable as data (the "<theory> data" query class) and not just prose.
 */
/** A claim page's question and its answer, in the words src/lib/claimQuestion.ts builds. */
export type ClaimAnswer = { question: string; answer: string; description: string; text: string };

export function cycleJsonLd(cycle: Cycle, claim?: ClaimAnswer | null): Record<string, unknown> {
  const url = `${SITE_URL}${cycleRoutePath(cycle)}`;
  const series = seriesForCycle(cycle);

  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: cycleMetaTitle(cycle),
      description: claim?.description ?? cycleMetaDescription(cycle),
      isPartOf: {
        "@type": "WebSite",
        "@id": `${SITE_URL}#website`,
        name: SITE_NAME,
        url: SITE_URL,
      },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      about: { "@id": `${url}#term` },
      ...(series ? { mentions: { "@id": `${url}#dataset` } } : {}),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: "Cycles",
          item: `${SITE_URL}/cycles`,
        },
        { "@type": "ListItem", position: 3, name: cycle.name, item: url },
      ],
    },
    {
      "@type": "DefinedTerm",
      "@id": `${url}#term`,
      name: cycle.name,
      alternateName: cycleTheorist(cycle),
      description: cycle.short_description,
      url,
      inDefinedTermSet: {
        "@type": "DefinedTermSet",
        "@id": `${SITE_URL}/cycles#termset`,
        name: "Long-wave theories of history",
        url: `${SITE_URL}/cycles`,
      },
    },
  ];

  if (series) {
    graph.push({
      "@type": "Dataset",
      "@id": `${url}#dataset`,
      name: series.name,
      description: series.short_description,
      license: series.license,
      url: series.source_url,
      isAccessibleForFree: true,
      creator: { "@type": "Organization", name: series.source },
      distribution: {
        "@type": "DataDownload",
        encodingFormat: "text/csv",
        contentUrl: `${SITE_URL}${series.data_file}`,
      },
      variableMeasured: {
        "@type": "PropertyValue",
        name: series.value_column,
        unitText: series.value_units,
      },
    });
  }

  // The question and its answer as clean text for answer engines. Google shows FAQ rich
  // results only for a few kinds of site since 2023, so this is not counted on for those.
  if (claim) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      isPartOf: { "@id": `${url}#webpage` },
      mainEntity: {
        "@type": "Question",
        name: claim.question,
        acceptedAnswer: { "@type": "Answer", text: claim.text },
      },
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}
