<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# JSX whitespace: keep writing `{" "}`

Moved OUT of the block above on 2026-09-26. `next dev` owns everything between its
`nextjs-agent-rules` markers and rewrote them on 2026-09-25, deleting this section. Anything
this repo needs to keep goes below the END marker.

**JSX whitespace hazard (live-verified 2026-08-24):** this Next's compiler strips the edge whitespace of any JSX text node that spans multiple source lines — including a space on the *same line* as an adjacent inline element or `{expression}`. `the {year} reading` rendered as "the 2026reading"; `<em>estimation</em> conventionally` as "estimationconventionally"; the symmetric case (`…anchored to the\n<code>…`) too. Single-line text nodes are safe. Rule when writing prose JSX: at every junction with an inline element or expression, write the space as an explicit `{" "}` (or keep the whole text node on one line). A site-wide sweep landed 2026-08-24; verify new prose against the rendered HTML, not the source.

**On later versions** (16.3.5 on 2026-09-17, 16.4.5 on 2026-11-18, I-085) the same-line hazard did not reproduce in two probes each, and a space at a line break is lost as JSX always loses it. **Keep writing `{" "}`**: it renders one space either way, every existing junction uses it, and it is correct on every version. Re-run the probe on a bump rather than trusting a version's reputation. The re-probe history is in `docs/rendered-text-gate.md` § The JSX whitespace hazard, version by version.

<!-- BEGIN:prose-mirror-invariant -->
# CI, the commit hook, and where the traffic numbers come from (since 2026-09-16)

`.github/workflows/ci.yml` runs a dependency audit (`npm audit --omit=dev
--audit-level=critical`, before `npm ci`), then lint, typecheck, test and build, on every
push and PR to `main`. **Since 2026-10-05 Render deploys only after CI passes** (`autoDeployTrigger:
checksPass`, I-026; read it with `scripts/read-render-deploy-trigger.mjs`, exit 0). The Render
service is named `sinusoidal-history`, not the lane slug: `check-deployed-sha-drift --service
sinusoidal-history` (`--service sinusoidal-cycles` matches nothing). A red
run therefore holds the deploy: a push is not live until its CI is green AND its deploy row
reads live, so read both before calling a ship delivered. Run only the gate you touched
locally and let CI be the full battery.

**Test files are excluded from the BUILD tsconfig, and that is deliberate** (2026-09-17, with
the 16.3.5 bump). This Next type-checks whatever is in scope during `next build`, and test files
import vitest, a devDependency a production install can prune — so `tsconfig.json` excludes
`**/*.test.ts(x)` and `vitest.config.mts`. They are still type-checked: `npm run typecheck` runs
`tsconfig.test.json`, which puts them back, and CI runs that script. If you add a test and want
tsc to see it, run `npm run typecheck`, not `npx tsc --noEmit`.

Portfolio operating principles (product-first 80/20, the validation gate, founder-distribution)
are canonical in `../skylark-site/docs/skylark-operating-principles.md` — this repo does not
restate them.

`.githooks/pre-commit` runs `scripts/check-staged-secrets.mjs`, a **byte-exact copy** of
skylark-site's scanner — refresh it by re-copying that file, never by editing this one.
`npm install` arms it via `prepare` (`core.hooksPath`). `.gitattributes` pins
`.githooks/*` to LF, because a CRLF shebang silently disables the hook on a fresh clone.

