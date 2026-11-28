import Link from "next/link";
import HashLink from "@/components/HashLink";
import { dataSeries } from "@/data/series";
import { cycles } from "@/data/cycles";
import { spectralHeadline } from "@/lib/spectral";
import VerdictTable from "@/components/VerdictTable";
import CrossGridList, { CROSS_GRID_LOWEST_P, CROSS_GRID_ROWS } from "@/components/CrossGridList";
import { designVariant } from "@/lib/designPass";
import { pageSocial } from "@/lib/pageMetadata";

// /methods is the site's highest-impression page in search, so for many readers it is
// the FRONT door, not an exit from the chart. Section ids back the "On this page" list;
// #spectral-testing is also linked from `/` and every /cycles/<slug> page — keep it.
const SECTIONS = [
  { id: "data-sources", label: "Data sources" },
  { id: "normalization", label: "Normalization" },
  { id: "pearson", label: "Why Pearson is the wrong tool" },
  { id: "spectral-testing", label: "Spectral testing" },
  { id: "missing-data", label: "Missing and sparse data" },
  { id: "pairing-notes", label: "Notes on individual pairings" },
] as const;

const link =
  "text-ink underline decoration-ink/30 underline-offset-[3px] hover:decoration-ink transition-colors";

// Bare segment — the root layout's template appends "· Sinusoidal History". It says what the
// page explains (2026-11-21, the search day; was the bare "Methods"). Logged in W-005's notes.
// Codex claims r1 refuted "how every curve and series is built" (the per-cycle calibrations
// live on /about and the cycle pages); this names what the page covers.
const METHODS_TITLE = "Methods: curve model, data sources, normalization";
// Highest-impression page in the first GSC window (13 of 59 impressions,
// 0 clicks — orchestrator read of David's screenshots, card ef5842ec).
// It names the thing a methods-shaped searcher is actually looking for — where it breaks.
// 2026-11-21: the opening was "How every curve and series is built: sources, transforms,
// normalization", the phrase the claims pass refuted in the title (same-family review,
// finding 1); narrowed the same way. NEW WORDS: owed a cross-family claims pass.
const METHODS_DESCRIPTION =
  "The curve model, the data sources and their transforms, normalization — and where the method breaks down, including why the correlation readout isn't a test.";

export const metadata = {
  title: METHODS_TITLE,
  description: METHODS_DESCRIPTION,
  alternates: { canonical: "/methods" },
  ...pageSocial("/methods", METHODS_TITLE, METHODS_DESCRIPTION),
};

