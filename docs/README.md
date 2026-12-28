# docs/ index

One line for every top-level file and folder in `docs/`. Dated files are records: leave them as they were written. The substrate reads `daily-config.md`, `key-user-flows.md`, `housekeeping-ledger.md`, `daily/` and `cold-starts/` by path, so those stay where they are.

## Read first

1. `cold-starts/<newest date>.md`: the newest primer and its first action.
2. `daily-config.md`: where state lives, the CI and deploy reads, the traffic instruments.
3. `SCREENS.md`: every screen and state, what the design pass changed, and its rollback.
4. `data-pipeline.md`: before changing a CSV, a cycle, a pairing or a period.
5. `rendered-text-gate.md`: before a refactor or a dependency bump.

## Folders

- `answers/`: David's rulings, verbatim and dated (2026-10-03; 2026-10-21, the one-wave ruling for I-061; 2026-11-21).
- `archive/`: retired history docs with no live reader (a superseded fact-check prompt, the blocked round-3 note, the 2026-09-26 journey walk, and `status-history.md`, the README's phase-by-phase status up to Phase 15).
- `claims/`: claims passes and Codex review records for one item each (I-078, I-088, I-089, I-092, I-093, I-096 and others), dated. It also holds eight runnable checkers those passes used (`run-i078.mjs`, `run-i088.mjs`, `run-i103.mjs`, `run-i107.mjs`, `run-curve-file.mjs`, and three `probe-*.mjs`).
- `cold-starts/`: one primer per MT date. The newest is the cold-start entry point; `archive/` inside it holds older primers, listed in its `INDEX.md`.
- `daily/`: the daily report of record, `<MT-date>-prelaunch.md`. The Command Center fetches these by date, so none is moved.
- `design-pass-2026-11-17/`: the 2026-11-17 design pass. It holds the blind-pick record (`blind-pick.md`), the before/after/live/variant captures, and the runnable per-surface checks (`run-*.mjs`, `capture-frames.mjs`). `docs/SCREENS.md` and `AGENTS.md` name some of these runners and the folder, so this folder stays where it is.
- `evidence/`: before/after captures backing one item each (`2026-10-11-i031`, `2026-11-16-i084`, `2026-11-17-i075`, `2026-11-17-i083`).
- `frames/`: dated viewport screenshots from ship verification. Frames from 09-17 to 09-25 are in `frames/archive/2026-09/` with an `INDEX.md`.
- `housekeeping/`: housekeeping-night records (`2026-11-04-inventory.md`, `2026-11-04-claims-pass.md`).
- `journey-walk-2026-11-15/`: the two captures cited by `journey-walk-2026-11-15.md`.
- `specs/`: pre-registered build specs. `spectral-verdict-build-spec.md` is the frozen spectral pre-registration.
- `walks/`: cold-reader walk reports per item (W-00x, I-0xx), with captures in `walks/frames/`.

## Files

- `daily-config.md`: lane config, covering report and primer paths, the CI and deploy reads, the Search Console and crawl instruments, and the leading numbers.
- `key-user-flows.md`: the reader flows that `/journey-walk` walks.
- `error-tracking.md`: why this site has no error tracker, and what covers a broken page instead.
- `release-notes-v1.2.1.md`: the text of the v1.2.1 metadata release (Zenodo, 2026-12). A record.
- `evangelism-bar.md`: the would-tell-a-friend bar and its proving metric (all hypothesis; refresh due 2027-01-08).
- `housekeeping-ledger.md`: small itches noticed but not yet done.
- `how-this-was-made.md`: the build journal, linked from `/colophon`.
- `rendered-text-gate.md`: `scripts/check-rendered-text.mjs`, what it can and cannot see. Read before a refactor or a dependency bump.
- `data-pipeline.md`: the build-script rule and the spectral-verdict manifest sequence. Read before changing a CSV, a cycle, a pairing or a period.
- `SCREENS.md`: every user-facing screen and state, built from the router and walked; the current account of the design pass (live behind `NEXT_PUBLIC_DESIGN_PASS_VARIANT=a`) and its rollback.
- `DESIGN.md`, `PRODUCT.md`: the design pass's direction and its checked product facts, as written on 2026-11-17 before it went live. Records; `SCREENS.md` is current.
- `crawl-reads.jsonl`: series snapshotted by `scripts/crawl-read.mjs --snapshot`.
- `design-canon-review-2026-08-14.md`: the design and usability canon review.
- `journey-walk-2026-08-24.md`, `journey-walk-2026-10-14.md`, `journey-walk-2026-11-15.md`, `journey-walk-2026-12-25-flow-1.md`, `journey-walk-2026-12-28-flow-3.md`: whole-flow journey walks. The 10-14 walk was the evidence for I-049 (closed).
- `fact-check-prompt*.md`, `fact-check-2026-*.md`: external fact-check prompts and reports, rounds 1 to 5. Round 4 is the Phase 11 reference state, and `public/llms.txt` links rounds 1 to 3 by URL.