**Traffic questions have three instruments, and they answer different questions.**
`scripts/gsc-read.mjs --start <YYYY-MM-DD>` (tier-1) reads Search Console per page:
impressions, clicks, position — who was *shown* the site. `scripts/crawl-read.mjs`
(tier-2, monthly) reads Render request logs: who *crawls* it. From the 2026-12-06
deploy, a cookie-free PostHog page-view counter (`src/lib/analytics.ts`, project 454749, app
`sinusoidal-cycles`) counts browser page loads: `$pageview` plus the SDK's `$pageleave`, no
storage, a new id per page load (so no returning-visitor reads), cycle pages counted per
slug, `/embed` never sends. It runs only on `https://sinusoidalhistory.com` in a production
build with `NEXT_PUBLIC_POSTHOG_TOKEN_454749` set, never under `navigator.webdriver`, DNT or
GPC. **Browser scripts in `scripts/`, `docs/claims/` and `docs/design-pass-2026-11-17/` import
Playwright from `scripts/lib/no-analytics-playwright.mjs`, never from `playwright`** (it
aborts `*.posthog.com` and `/ingest/*` on every context it opens;
`src/lib/noAnalyticsPlaywright.test.ts` holds those three folders to the import;
`node scripts/lib/no-analytics-playwright.mjs --selftest` shows the block firing). A
non-automated check against production must put `?synthetic=1` on EVERY page it loads (a
new document starts unlabelled), and readers filter labelled events out. The privacy text
on `/colophon#privacy` (and its mirror) states what is sent: change it in the same commit
as the counter. **Never take a click total
from a query-grouped read** — Search Console anonymizes low-volume queries and their
clicks vanish with the rows; page-only grouping is the one whose totals are whole.

**The rendered-text gate** (`scripts/check-rendered-text.mjs` snap/diff, run before a refactor or a dependency bump) lives in `docs/rendered-text-gate.md`. Read it first: it is BLIND to everything `Viz` renders client-side (the whole home chart), and `diff` is an ORDER gate, so a re-order goes RED and the line multiset is the proof.

# Keep prose mirrors in sync

Three React prose pages have plain-markdown mirrors that LLM crawlers and external agents fetch directly:

- `src/app/(app)/about/page.tsx` ↔ `public/about.md`
- `src/app/(app)/methods/page.tsx` ↔ `public/methods.md`
- `src/app/(app)/colophon/page.tsx` ↔ `public/colophon.md`

When you edit one, edit the other in the same commit. Do not assume one is canonical. The Phase 7.2 commit fixed three drift incidents at once because earlier rounds had only updated one side. Likewise, when a finding from a fact-check or audit applies to per-series provenance (e.g., Project Mars 2010 = 0), update both `/methods` *and* the relevant `public/data/<slug>.source.md`.

`public/llms.txt` is a third surface that summarises both prose and data; if cycle/series counts or stability state change, sweep it too.
<!-- END:prose-mirror-invariant -->

<!-- BEGIN:new-cycle-checklist -->
# Adding or renaming a cycle, and the one-period / no-present-position rule (I-061)

Since Phase 12, most per-cycle surfaces derive from `src/data/cycles.json` and need no edit when a cycle is added:

- `/cycles/<slug>` and its metadata, OG card, and JSON-LD (`generateStaticParams` over `cycles`)
- the `/cycles` index, the `/about` list, the sitemap entry, the poster and chart rows
- the two live `/api/v1/*` endpoints, cycles and series (Phase 13 — they map over `cycles.json`/`series.json` at request/build time). `/state/<year>` and `/api/v1/state` were retired 2026-10-21 (I-061, David): `/state/*` redirects permanently (308) to `/cycles`, the API answers 410.

**One period per cycle, no present position (I-061, David 2026-10-21: "one wave per cycle, stop at today, retire the yearly state pages").** Every surface that draws a cycle samples through `sampleDrawnPeriod` in `src/lib/cycleMath.ts`: one period centred on the stored reference peak, cut at the current year. No surface says where the present (or any chosen year) sits on a cycle: no phase word, gauge, now-line, now-dot or "where 2026 sits" sentence. The phase classifier was deleted with them. Rationale prose that discusses years outside the drawn period says so ("would put", "repeated back"); the cos-math audit below still applies to those years.

Two surfaces are **hand-written** and will silently go stale:

- `public/llms.txt` — the "Per-cycle pages" bullet list, plus the ascending-period ordering in the intro
- `public/about.md` — the mirror needs a new `### <name>` block *and* its `- **Page:**` line (see the prose-mirror rule above)