export default function Methods() {
  return (
    // Below sm the space above "In brief" is tighter than at sm and up (spacing,
    // H1 and dek type), each value with an sm: twin, so the brief's answer clears
    // a 360x560 phone screen: it was 86px below on 2026-09-25. Re-check with
    //   node scripts/check-entry-folds.mjs --width 360 --height 560
    // max-[360px] (width < 360) tightens it again so the answer clears a 320x568
    // screen too (it was 40px below on 2026-09-26): a 16px gutter like the site
    // header's, the kicker on one line, a smaller H1, less space around the rule.
    // 360 and up are unchanged. Re-check with --width 320 --height 568.
    // data-dp: the design pass's faces (globals.css `[data-dp]`), only when its build-time flag
    // is set (src/lib/designPass.ts), as on /about, /colophon and /cycles: the H1 and kicker in
    // the display face, the lede in the text face (globals.css `header > p.font-display-italic`).
    // I-087 re-budget (2026-11-20): with those faces the answer was 20px below the fold at
    // 320x568 and 7px at 360x560 (flag-on local build, docs/claims/run-i088.mjs). Below sm the
    // lede is 14px (was 15), the header's bottom margin 12px / 8px under 360 (was 20 / 16), and
    // the rule's top margin 12px / 8px (was 16 / 12). Measured with
    // docs/claims/probe-methods-fold.mjs: 18px spare at 320x568, 10px at 360x560. sm and up are
    // unchanged.
    <article
      data-dp={designVariant() ? "prose" : undefined}
      className="max-w-3xl mx-auto px-5 max-[360px]:px-4 sm:px-8 pt-5 max-[360px]:pt-3 pb-12 sm:py-16 [&_p]:max-w-[68ch]"
    >
      <header className="mb-3 max-[360px]:mb-2 sm:mb-8">
        <p className="text-[11px] sm:text-[11px] tracking-[0.32em] max-[360px]:tracking-[0.16em] uppercase text-ink-soft font-medium">
          Methods · Provenance &amp; caveats
        </p>
        <h1 className="font-display mt-2 sm:mt-3 text-ink leading-[0.98] tracking-[-0.015em] text-[34px] max-[360px]:text-[30px] sm:text-[clamp(40px,6vw,56px)]">
          How the numbers were chosen
        </h1>
        <p className="mt-2 sm:mt-3 font-display-italic text-ink/75 text-[14px] sm:text-[17px] leading-snug">
          Where each data series comes from, what gets transformed, and why
          the correlation number on the calibration panel is a diagnostic and
          not a test statistic.
        </p>
        <div className="editorial-rule mt-3 max-[360px]:mt-2 sm:mt-6" />
      </header>

      <section aria-label="In brief" className="space-y-2.5 text-[15px] leading-[1.6] text-ink/85">
        <p>
          {/* Template literals, not multi-line JSX text: this Next strips the edge space
              of a multi-line text node beside an {expression} (AGENTS.md). */}
          <strong className="font-medium text-ink">In brief.</strong>{" "}
          {`This site draws ${cycles.length} historical cycle theories as pure sinusoids on one shared time axis, with a real data series overlaid on ${dataSeries.length} of them.`}{" "}
          <Link href="/" className={link}>
            See the chart →
          </Link>
        </p>
        <p>
          {`The result to read first: under a pre-registered spectral protocol, ${spectralHeadline.eligible_primary} of the ${spectralHeadline.total_primary} pairings have a record long enough (three full periods) to be tested at the period this site uses for the theory.`}{" "}
          <HashLink href="#spectral-testing" className={link}>
            How the test works →
          </HashLink>
        </p>
        <nav aria-label="On this page" className="pt-3">
          <p className="text-[11px] tracking-[0.24em] uppercase text-ink-soft font-medium">
            On this page
          </p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-[14px]">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <HashLink href={`#${s.id}`} className={link}>
                  {s.label}
                </HashLink>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <section id="data-sources" className="mt-10 space-y-4">
        <h2 className="font-display text-[24px] tracking-tight text-ink mb-2">
          Data sources
        </h2>
        <ul className="space-y-5">
          {dataSeries.map((s) => {
            const cycle = cycles.find((c) => c.id === s.associated_cycle_id);
            const slug = s.data_file.replace("/data/", "").replace(".csv", "");
            return (
              <li
                key={s.id}
                className="border-t border-rule/30 pt-4 first:border-t-0 first:pt-0"
              >
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span
                    aria-hidden
                    className="inline-block w-[3px] h-5 rounded-full self-stretch"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="font-display text-[18px] tracking-tight text-ink font-medium">
                    {s.name}
                  </span>
                  {cycle && (
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft/85">
                      paired with {cycle.name}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-[15px] leading-snug text-ink/85">
                  {s.short_description}
                </p>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink-soft">
                  {s.association_note}
                </p>
                <p className="mt-2 text-[12px] tracking-wide text-ink-soft/75 font-mono leading-relaxed">
                  Source:{" "}
                  <a
                    href={s.source_url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="underline underline-offset-[3px] decoration-ink-soft/50 hover:decoration-ink hover:text-ink transition-colors"
                  >
                    {s.source}
                  </a>
                  {" · license: "}
                  {s.license}
                  {" · provenance: "}
                  <a
                    href={`/data/${slug}.source.md`}
                    className="underline underline-offset-[3px] decoration-ink-soft/50 hover:decoration-ink hover:text-ink transition-colors"
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {slug}.source.md
                  </a>
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="normalization" className="mt-10 space-y-3.5 text-[16px] leading-[1.65] text-ink/85">
        <h2 className="font-display text-[24px] tracking-tight text-ink mb-2">
          Normalization
        </h2>
        <p>
          Every overlaid data series is rescaled to the interval [-1, 1]
          using its own minimum and maximum over the visible window. The
          cycle curves are sinusoids of unit amplitude (the{" "}
          <code className="font-mono text-[13px]">amplitude_normalized</code>{" "}
          field on every cycle is 1.0). The vertical axis is therefore
          dimensionless: visual peak heights do not represent real-world
          magnitudes, only relative shape over time. That is convenient for
          eyeballing shape against a normalized sinusoid, and it is lossy:
          it hides absolute magnitude and makes level differences invisible.
          Two points stand out:
        </p>
        <ul className="list-disc pl-6 space-y-1.5">
          <li>
            A series with one enormous spike (e.g. global conflict deaths in
            WWII) compresses every other variation toward a thin band. The
            visible{" "}<em>shape</em>{" "}near the peaks is real; the visible shape
            away from them is attenuated.
          </li>
          <li>
            Because normalization is per-series, you cannot compare amplitudes
            across series. Only across time within a single series.
          </li>
          <li>
            Because the min/max is taken over the <em>visible window</em>,
            brushing the time range re-normalizes the series: normalized
            heights are comparable only within the current window, and a
            narrow window forces even trivial local variation to span the
            full −1 to +1 height.
          </li>
        </ul>
      </section>

      <section id="pearson" className="mt-10 space-y-3.5 text-[16px] leading-[1.65] text-ink/85">
        <h2 className="font-display text-[24px] tracking-tight text-ink mb-2">
          Why Pearson is the wrong tool
        </h2>
        <p>
          The calibration panel reports a Pearson correlation between the
          data series and the cycle curve. Pearson assumes two things this
          context violates:
        </p>
        <ul className="list-disc pl-6 space-y-1.5">
          <li>
            <strong className="text-ink">Phase sensitivity.</strong>{" "}For two
            sinusoids of the same period, Pearson r reduces to{" "}
            <code className="font-mono text-[13px]">cos(Δφ)</code>, where Δφ is
            the phase offset between them (exactly so for continuous
            integration or evenly spaced samples over whole periods;
            approximately for the finite, partial-period records actually
            correlated here). A perfect cosine evaluated over one
            full period has r = 1 with itself, r = 0 with a quarter-period
            shift, and r = −1 with a half-period shift - even though all three
            are the same cycle in any structural sense. Pearson therefore
            measures phase alignment, not cyclic similarity, and the
            calibration slider primarily moves r by changing Δφ.
          </li>
          <li>
            <strong className="text-ink">Independence of observations.</strong>{" "}
            Time series are autocorrelated, so classical Pearson significance
            tests are anti-conservative on data like ours: the effective
            sample size is smaller than the row count, and naive p-values
            overstate significance. The calibration drawer therefore reports
            the r value but not a p-value.
          </li>
        </ul>
        <p>
          The panel exposes Pearson anyway because the single most important
          question - &quot;how much is the peak-year choice doing?&quot; - is
          visible just from watching the correlation change as you move the
          slider. That diagnostic use is valid. Treating the number as a test
          statistic is not. Three further honesty notes: the readout is always
          computed over the series&apos;{" "}<em>full</em>{" "}record, not the brushed
          window shown in the chart (equal weight per row, so densely sampled
          modern years dominate an irregular series); it is computed on the
          transformed values where a transform applies (log1p for Project
          Mars), so it is the correlation of the logged series; and because
          the sliders let you tune both phase and period against the same
          observations, a slider-maximized r is an in-sample search result,
          not evidence - do not hunt for the peak.
        </p>
        <p>
          Better tools for cyclic data include cross-correlation at varying
          lags, the Fourier periodogram, Lomb-Scargle for unevenly sampled
          records (which one of the present series is: the WID wealth
          series&apos; pre-1913 points arrive at 30-, 20-, 10-, and 3-year
          gaps before annual coverage begins), and wavelet decomposition for
          non-stationary signals. The periodogram leg is now implemented -
          see the spectral-testing section below. Cross-correlation remains
          future work, and wavelets are deliberately excluded (pointwise
          wavelet significance is a known false-positive trap).
        </p>
      </section>

      <section
        id="spectral-testing"
        className="mt-10 space-y-3.5 text-[16px] leading-[1.65] text-ink/85"
      >
        <h2 className="font-display text-[24px] tracking-tight text-ink mb-2">
          Spectral testing
        </h2>
        {/* The verdicts first, the protocol after: a skeptic can scan all nine before
            reading why none of them clears the gate. Each row lands on that cycle page's
            answer block (#does-it-hold-up). */}
        <p>
          {`Every verdict, one row per pairing. A pairing is testable only when its record spans at least 3.0 full periods of the cycle, at the period this site uses for the theory; ${spectralHeadline.eligible_primary} of the ${spectralHeadline.total_primary} do.`}
        </p>
        <VerdictTable />
        <p>
          Since August 2026 every cycle–series pairing carries a
          pre-registered spectral verdict, computed by a committed script
          (<code className="font-mono text-[13px]">scripts/spectral_verdict.py</code>)
          from a frozen analysis manifest and published at{" "}
          <a
            href="/data/spectral/verdicts.json"
            className="underline decoration-ink/30 underline-offset-[3px] hover:decoration-ink transition-colors"
          >
            /data/spectral/verdicts.json
          </a>{" "}
          with one figure per pairing. The question is narrow: does the paired
          series contain significant power at exactly the period this site
          uses for the theory, above an autocorrelated (red-noise) null? In
          plain terms: does the data actually repeat at that rhythm, more
          strongly than slow-drifting noise would produce by chance? The
          stored periods mix theorists&apos; own figures, midpoints of stated
          ranges and values this site derived. Frequencies are
          never fitted or scanned - the test is a harmonic regression at
          exactly 1/P (cosine + sine + linear trend) compared by likelihood
          ratio against the same model without the sinusoid, with the p-value
          calibrated by parametric bootstrap (99,999 draws) from a fitted
          AR(1) null and re-checked against an AR(2) null. Multiple tests are
          Holm-corrected within pre-registered families. The multitaper
          spectrum on each figure (NW = 2, K = 3) is the descriptive picture
          only; it is never the verdict. Inference always runs on unsmoothed,
          uninterpolated records: TFP on Fernald&apos;s raw annual{" "}
          <code className="font-mono text-[13px]">dtfp_util</code>{" "}(never the
          5-year-averaged display series) and the wealth series only from its
          annual 1913+ span.
        </p>
        <p>
          Before any spectrum, an eligibility gate: a pairing is testable only
          if its record spans at least 3.0 full target periods - a
          deliberately conservative site rule, not a theorem (period{" "}
          <em>estimation</em>{" "}conventionally wants ~5). Below the gate the
          verdict is INSUFFICIENT_DATA and no code path emits a p-value; the
          test suite enforces that, not just convention. There are exactly
          four verdict states, each shown in the tables in the words that
          follow it: INSUFFICIENT_DATA (&ldquo;Insufficient data — no test
          possible&rdquo;), NO_SIGNIFICANT_TARGET_POWER (&ldquo;No significant
          target power&rdquo;), MODEL_SENSITIVE (&ldquo;Model-sensitive — no
          verdict&rdquo;: the AR(1) and AR(2) nulls disagree at the
          Holm-adjusted threshold, so no verdict is claimed), and
          SIGNIFICANT_TARGET_POWER (&ldquo;Significant target
          power&rdquo;). The 2026 run&apos;s
          headline:{" "}<strong className="font-medium text-ink">0 of the 9
          paired constructions reach the gate</strong>{" "}- none of these
          records is long enough to clear it, which is itself the finding.
          INSUFFICIENT_DATA is an eligibility outcome - the site declines to
          run its test below three periods - not evidence that the data
          contain no information about the cycle. A secondary cross-grid
          panel re-pairs each period with every series long enough to clear
          the gate:{" "}{CROSS_GRID_ROWS.length}{" "}re-pairings, not the site&apos;s
          claims. Under either null, none reaches p &lt; 0.05 even before any
          correction (lowest unadjusted p{" "}{CROSS_GRID_LOWEST_P}), so none
          survives Holm correction. They are listed below, and in{" "}
          <a
            href="/data/spectral/verdicts.json"
            className="underline decoration-ink/30 underline-offset-[3px] hover:decoration-ink transition-colors"
          >
            the full table (machine-readable)
          </a>
          . A 54- and a 55-year period differ by 0.000337 cycles per
          year - separating them would take a ~3,000-year record under the
          Rayleigh resolution criterion, a spectral-resolution heuristic
          rather than a bound on every parametric method - so no verdict text
          distinguishes Kondratiev from Perez; every result in that band is
          one ~54–55-year statement.
        </p>
        <CrossGridList />
        <p>
          The precedents that shaped this design: spectral analyses of the
          Kondratiev wave (Korotayev &amp; Tsirel 2010; Metz 1992) report
          some periodicity at weak significance, and the wave remains
          contested. Kuznets&apos;s
          ~20-year swings were killed as a moving-average artifact (Adelman
          1965; Howrey 1968), the direct ancestor of this site&apos;s
          unsmoothed-TFP rule. Method references: Mann
          &amp; Lees (1996); Torrence &amp; Compo (1998); Hamilton (2018);
          Meyers (2012).
        </p>
      </section>

      <section id="missing-data" className="mt-10 space-y-3.5 text-[16px] leading-[1.65] text-ink/85">
        <h2 className="font-display text-[24px] tracking-tight text-ink mb-2">
          Missing and sparse data
        </h2>
        <p>
          The chart&apos;s axis runs 1600–2050; each curve covers at most one
          period around its reference peak, cut at the present where that period has
          not ended yet. Every data series has
          its own, shorter coverage.
          DW-NOMINATE: 46th–118th Congress (1879–2023); Fernald TFP
          annual series 1948–present, displayed 1948–present (the 1948 and
          1949 values use a clipped, asymmetric window because a true 5-year
          centered window only becomes available at 1950 - treat the first
          two displayed points as edge artifacts); Project Mars conflict
          data 1800–2011;
          WID top-1% wealth modern coverage 1913–most-recent (with five
          earlier decadal points spliced from secondary sources, see below);
          Maddison US/world GDP share trimmed to 1870+ (earlier years have
          unstable country coverage); V-Dem 1789–present; Stimson Policy
          Mood 1952–2024. Gaps are simply absent from the chart - nothing
          is interpolated. If a series fails to load, its legend entry shows
          &quot;data unavailable&quot; and the rest of the viz keeps working.
        </p>
        <p>
          Two finer caveats. The modern WID/Saez–Zucman US top-1% wealth
          series begins in 1913; the five pre-1913 points (1820, 1850, 1880,
          1900, 1910) come from earlier historical sources spliced via OWID/
          WID and have wider standard errors. The TFP 5-year centered rolling
          average is this project&apos;s derivation from Fernald&apos;s annual{" "}
          <code className="font-mono text-[13px]">dtfp_util</code>{" "}column
          (utilization-adjusted TFP growth), not Fernald&apos;s own published
          series; the build script keeps clipped (asymmetric) windows at the
          boundaries rather than dropping rows, so 1948 = mean of{" "}{"{"}1948,
          1949, 1950{"}"} and 1949 = mean of {"{"}1948, 1949, 1950, 1951{"}"}{" "}-
          read those endpoints with appropriate skepticism.
        </p>
        <p>
          A third caveat. The Maddison rebuild forward-fills each
          country&apos;s GDP between sparse benchmark observations but does
          not back-fill before each country&apos;s first observation. Many
          non-Western countries enter Maddison only at 1950, so the world
          denominator is systematically smaller pre-1950 than post-1950 -
          biasing US share of world GDP upward for early years. The 1870
          value (~10.6%) and the magnitude of the 1870→1945 climb should
          both be read as &quot;US share of countries Maddison covers in
          that year,&quot; not &quot;US share of world GDP&quot; literally.
        </p>
      </section>

      <section id="pairing-notes" className="mt-10 space-y-3.5 text-[16px] leading-[1.65] text-ink/85">
        <h2 className="font-display text-[24px] tracking-tight text-ink mb-2">
          Notes on individual pairings
        </h2>
        <p>
          <strong className="text-ink">V-Dem with Strauss-Howe, not
          Huntington.</strong>{" "}
          An earlier draft of this project paired V-Dem with Huntington as a
          secondary signal alongside DW-NOMINATE. We moved it to Strauss-Howe
          so no cycle would carry two series - nine of the ten cycles have
          exactly one paired series; Turchin&apos;s fathers-and-sons cycle has
          none. Both are
          arguments. The Strauss-Howe pairing reads V-Dem&apos;s recent
          decline as the kind of institutional stress a Fourth Turning would
          show, though one index cannot show that a Fourth Turning is
          underway; the Huntington pairing would have read it as the trough
          side of a creedal-passion cycle. The data is the same; the framing
          differs.
        </p>
        <p>
          <strong className="text-ink">Project Mars covers conventional
          wars only.</strong>{" "}
          The conflict-deaths series registers years like 2010 as zero
          because no qualifying conventional war (interstate or civil war
          between states with differentiated militaries causing ≥500 deaths)
          was active that year - even though other conflict datasets (UCDP,
          COW, PRIO) record substantial casualties in 2010 (Afghanistan,
          Iraq, Mexican drug war). The series therefore measures
          conventional-war intensity, not all conflict deaths; read drops
          to zero accordingly.
        </p>
        <p>
          <strong className="text-ink">Perez pairs with technology
          diffusion, not asset prices.</strong>{" "}
          Through Phase 13 Perez had no paired series; the HATCH
          diffusion-intensity composite closed that gap in Phase 14.
          Shiller&apos;s CAPE was the runner-up candidate - Perez&apos;s
          frenzy/turning-point mechanism is financial, and the CAPE valuation
          extreme came at the turn of 1999–2000, right at the anchor - but
          CAPE carries no explicit reuse
          license and measures paper values, not the economy-wide diffusion
          that is Perez&apos;s actual object. We cite CAPE here as anchor
          validation without redistributing it.
        </p>
        <p>
          <strong className="text-ink">No paired series for Turchin&apos;s
          fathers-and-sons cycle.</strong>{" "}
          {/* I-088 (2026-11-20): dated; the page the August check read now redirects.
              I-089 (2026-11-25): dated to the archived copy a reader can open (Wayback
              20260626094344: USPVD2010.xlsx twice, no "licen"), not to the uncommitted August
              read. Explicit {" "} at every junction (AGENTS.md). Mirror: public/methods.md. */}
          {"The natural series - Turchin's US Political Violence Database - is offered for download (USPVD2010.xlsx) on a"}{" "}
          <a
            href="https://web.archive.org/web/20260626094344/http://peterturchin.com/age-of-discord/united-states-political-violence-database/"
            target="_blank"
            rel="noreferrer noopener"
            className="underline underline-offset-[3px] decoration-ink-soft/50 hover:decoration-ink hover:text-ink transition-colors"
          >
            June 2026 archived copy of his database page
          </a>
          {", with no reuse license stated there, so we do not redistribute it. The cycle ships unpaired rather than paired to a construct-mismatched proxy."}
        </p>
        <p>
          <strong className="text-ink">Stimson Policy Mood with Schlesinger
          Jr.</strong>{" "}
          Of the ten cycles, Schlesinger&apos;s pairing is the closest the
          site gets to a direct measurement: Stimson&apos;s index is, by
          construction, an estimate of US public preference for liberal vs.
          conservative domestic policy - one component of what
          Schlesinger&apos;s cycle claims to track (mass preferences over the
          scope of government, not the whole political-historical rhythm),
          and Stimson&apos;s own reading stresses shorter, thermostatic swings
          rather than a fixed 30-year cycle. The catch is coverage: the series
          only starts in 1952. The one period this site draws (period 30,
          peak 1970) runs from a trough at 1955 to a trough at 1985, inside a
          record spanning 2.4 periods. The calibration drawer&apos;s Pearson r
          compares the record with the 30-year wave repeated across all of it
          (troughs at 1955, 1985 and 2015, peaks at 1970 and 2000), so it
          covers more years than the drawing shows; treat it accordingly.
        </p>
        <p>
          See each series&apos; per-source provenance file for full retrieval
          and processing notes.
        </p>
      </section>

      <footer className="mt-12 pt-4 border-t border-rule/30 text-[11px] tracking-[0.2em] uppercase text-ink-soft/70 font-mono">
        Last updated: 2026-11-08
      </footer>
    </article>
  );
}
