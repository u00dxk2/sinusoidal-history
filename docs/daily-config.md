---
project: sinusoidal-cycles
repoPath: C:\dev\skylark\sinusoidal-cycles
liveUrl: https://sinusoidalhistory.com
reportPath: docs/daily/<MT-date>-prelaunch.md
primerPath: docs/cold-starts/<MT-date>.md
primerOffset: 0
---

<!-- primer convention, declared 2026-09-16 because check-next-primer-exists.mjs read
     this lane as UNRESOLVABLE (no PRIMER_CONVENTIONS row, no primary cold-starts entry
     in REPORT_CONFIGS). Corrected 2026-12-23: a primer is named for the MT date it is
     WRITTEN, and its "First action" section is headed with the next day's date, i.e.
     offset = filename date − write date = 0. Evidence: docs/cold-starts/2026-12-13.md was
     closed on 12-13 and its first action is headed 2026-12-14. Files dated up to
     2026-09-29 were named for the next day (docs/cold-starts/archive/2026-09-09.md was
     written 09-08), which is what the old value, +1, recorded; the 2026-09-30 file was begun
     on 09-29 and closed on 09-30. No script in this repo reads this key. -->


# Daily config — sinusoidal-cycles (Sinusoidal History)

Created 2026-08-15 (P2 continuity). Two skills looked for this file earlier the
same day and fell back by guess: `/listen` step 1 (resolving the bus slug — it
guessed from the directory name and happened to be right) and `/daily` step 0.10
(looking for "yesterday's report"). Both now resolve from here.

## Where this project's state actually lives

There is **no `docs/daily-reports/`**. Do not go looking for one.

| What | Where |
|---|---|
| Daily report of record (rail days, since 2026-09-16) | `docs/daily/<MT-date>-prelaunch.md` — this repo is **public**: write it for a stranger (no personal emails, no board-card text) |
| Cold-start primer | `docs/cold-starts/<MT-date>.md` — multi-session, each close-out appends a section |
| Ship log | `docs/daily/<MT-date>-prelaunch.md` (the "What changed" section) + `continuity/items.json` notes. `CHANGELOG.md` is history up to 2026-10-11 and is no longer updated (retired 2026-11-04). |
| Tracked items + known patterns | `continuity/items.json` |
| Narrative record across sessions | agent memory (`MEMORY.md` index) |

For step 0.10 ("re-read yesterday's Recommendations"), read the `## Recommendation`
block of yesterday's `docs/daily/` report. On a day with no report, use the
**"Tomorrow's first action"** list in the newest `docs/cold-starts/` section instead.

`C:\dev\skylark\sinusoidal-history` is a directory **junction** to this checkout, not a
second lane. The fleet roster reads the lane through that alias.

## CI (since 2026-09-16) — and the part that still bites

`.github/workflows/ci.yml` runs lint, typecheck, test and build on every push and PR
to `main`. Read it for a commit with:

```powershell
node C:/dev/skylark/skylark-site/scripts/check-ci-status.mjs --repo-dir C:/dev/skylark/sinusoidal-cycles --workflow ci.yml
```