**Claim pages (since 2026-10-15).** An optional `question` on a cycle in `cycles.json` (Kondratiev, Turchin, Dalio and Strauss-Howe today) makes its page answer that question: the title and FAQPage are built in `src/lib/cycleRoutes.ts`, the H1 in `src/app/(app)/cycles/[id]/page.tsx`, and the answer, its description and its source line, written per cycle since 2026-12-24, in `src/lib/claimQuestion.ts`; `src/components/ClaimLinks.tsx` links every claim page by its question from `/cycles`, `/about` (mirrored by hand in `public/about.md`) and every other cycle page; the verdict box moves ABOVE the curve carrying `#not-evidence` (what the drawing is; no position since I-061). A new claim page adds no route and needs no sitemap edit, but `check-holds-up-line` compares its title, H1, answer, descriptions, FAQ, `#not-evidence` and reason paragraphs word for word, and nothing else on the page (its claim legs refuse a verdict form they do not state), `seriesOverlay.test.ts` pins its verdict-first order, and `public/llms.txt` names the question by hand.

Renaming a cycle's `id` changes its URL. Slugs are the id with underscores swapped for hyphens (`strauss_howe` → `/cycles/strauss-howe`), so an id change is a redirect-worthy URL change, not a cosmetic edit.
<!-- END:new-cycle-checklist -->

<!-- BEGIN:cycle-rationale-math-rule -->
# Run the cos-math audit before shipping cycle-rationale prose

Any prose claim that names a year and asserts where a cycle sits at that year (peak, trough, rising arm, "+0.15", etc.) must be verified against `cos(2π · (year - reference_peak_year) / period_years)` before being shipped. This is enforced by:

```bash
python scripts/audit_cycle_rationales.py
```

Read every row alongside the rationale prose. The Strauss-Howe round-4 finding ("2020 is a trough" — wrong, cos ≈ +0.15 rising arm) and the Turchin internal-sweep finding (parenthetical sequence at cos ≈ −0.81, not peaks) both survived three earlier fact-check rounds because nobody did the arithmetic. Don't be the next round.
<!-- END:cycle-rationale-math-rule -->

<!-- BEGIN:data-pipeline-pointer -->
# Data pipeline and the spectral-verdict invariant: read `docs/data-pipeline.md` first

Adding or refreshing a CSV in `public/data/`, adding a cycle, changing a pairing or a `period_years`: read `docs/data-pipeline.md` before you start. It holds two rules moved there whole on 2026-11-04: every derived series gets a committed `scripts/build_<slug>.py`, and **the spectral verdict is manifested** (`scripts/spectral_verdict.py` aborts on a manifest mismatch; never hand-edit `public/data/spectral/`). This is the "AGENTS.md invariant" that the script's abort message names; `testedSeries.test.ts` cites AGENTS.md for the same rule.
<!-- END:data-pipeline-pointer -->

# Changed a page's words? Stamp its date

`src/app/sitemap.ts` gives each page the day its words last changed, read from
`src/data/pageChanges.json`. `src/lib/pageChanges.test.ts` renders every listed page and goes red
when a page's words move and its date does not. Run `node scripts/stamp-page-dates.mjs` on the day
you ship and commit the JSON with the change. Never edit the JSON by hand (the seal covers the
date, so that goes red too), and never read the date from the clock or the build. A new page in
the sitemap needs a line in that test's page list.

**After a revert, name the pages it changed back:** `node scripts/stamp-page-dates.mjs /cycles/dalio`.
The old words return with their old stamp, so the test stays green while the date is wrong. What
else it cannot see is in the test's header.

# The design-pass flag: two builds of one site

`NEXT_PUBLIC_DESIGN_PASS_VARIANT=a` switches on the 2026-11-17 design pass (`src/lib/designPass.ts`): the self-hosted Plex faces, the recorder-sheet home screen, the restyled cycle pages, 404, error screen and poster. Unset, the site builds as it was before the pass. The value is inlined at build time, so changing it needs a rebuild. Production has it on (I-087: a signed-out GET of `/` carries `data-design-variant="a"`). CI builds with it OFF, so the flag-on build is checked only by a local flag-on build and the live reads. What the pass covers, and the rollback, are in `docs/SCREENS.md`. The faces check is `scripts/check-pass-faces.mjs`, and the per-surface runners live in `docs/design-pass-2026-11-17/` (e.g. `run-poster.mjs --origin <url>`).
