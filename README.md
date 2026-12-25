# Sinusoidal History

An interactive editorial chart-room overlaying ten named long-wave cycles
of history — Khaldun, Kondratiev, Huntington, Schlesinger Jr., Perez, Turchin
(secular and fathers-and-sons), Dalio, Strauss-Howe, Modelski — on a shared
1600–2050 time axis. Each cycle is drawn as one period of a
unit-amplitude sinusoid centred on a single explicitly documented reference
peak, stopping at the present, and nine of the ten are paired with a real long-run empirical data
series for stress-testing.

**Live:** https://sinusoidalhistory.com

**Built by** David Kooi at Skylark Creations, April 2026, after a phone-call
conversation with Mark R about whether you could plot Khaldun's five stages,
Huntington's 60-year cycles, and the rest as actual sine waves on one axis
and see where they net out. The full build journal — what was AI, what was
human, where it got hard — lives at
[`docs/how-this-was-made.md`](docs/how-this-was-made.md).

## Start here (agents)

1. `AGENTS.md` (loaded through `CLAUDE.md`): the rules that bite on every edit.
2. `docs/cold-starts/<latest MT date>.md`: the newest primer and its first action.
3. What is due: `node C:/dev/skylark/skylark-site/scripts/check-due-gates-dispositioned.mjs --snapshot`. It reads `continuity/items.json` (open items I-0xx and watches W-0xx, each with its `nextEvaluation` date). That file is over 500 KB, so open it by id, not whole.
4. `docs/daily-config.md`: where state lives, the CI and deploy reads, the traffic instruments.
5. `docs/README.md`: the five docs to read first, then one line for every top-level docs/ file and folder.
6. Data truth: `src/data/cycles.json`, `src/data/series.json`, `public/data/spectral/verdicts.json` (written only by `scripts/spectral_verdict.py`).
7. Gates: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. CI runs all four plus `npm audit`, and Render deploys only after CI is green.
8. David's rulings, verbatim and dated: `docs/answers/<date>.md`.
9. Before changing a cycle, a pairing, a period or a data CSV: `docs/data-pipeline.md`.

The "Status" section below is the current state; the phase-by-phase history is in `docs/archive/status-history.md`.

## What it is (and isn't)

It **is** a side-by-side comparison tool for seeing where different long-wave
theorists agree or disagree, and for stress-testing each theory against a
single empirical proxy. Currently shows ten cycles; the eighth (Schlesinger
Jr.'s ~30-year liberal/conservative cycle) was added after initial release.

It **is not** a forecasting tool. Every cycle here is contested in different
ways. The "reference peak" for each cycle is itself a judgment call; pick a
different anchor and the curve shifts. The calibration drawer exists to make
that visible. See `/methods` for the data-side caveats and `/about` for the
intellectual-honesty disclaimer.

The headline editorial point: nine of the ten reference peaks fall between
1945 and 2020, and that is **not convergence** — some of those years are dates
the theorists themselves gave, others are this site's choices (the midpoint of a
range a theorist named, or one year picked from a window), and each cycle's page
says which. The site says this on the home page,
on `/about`, and on `/colophon`.

## Status

2026-10-21 (I-061): each cycle is now drawn as one period around its
reference peak, cut at the present, instead of a wave repeating across
1600–2050, and no page says where the present sits on a cycle. The yearly
`/state/<year>` pages and `/api/v1/state` were retired (`/state/*` redirects
to `/cycles`; the API answers 410). Since 2026-11-17 the design pass is live
behind `NEXT_PUBLIC_DESIGN_PASS_VARIANT=a` (`docs/SCREENS.md`). What shipped each
day since 2026-10-11 is in `docs/daily/<MT-date>-prelaunch.md`; the phase-by-phase
history before that (Phases 8 to 15) is in `docs/archive/status-history.md`.

## Stack

- Next.js 16 (app router) + TypeScript strict mode
- Tailwind CSS v4 + shadcn/ui (Tabs, Slider, Tooltip) on
  Radix UI primitives
- D3 for the viz (`d3-scale`, `d3-shape`, `d3-selection`, `d3-brush`)
- Self-hosted IBM Plex Serif and IBM Plex Sans Condensed (`src/fonts/`) on the live design pass;
  Fraunces, Geist and Geist Mono (`next/font/google`) are still loaded