**Since 2026-10-05 Render deploys only after CI passes** (`autoDeployTrigger: checksPass`,
set by the orchestrator on David's approval; I-026). Re-read it with
`node scripts/read-render-deploy-trigger.mjs` (exit 0 = checksPass, 3 = anything else). A
red CI run now holds the deploy rather than shipping behind it, so a push is delivered only
when its CI is green AND its deploy row reads live. Locally, run only the gate you touched
and let CI be the full gate (fleet capacity rule: heavy jobs one at a time).

A `pre-commit` hook (`.githooks/`, armed by `npm install`'s `prepare`) runs the
vendored secret scanner on every commit. Refresh `scripts/check-staged-secrets.mjs` by
copying skylark-site's file byte-exact, never by editing it here.

The other half of the CI-truth pair (R-2, 2026-08-15) still applies, because any
lane can post a SHA it never pushed:

```powershell
node ../skylark-site/scripts/check-posted-unpushed.mjs --project sinusoidal-cycles
```

Flags task-completes citing commits absent from origin >3h; exit 3 = findings.

**Section 0's deploy-drift read** needs the Render service name, which is NOT the slug:

```powershell
node ../skylark-site/scripts/check-deployed-sha-drift.mjs --service sinusoidal-history
```

Since the trigger moved to checksPass (2026-10-05) it judges this service directly
(`srv-d7mcat7lk1mc73bidim0`; first read: in-sync, live 7eb39bff = head). Before that it
printed NOT-APPLICABLE-BY-REGISTRY for a commit-trigger service.
`--service sinusoidal-cycles` matches nothing (2026-09-29).

## The instruments

**Tier-1 (since 2026-09-16, orchestrator-approved): organic clicks by page**, read
through the portfolio's Search Console client. The lane was wired into
`GSC_PROPERTIES` as `sc-domain:sinusoidalhistory.com` by skylark-site `ae4e4460f`,
so this no longer needs David at the pane:

```powershell
Set-Location C:\dev\skylark\sinusoidal-cycles
node scripts/gsc-read.mjs --start 2026-09-10      # totals + per-page, WHOLE
```

`gsc-read.mjs` groups by **page only**, which is the one grouping whose click totals are
whole. For the **query list**, use the portfolio worklist, and never take a click total
from it: any query grouping drops the rows Search Console anonymizes, and their clicks
go with them.

```powershell
doppler run --project skylark-site --config dev_personal -- node ../skylark-site/scripts/gsc-demand-worklist.mjs --projects sinusoidal-cycles --days 28 --min-impressions 1 --position-gt 0
```

Search Console lags **~3 days**, so a read today cannot see the last 2-3 days. Its days
are Pacific time, so label ship dates in MT and say which bucket a ship day fell in.

**When did Google last fetch a page?** `scripts/read-google-last-crawl.mjs` (since 2026-12-29, W-008;
run it under the same `doppler run` prefix) asks Search Console for the five pages rewritten in
December 2026 and says whether the last crawl is later than each page's live time.

**Tier-2, monthly coverage check: `scripts/crawl-read.mjs`.** It reads Render's HTTP
request logs and answers who *crawls* the site; it can never see impressions, queries,
position or clicks. It does not see page loads by people as such; that is the
page-view counter below.

```powershell
$env:RENDER_API_KEY = [System.Environment]::GetEnvironmentVariable('RENDER_API_KEY','User')
node scripts/crawl-read.mjs --days 7 --snapshot
```

**Always pass `--snapshot`** on a real read. Render serves only a trailing log
window, so an un-snapshotted finding stops being checkable once the window rolls
past it; `docs/crawl-reads.jsonl` is the series that survives, and it is what the
next read diffs against.

**`--files`** (since 2026-12-28) reads only the figure files (`/cycles/<slug>/curve.svg`) and share
cards (`/og?cycle=<id>`) and splits them by who asked, in under a minute. Fetch one of each with
curl first: `RESULT: READ` needs both. It writes no snapshot.

Two standing cautions on its output:

- `browser-ish` and `unknown (no UA)` are **UA-shape buckets, not humans.** Never
  report them as an audience read without IP-range verification.
- A Google zero is real, not a dead probe — `--selfcheck` unit-asserts the
  `Googlebot` / `Google-Extended` branches, and the buckets sum to the raw line
  count. Cite that positive control when the zero rides a claim.

**The page-view counter (since the 2026-12-06 deploy).** Cookie-free PostHog, project 454749,
app `sinusoidal-cycles`: `$pageview` and `$pageleave` only (`src/lib/analytics.ts`; AGENTS.md
has the rules for scripts that load production). Read it with skylark-site's
`scripts/posthog-hogql-read.mjs --key-env POSTHOG_READ_API_KEY --project 454749`. Two cautions:

- **A query-only change sends no `$pageview`.** The counter's `history_change` mode counts path
  changes only, so a zoom (`?range=`) or an opened cycle (`?focus=`) on the home page sends
  nothing when it happens (read 2026-12-23, I-110).
- **An unlabelled row is not proof of a person.** Between 03:17 and 11:17 UTC on 2026-12-19,
  eight loads of one URL arrived 68 to 69 minutes apart from rotating systems, none with a page-leave.

## The two leading product numbers (declared 2026-09-25, I-004)

Both are **secondary to the organic-clicks north star, not a replacement for it.** They
were chosen when the site carried no analytics. The page-view counter now counts some
arrivals (not `/embed`, not browsers that report themselves automated, not readers who send Do
Not Track or Global Privacy Control), but it cannot see comprehension. So these two still measure
the page itself: whether it puts its answer on the first screen. Both are read at **390x664**, the real visible area of an iPhone 14 in
Safari (`scripts/measure-fold.mjs` explains why not 844).

1. **Entry-page legs that answer on the first screen, out of the roster walked.** The
   denominator is the wrapper's leg count (13 today: `/`, `/cycles`, `/methods`, and one
   `/cycles/<slug>` per cycle in `src/data/cycles.json`), never a hand count. Each leg's
   question and selector are in the table at the top of the script.

   ```powershell
   node scripts/check-entry-folds.mjs
   ```

   **Latest value on record: 13 of 13 at 390x664, 360x560 and 320x568** — production,
   2026-12-13, on 2c29f363 (I-113's notes). The spare-pixel figures below are the 2026-09-25/26
   readings, kept as history: the design pass moved them (`docs/SCREENS.md` has later ones).

   **2026-09-25: 13 of 13** — production, ~8:20 AM MT, after `27ec7df`.
   The first run, before `5838ca8`, read 11 of 13 (`/cycles/turchin` cut 37px,
   `/cycles/turchin-fathers-sons` had no answer). Thinnest leg at 390x664: `/`, 72px.

   Read the smaller phones too, with `--width 360 --height 560` and
   `--width 320 --height 568`. **At 360x560: 13 of 13** (was 2 of 13 that morning;
   thinnest `/` at 4px, `/cycles/turchin` 12px, `/methods` 13px). **At 320x568: 13 of
   13** — production, 2026-09-26 ~10:32 AM MT, after `4c1228e` (was 10 of 13 that
   morning, 1 of 13 on 2026-09-24); thinnest `/` and `/cycles/turchin` at 12px,
   `/methods` 25px, `/cycles` 30px. Every edit behind it is `max-[360px]:` (width < 360),
   so 360 and up did not move.

2. **Home-page cycle curves inside the first screen, out of ten.** The rows are stacked,
   so the last row clearing the fold means all ten do; the `/` leg above measures the
   last row (`[data-overview-id="turchin_fathers_sons"] svg`).

   **10 of 10** in the 2026-09-25 production run, 72px spare; the `/` leg read OK again on 2026-12-13. It was
   1 of 10 before `57ca745` (2026-09-22); 320x568 and 360x560 fit since `be29b3a`
   (2026-09-24, 12px and 4px spare).

## Prose invariants that will silently break

See `AGENTS.md` for the full set. The three that catch people:

- The three prose pages have plain-markdown mirrors (`public/about.md`,
  `methods.md`, `colophon.md`) — **edit both sides in the same commit.**
- Adding a cycle auto-updates most surfaces, but **`public/llms.txt`'s per-cycle
  list and `public/about.md`'s mirror block are hand-written** and go stale silently.
- Any prose naming a year and a cycle's phase must clear
  `python scripts/audit_cycle_rationales.py` first.
