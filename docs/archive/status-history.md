# Status history, phase by phase

Moved whole from the README's `## Status` section on 2026-12-03 (MT, refactor night). Each paragraph describes the site as it was at that phase; later phases changed it, and some quote wording the site no longer uses. The README keeps the current status.

2026-10-21 (I-061): each cycle is now drawn as one period around its
reference peak, cut at the present, instead of a wave repeating across
1600–2050, and no page says where the present sits on a cycle. Readers had
taken the repeat crests near the present as the site saying the cycles peak
now. The yearly `/state/<year>` pages and `/api/v1/state` were retired
(`/state/*` redirects to `/cycles`; the API answers 410); the frozen
`public/data/state-2026.csv` stays as published. Sections below describe the
site as it was at each phase.

Phase 15 shipped (August 2026): the spectral verdict. Every cycle–series
pairing now carries a pre-registered statistical answer to "does this series
contain significant power at the period this site uses for the theory?" — harmonic
regression at exactly 1/P against an AR(1)/AR(2) red-noise null, parametric
bootstrap, Holm correction, all frozen in a committed manifest before any
results. The headline is the finding: **0 of the 9 paired constructions
reach the 3.0-full-periods eligibility gate** — each designated record is too short to
test its claim, so no designated pairing gets a p-value. (Corrected 2026-11-04:
19 cross-grid re-pairings do clear the gate, and all 19 read
NO_SIGNIFICANT_TARGET_POWER. The stored periods mix theorist figures, range
midpoints and derived values; see fact-check round 5.) Per-cycle figures and a
machine-readable `/data/spectral/verdicts.json` ship with the site;
protocol on `/methods`, reproducer at `scripts/spectral_verdict.py`.

Phase 14 shipped (August 2026): the roster grew from eight to ten cycles.
Modelski's long cycle of world leadership (plotted at 110y, the midpoint of
his stated 100–120 range, anchor 1945) paired with a new leading-economy
share-of-world-GDP series (Maddison, CC BY); Turchin's fathers-and-sons
~50-year cycle (peaks 1870/1920/1970 in his own words, unpaired this round);
and Perez finally gained a paired series — a HATCH technology-diffusion
composite (Zenodo, CC BY 4.0) whose honest result is that it shows no local
peak at 2000. `/cycles` now also publishes a "considered and excluded" list
(Goldstein, Arrighi, Sornette, Namenwirth/Weber, and others, with verified
citations for why each fails the inclusion bar) and a queued note for
Klingberg. Same phase: a four-lens adversarial review fix wave (see
CHANGELOG), Zenodo archival with a DOI, and a Kondratiev periodicity caveat.

Phase 13 shipped (August 2026): the annual reading at `/state/<year>`
(starting with `/state/2026`) — a dated, citable permalink recording where
each cycle sits that year and the next peak/trough each construction implies
— plus a v1 JSON API: `/api/v1/cycles` and `/api/v1/series` serve the
canonical definition files live, and `/api/v1/state?year=` returns the
computed reading for any year. All CORS-open. Everything on these surfaces
is derived from `period_years` + `reference_peak_year` via the chart's own
cosine; no year-phase prose is authored by hand.

Phase 12 shipped (August 2026): eight static per-cycle routes at
`/cycles/<slug>` plus a `/cycles` index. Until then the cycles existed only as
query-param states of `/`, so the `reference_peak_rationale` prose — the most
substantive per-cycle text in the project — was invisible to search and answer
engines. Each page carries period, reference peak, the full calibration
rationale, caveat, sourcing, and the paired series with provenance; plus a
per-cycle OG card, JSON-LD (WebPage / BreadcrumbList / DefinedTerm / Dataset),
and sitemap + `llms.txt` coverage. No new prose was authored — all text is
reused from `cycles.json`, and the peak/trough years shown are derived from
period + reference peak rather than asserted.

Phase 11 shipped (April 2026): round-4 fact-check verdicts folded in.
Highest-risk fix was the Strauss-Howe rationale prose, which incorrectly
stated 2020 was a trough — at period 84 and peak 1955, the trough is at 1997
and 2020 sits on the rising arm of the sinusoid at cos ≈ +0.15. Five other
items also corrected; see [`docs/fact-check-2026-04-26-round-4.md`](../fact-check-2026-04-26-round-4.md).

Phase 10 shipped earlier (April 2026): Schlesinger Jr.'s ~30-year
liberal/conservative cycle was added as an eighth cycle, paired with Stimson's
Policy Mood index (1952–2024). Mark suggested it after seeing the original
seven.

Phase 8 shipped earlier in April 2026. The project went through four rounds
of external fact-checking after the initial release and the data and prose
were materially revised — see the audit archive in [`docs/`](../) for the
prompts and reports. Notable corrections during the audit:

- Strauss-Howe peak re-anchored from 2008 (Crisis onset) to 1955 (post-WWII
  High peak), since the Crisis is a trough in this construction, not a peak.
- Dalio peak moved from 1945 to 1950 to match his own stated peak year for
  US power; period revised from 85y to 75y (Dalio states long-term debt
  cycles run about 50–75 years; 75 is the upper end of his range, this
  project's selection rather than a number he asserts).
- Perez confidence tier downgraded from "quantitative" to "empirical-contested"
  (her work is qualitative Schumpeterian periodization, not statistical fit).
- Maddison US/world GDP series rebuilt: regional-aggregate filter was missing
  the `(Maddison)` suffix in OWID's export, doubling the world sum on
  benchmark years; per-country forward-fill added for sparse-coverage years.
  Verifier: `scripts/build_us_world_gdp_share.py`.
- Fernald TFP series rebuilt from `dtfp_util` (utilization-adjusted) instead
  of `dtfp` (raw) to match the documented description. Verifier:
  `scripts/verify_tfp.py`.
- WID license corrected from CC BY-NC-SA 4.0 (round-1 misread) back to CC BY
  4.0 (verified against OWID's authoritative indicator metadata).
- Convergence note: "publication bias" → "selection effect."
- Strauss-Howe rationale rewrite (round 4): the chart-vs-prose contradiction
  about 2020 being a "trough" was caught and rewritten — 2020 sits on the
  rising arm at cos ≈ +0.15 (trough at 1997, next peak at 2039).
- Pearson "linearity" → "phase sensitivity" (round 4): the methods-page
  bullet now correctly explains that for two same-period sinusoids,
  Pearson r = cos(Δφ).
- TFP display range corrected to 1948–present (round 4); the 1948 and 1949
  endpoints are clipped-window edge artifacts and methods now says so.
- Maddison forward-fill bias surfaced (round 4): the rebuild forward-fills
  but does not back-fill, which biases US share upward pre-1950.
- Dalio anchor-and-period mismatch acknowledged (round 4): the 1950 anchor
  is from the 250-year empire-score chart while the 75-year period is the
  long-term debt cycle.
- WID source field disentangled (round 4): pre-1913 decadal points are WID
  interpolations, not Saez–Zucman 2016.
- Project Mars 2010 = 0 explained (round 4) as a definitional artifact.
- Turchin parenthetical "(≈1780 → 1930 → 2080)" replaced (internal sweep)
  — those years all evaluate to cos ≈ −0.81 (near trough) in the actual
  sinusoid, not peaks; rationale rewritten to show the real alignment
  (sinusoid prior peak 1870 ≈ Civil War, but ~90y off from the Revolution).

Round 4 was folded in Phase 11; round 5 (2026-08-24) and later phases have changed the site since. Older
snapshots are superseded.