- `papaparse` for CSV ingestion
- `nuqs` for URL-state
- `html-to-image` for poster PNG export
- Vitest for unit tests
- No database, no auth, no accounts, no write API; chart controls take client-side input only

## Local run

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

### Other scripts

```bash
npm run test        # vitest — run math + cross-ref tests once
npm run test:watch  # vitest in watch mode
npm run typecheck   # tsc --noEmit -p tsconfig.test.json (test files included)
npm run lint        # eslint
npm run build       # next build (production)
npm start           # run the built app
```

### Data-rebuild scripts

```bash
python scripts/build_us_world_gdp_share.py     # Maddison rebuild
python scripts/build_leading_power_gdp_share.py # Maddison leading-economy rebuild
python scripts/build_perez_tech_diffusion.py   # HATCH tech-diffusion rebuild
python scripts/build_us_tfp_growth.py          # Fernald TFP rebuild
python scripts/build_stimson_policy_mood.py    # Stimson Policy Mood rebuild
python scripts/verify_tfp.py                   # diagnostic — verify TFP CSV
python scripts/audit_cycle_rationales.py       # cos-math audit on every cycle's rationale
```

`audit_cycle_rationales.py` is the cosine-math sanity check that should be
re-run after any change to a cycle's `reference_peak_rationale` or before
adding a new cycle. It prints, for every year mentioned in any rationale,
whether the sinusoid is at a peak, trough, or in between — so you can read
the prose alongside the numbers and catch the kind of contradiction Round 4
caught for Strauss-Howe (prose said 2020 was a trough; cos says +0.15
rising arm).

These are reproducible and self-documenting; each downloads from the upstream
source, applies the documented transforms, and writes to `public/data/`. They
do not run automatically — the CSVs are committed for stability and
provenance.

## Data model

### Cycles — `src/data/cycles.json`

| field                       | meaning                                                        |
| --------------------------- | -------------------------------------------------------------- |
| `id`                        | Short stable slug.                                             |
| `name`                      | Display name shown in the legend and tooltips.                 |
| `short_description`         | One-sentence summary of the cycle's claim.                     |
| `period_years`              | Full wavelength, in years.                                     |
| `reference_peak_year`       | Year where the curve is at its maximum.                        |
| `reference_peak_rationale`  | Why this year was chosen — should explicitly own editorial choices. |
| `amplitude_normalized`      | Relative amplitude, 1.0 by convention.                         |
| `source`                    | Primary-source citation.                                       |
| `confidence_level`          | `"narrative"`, `"empirical-contested"`, `"empirical"`, or `"quantitative"`. |
| `color`                     | Hex color for the curve and legend swatch.                     |
| `caveat`                    | Optional inline caveat surfaced in the focused-facet view.     |
| `question`                  | Optional. Makes the cycle's page a claim page that answers this question (Kondratiev, Turchin, Dalio and Strauss-Howe today). |

### Data series — `src/data/series.json` + `public/data/*.csv`

Each empirical series is a JSON object in `series.json`:

| field                   | meaning                                                             |
| ----------------------- | ------------------------------------------------------------------- |
| `id`                    | Short stable slug.                                                  |
| `name`                  | Display name.                                                       |
| `legend_short`          | Compact label used in inline facet legends and the OG card.         |
| `short_description`     | What the series measures.                                           |
| `source`                | Short citation.                                                     |
| `source_url`            | Link back to the original source page.                              |
| `license`               | License string — one of: `CC BY 4.0`, `CC BY-SA 4.0`, freely-available variants. |
| `data_file`             | Path to the CSV, relative to `public/`.                             |
| `year_column`           | Column in the CSV containing the year.                              |
| `value_column`          | Column in the CSV containing the value.                             |
| `value_units`           | Human-readable unit string, shown in tooltips.                      |
| `color`                 | Hex color for the data line and legend swatch.                      |
| `associated_cycle_id`   | Which cycle this series is meant to stress-test.                    |
| `association_note`      | One-sentence rationale for the pairing.                             |
| `transform`             | Optional value transform. Currently only `log1p`.                   |

The CSV files live in `public/data/`. Each has a sibling `.source.md`
documenting source URL, retrieval date, filtering or transformation, and
honest caveats. Provenance files are served statically and linked from
`/methods`. Crossover `.csv` and `.source.md` are CORS-enabled so external
agents can fetch them directly.

### How to add a data series

1. Download the raw CSV from the source, save to `public/data/<slug>.csv`.
2. Trim to only the columns you need (year + value).
3. Write `public/data/<slug>.source.md` documenting source URL, retrieval
   date, any transformation, and caveats.
4. Add an object to `src/data/series.json` pointing at the file.
5. Add an `associated_cycle_id` matching an existing cycle.
6. Reload; the series appears in the Data legend.

If the transform is non-trivial (rolling average, aggregation, log1p, etc.),
write a Python rebuild script in `scripts/build_<slug>.py` so the derivation
is reproducible. The Maddison and Fernald scripts are working examples.

## Math

Cycle value at year `y`:

```
value(y) = amplitude * cos(2π * (y - reference_peak_year) / period)
```

The site draws only `y` in one period around the reference peak, cut at the
current year (`drawnPeriod` / `sampleDrawnPeriod` in `src/lib/cycleMath.ts`),
and labels no year's phase (the phase-band labels were removed 2026-10-21). Data series are
rescaled to [-1, 1] using their own min/max over the visible window. The
calibration drawer reports a Pearson correlation and explicitly does not
report a p-value (Pearson significance tests are anti-conservative on
autocorrelated time series). See `/methods` for the full story on
normalization, Pearson, and the pre-registered spectral test.

## Project structure

```
public/
  data/                       CSV files + .source.md provenance (CORS-enabled)
  llms.txt                    LLM-discoverable index of all content
  about.md, methods.md,       Plain-markdown mirrors of the prose pages
    colophon.md               (CORS-enabled, text/markdown)
src/
  app/
    (app)/                    Chromed routes (header + footer):
      layout.tsx              Site shell, nav, footer
      page.tsx                Home (interactive overlay)
      cycles/page.tsx         Index of the ten cycles, by ascending period
      cycles/[id]/page.tsx    One static page per cycle (10 prerendered)
      about/page.tsx          The argument and disclaimer
      methods/page.tsx        Data provenance and methodology
      colophon/page.tsx       Note from the maker
    embed/                    Chromeless iframe-safe routes
    poster/                   Print broadside with PNG download
    api/v1/                   JSON API: cycles, series (CORS *); state answers 410
    og/                       Dynamic 1200×630 OpenGraph card
    sitemap.ts, robots.ts     SEO/crawler endpoints
  components/
    Viz.tsx                   Tabs, range, focus state
    NowSummaryPanel.tsx       The verdict panel (each cycle's verdict, no reading of the present)
    FacetView.tsx             Stack of CycleFacet rows
    CycleFacet.tsx            One cycle's row + chart + legend; expanded, it
                              carries the period + peak sliders and Pearson r
                              (also what the Calibrate tab renders)
    FacetTimeAxis.tsx         Shared bottom axis
    CycleOverlay.tsx          Single-SVG overlay (Overlay tab)
    TimeRangeBrush.tsx        D3 brush + preset buttons
    ConvergenceNote.tsx       Editor's note: the clustered peaks are not evidence
    Poster.tsx                Print broadside
    ui/                       shadcn primitives
  data/
    cycles.json               10 cycle definitions
    cycles.ts                 (cross-ref validation)
    series.json               9 data-series definitions
    series.ts                 (cross-ref validation)
    series.test.ts
    types.ts
  lib/
    cycleMath.ts              sineAtYear, drawnPeriod, sampleDrawnPeriod (one period, cut at today)
    cycleMath.test.ts
    seriesMath.ts             normalizeSeries, pearsonCorrelation
    seriesMath.test.ts
    hooks.ts                  useTimeScale, useVisibleData, etc.
    useCsvSeries.ts           React hook to fetch + parse a CSV
    utils.ts                  cn() — tailwind classname merger
docs/                         See docs/README.md for every file and folder
  how-this-was-made.md        Build journal — paired with /colophon
  fact-check-*.md             External fact-check prompts and reports, rounds 1-5
continuity/
  items.json                  Open items and watches, with their read commands
scripts/
  build_*.py                  Reproducible data rebuilds (Maddison, Fernald, Stimson, HATCH),
                              plus build_plex_subsets.py (the font subsets in src/fonts)
  verify_tfp.py               TFP derivation verifier
  audit_cycle_rationales.py   cos-math audit of the rationale prose
  spectral_verdict.py         The pre-registered spectral verdict (manifest in spectral/)
  check-*.mjs                 Rendered-page checkers named by continuity rows, plus
                              check-staged-secrets.mjs (the pre-commit scanner)
  gsc-read.mjs, crawl-read.mjs  Search Console and crawler reads
  inspect.mjs                 Playwright capture script (dev only)
render.yaml                   Render Web Service blueprint
components.json               shadcn config
LICENSE                       MIT (code) — data licenses per series.json
CITATION.cff                  Citation metadata
```

## Sharing

The load-bearing UI state is in the URL — tab, focused cycle, time range,
and per-cycle calibration overrides. (Some display state, such as overlay
series visibility, is local
and resets on reload.)
`?tab=facets&focus=huntington&range=1900-2050&peak.huntington=1968` opens
the app with Huntington focused at peak 1968, zoomed to 1900+. Send that
link and the recipient sees what you see.

For a poster: `/poster` reads the same calibration overrides from the URL,
renders them as a 1200×800 design canvas, and offers a PNG download.

For embeds: `/embed/docs` has copy-paste iframe snippets. All `/embed/*`
routes are cross-origin iframeable via `Content-Security-Policy:
frame-ancestors *` (configured in `next.config.ts`).

For agents and notebooks: `/llms.txt` indexes everything. Prose pages are
mirrored as plain markdown at `/about.md`, `/methods.md`, `/colophon.md`
with permissive CORS. Data CSVs and provenance markdown are served from
`/data/` with CORS open for cross-origin fetches. Two JSON endpoints
(no auth, CORS `*`): `/api/v1/cycles` and `/api/v1/series` are the canonical
definition files served live. `/api/v1/state` was retired 2026-10-21 and
answers 410 Gone.

The yearly `/state/<year>` readings were retired the same day and redirect to
`/cycles`. The frozen 2026 edition stays as published at
`/data/state-2026.csv`, marked retired in its provenance file.

For a single theory: `/cycles/<slug>` is the static, indexable page for one
cycle — period, reference peak, calibration rationale, caveat, sourcing, the
paired series with provenance links, and a deep link back into the chart at
`/?focus=<id>`. Slugs are hyphenated (`/cycles/strauss-howe`) even though
cycle ids use underscores.

## Deploying

See [`DEPLOY.md`](DEPLOY.md) for the Render walkthrough and the DNS history.
Short version: the Render Blueprint reads `render.yaml`, and Render deploys
`main` only after CI passes (`autoDeployTrigger: checksPass`). The canonical
domain is `sinusoidalhistory.com`; the original subdomain, `.org` and `www`
redirect to it with paths preserved.

## Citing

If you reference this project in writing, please cite:

> Kooi, D. (2026). *Sinusoidal History*. Skylark Creations.
> https://sinusoidalhistory.com
> DOI: [10.5281/zenodo.21998618](https://doi.org/10.5281/zenodo.21998618)

Tagged releases are archived on Zenodo; the DOI above resolves to the
latest archived version (v1.1.0 is the first archived release).

A `CITATION.cff` is included for tools that read it (Zenodo, GitHub's "Cite
this repository" widget, etc.).

For citing the underlying data, see each series' source URL in
`src/data/series.json` or the per-source `.source.md` files in
`public/data/`. Cycle theories cite their named original authors as listed
in `src/data/cycles.json`.

## Non-goals (still deferred)

- No open-ended spectral search. The spectral verdict tests each pairing only
  at the period this site stores for its theory, under a protocol frozen before the results
  (`/methods`, spectral testing). Cross-correlation at varying lags is listed
  there as future work, and wavelets are deliberately excluded.
- No backend or saved server-side configurations — URL state is the share
  mechanism.
- No real-time data updates — annual snapshots are fine; the rebuild
  scripts are explicit and reproducible.
- No user annotations — the curated 14-event historical layer is it.
- No internationalization.

## Contact

Bugs, corrections, or fits you can't defend: open an issue on GitHub or
reach out via Skylark Creations.
