# Daily report — sinusoidal-cycles — 2026-11-29 (Sunday, MT)

## BLUF

**Shipped: /cycles, the site's most-shown page, now sets every line in the site's own type and keeps its phone first screen (I-093 closed, live at d0de4f52).** On production it was still Geist body text with arrows drawn in Arial. Now `check-pass-faces` reads 0 rejected text runs live on /cycles and the four other prose paths, and its 25 arrows draw in Plex at both viewports. The first entry's description has 35 / 38 / 184px to spare at 320 / 360 / 390 (30 / 41 / 181 before). No word changed (323 lines identical). The fix was a layout defect, not text length: the first cycle's name wrapped and left its color bar alone on a line. Codex ran 2 rounds, and 2 of r1's findings were real and fixed before the push. Nothing measures a reader, so encounter is blind. One goal stays open as I-095: the first verdict line is below the 360x560 fold, as it was before.

**P1 picks I-093's last page, /cycles, and the measurement changes what the fix is.** The pass face does not push /cycles below the fold by setting text longer. It wraps the first cycle's NAME onto two lines at 360x560. The name then falls off its color bar's line and leaves the bar alone on a 32px line: the name row goes from 56px to 115px. That is the same defect the 2026-09-26 fix solved for 320 only (`max-[360px]:flex-1`). A probe injected on live production measured the candidates. Extending that fix below sm, plus trimming the phone header spacing, gives the pass face MORE room than the page has today: 39px spare at 320x568 (30 today), 42px at 360x560 (41 today), 188px at 390x664 (181 today). No word moves. The packet is under Recommendation and waits for the manager review. Nothing is committed.

## What changed

- **Shipped (P3, live at d0de4f52): /cycles is set wholly in the site's own type, with its phone first screen re-fitted (I-093, now closed).** The root carries `data-dp="prose"`, so every element inherits Plex Serif; names and labels are in Plex Sans Condensed 600. The name-row fix from 2026-09-26 now runs below 390 (it was below 360), and the phone header is 24px tighter below sm, with a 12px margin under it. Commits: d22b68a (the change, the probes, the checker's default paths, the runner, SCREENS.md), 3accaa5 (the Codex r1 fixes), d0de4f5 (the dispositions), and 370e985 (ledger row I-094). CI ci.yml green on d0de4f5249; `check-deployed-sha-drift --service sinusoidal-history --wait` in-sync, live d0de4f52.
  - **Faces, before → after, live:** `check-pass-faces.mjs https://sinusoidalhistory.com --paths /cycles --expect-root prose` read FAIL on production before (`[data-dp=""]` at both viewports; the 11-28 census counted 83 Geist and 29 Fraunces elements). After, live through `docs/design-pass-2026-11-17/run-cycles-live.mjs`: PASS, 0 of 230 and 0 of 251 text runs rejected on /cycles, and 0 on /methods, /about, /colophon and the 404. The ten ▾ fall back (Cambria Math), because Plex has no ▾.
  - **Arrows, live:** `check-glyph-source --paths "/,/cycles"` 54 of 54 drawn by Plex (the 25 on /cycles at each viewport were Arial on 11-28).
  - **Folds, live:** `check-entry-folds` 13 of 13 at 320x568, 360x560 and 390x664; /cycles 35 / 38 / 184px spare; every other leg unchanged.
  - **Text, live:** `check-rendered-text` diff of the pre-deploy production snapshot against live /cycles: identical, 323 lines. Signed-out GET of /cycles: 200, `data-dp="prose"` once.
  - **Frame read (the review's leg 1), live:** at 360x560 the header, the six-line lede and "See which ones, and how short ↓" are in condensed Plex. Below them "Schlesinger Jr. — liberal/conservative cycle" sits on two lines beside its brown bar, and the tag sits on its own line. The serif description is whole, and "Paired data · US Policy Mood (Stimson)" is the last full line. The verdict line falls just below the fold, as it did before. At 390x664 the whole first entry is on screen, down to "The longer story", with the next entry's name at the fold. The build frames at 320 and 600 read the same way: at 600 every name shares its line with its tag, as before.
  - **The 360-639 band (the review's leg 2):** the HYPOTHESIS held. With the fix at `max-sm:`, the tags that share the name's line went from 8 of 10 to 0 of 10 at 600 (`docs/claims/probe-cycles-band.mjs`, 11 widths). So the fix runs below 390 only. The bar-alone defect appeared at 360 and 375 and nowhere at 389 and up.
  - **Heavy runs (the review's leg 3):** two flag-on builds through `heavy-run --mem 3`, one at a time; the probes and the live read at 1 GB.
  - **Codex:** 2 rounds, gpt-6.2-sol at effort high, read-only, banner workdir checked (`docs/claims/2026-11-29-codex-i093-cycles.md`). r1 on d22b68a, 122,365 tokens, changes requested. Finding 2 (390x490 cut 14px) and finding 3 (taps 1-3px above the header link's padded edge opened the first cycle's page) were both CONFIRMED by measurement and fixed in 3accaa5. Finding 1 (verdict below the 360x560 fold) was refuted as a regression and carried as I-095. r2 on 3accaa5, 73,517 tokens, three LOW findings: two DELIBERATE (one a declared limit) and the probe's null-verdict reading fixed.
  - **Not fixed by this, and why:** the first verdict line at 360x560 and 320x568 (I-095); the flag-off build's tighter margins below sm (unmeasured); and the tap gap under a smaller-than-default browser font (a declared limit).
- **Ledger:** I-093 closed; I-094 minted (the old faces' build-time Google font load, on the review's instruction); I-095 minted (the first verdict line on the phone first screen).
- **Hygiene helper:** dispatched at the start of P3. Its draft is `tmp/hygiene-draft-sinusoidal-cycles-2026-11-29.md` with 0 lines; wait-justification PASS (35 of 102), engineering-zero PASS (0 findings, 0 unreadable).
- P1 prep: `docs/claims/probe-cycles-fold.mjs` and the three reads below.
- Section 0:
  - Primer `docs/cold-starts/2026-11-28.md` read (no 2026-11-29 primer, which is normal after the clean 11-28 close).
  - Listener: 🟢 SSE alive (restart marker 2026-11-29T17:20:52Z, pid 42952, hello, replay 0). The loop is armed by `ScheduleWakeup`, and the three waker rungs were relaunched this session.
  - Codex: GREEN (the kickoff's probe line, 17:26:58Z, execute and write proved).
  - CI: GREEN on 1319c7e425 (`check-ci-status --workflow ci.yml`, exit 0). Drift: UNPROVABLE, live b14e12d1 → head 1319c7e4, 2 changed files, all doc-shaped (`check-deployed-sha-drift --service sinusoidal-history`). Not a stop: the two commits since the live one are the 11-28 close docs.
  - Harness: running 2.1.332 · fleet UNIFORM (28 of 28) · installed 2.1.332 (SAME).
  - Due gates: `0 gate(s) due on/before 2026-11-29` (snapshot `tmp/due-gates-snapshot.json`, taken once this session; 101 ledger items swept).
  - Product-love rotation: no cycle picks this lane today (`check-cycle-rotation`, exit 0), so P3 is the normal P3.
  - Cards: `answered-cards` reads none for this lane.
- Recs yesterday: one, I-093 (the prose pages in the pass faces). Executed for /methods, /about, /colophon and the 404 (live a2cf3a12, P3 048ddfd7, manager review 364d57a2 COMPLETED). Its carry, /cycles, is today's choice.

## Recommendation

### P1 selection packet

- **Outcome + item:** /cycles reads in the site's own type and keeps its phone first screen (I-093, its last page). The user problem is HYPOTHESIS. A reader comes from search to `/cycles`, the site's most-shown page, to find the cycle they have heard about. They see Plex headings over body text in Geist, and arrows in Arial. On a page whose job is to look checked with care, the type looks unfinished.
- **Core-experience link:** the would-tell-a-friend moment is "someone actually checked" (`docs/evangelism-bar.md`). `/cycles` is where a searcher picks their cycle.
- **Evidence:**
  - OBSERVED · `node C:/dev/skylark/sinusoidal-cycles/docs/claims/probe-cycles-fold.mjs` through `heavy-run --mem 1` (three runs, 2026-11-29, 0s queue each) · production /cycles at 320x568, 360x560 and 390x664, with the root switched from `data-dp=""` to `data-dp="prose"` in the page and candidate CSS injected below sm · fold answer = check-entry-folds' `header + ul > li:first-child p`. Limits: it measures one element's bottom, not paint, faces, other legs or how a candidate reads.
    - Controls, both REPRODUCED within 2px: served 30px (320x568) and 41px (360x560) spare, the 11-28 live folds; prose with no CSS 11px spare and CUT 18px, the 11-28 flag-on build.
    - Cause, from the per-block geometry: at 360x560 the first name row is 56px served and 115px in prose. The name starts at y366, not y334, and is 54px (two lines) tall. The h1, rule and lede are identical in both (h1@143+33, lede@201+116, 6 lines, already in dpDisplay through `[data-dp] header > p`). At 320 the name is two lines in both, and the existing `max-[360px]:flex-1` keeps it beside its bar.
    - Candidates (spare px at 320x568 / 360x560 / 390x664): name fix (`flex-1` on the name and `basis-full` on the tag below sm) 11 / 14 / 160 · spacing (root pt-4→pt-2, header mb-4→mb-2, h1 mt-2→mt-1, rule and lede mt-3→mt-2, ul mt-3→mt-2, below sm) 39 / 10 / 188 · **name fix + spacing 39 / 42 / 188** · all four incl. lede and description leading and a 30px h1 58 / 28 / 205.
  - OBSERVED · `node C:/dev/skylark/sinusoidal-cycles/scripts/gsc-read.mjs --start 2026-10-30` (2026-11-29) · page-only · TOTAL 75 impressions, 2 clicks, both on `/`. `/cycles` takes 36 impressions at position 15.4, the most-shown page. Limits: 2-3 days of lag; the page list is truncated at the row limit (the TOTAL is whole); it cannot see a share.
  - OBSERVED · 11-28 production reads (`docs/daily/2026-11-28-prelaunch.md`): /cycles is Geist 83 and Fraunces 29 elements beside the Plex headings, and `check-glyph-source` read its arrows drawn by Arial.
  - MISSING · any real-user reading of /cycles. No client analytics, by standing choice; the bar reads UNMEASURED (`docs/evangelism-bar.md:30`).
- **Prior-day retro finding that bears on this:** Q5 (write a new instrument's claim and blind list before its first Codex round). The probe's header carries both. It is a P1 prep instrument, not a shipped checker, so P3 commits it as evidence beside `probe-methods-fold.mjs` and gives it no Codex round of its own.
- **Revenue (the kickoff's question), the step taken today:** an inventory of what a reader can keep. A cycle page already offers the paired series as CSV, its provenance, and the spectral figure as SVG and PNG (`src/app/(app)/cycles/[id]/page.tsx:644-674`, `src/components/ReusePacket.tsx:51-84`). `/poster` offers all ten as one PNG (`src/components/Poster.tsx:48-84`). What no page offers is the one image a reader came for: one cycle's own curve drawn against its record, as a file to keep or print. That page is `/cycles/<slug>`, in its reuse row beside "CSV ↓". This is a gap, not a demand reading: whether a stranger would pay for it is unmeasured, and the 11-28 query read found 0 named keep-or-reuse queries (a floor over 8% of impressions). Proposed as a later session's candidate, with no David line and no spend. It is not built today.
- **Permission:** lane-owned design work inside the design pass David put live behind `NEXT_PUBLIC_DESIGN_PASS_VARIANT=a` (rollback tested 2026-11-17). No David card names I-093. No word changes, so neither the claims pass nor the markdown mirrors are triggered. If any accessible name or text node changes, it becomes a copy change and gets a Codex claims pass at `-c model_reasoning_effort=high`, banner workdir checked.
- **Next action (improve):** set `/cycles` to `data-dp="prose"`, and re-fit its phone first screen in two parts:
  1. The shape fix. Widen the 2026-09-26 name-row fix from `max-[360px]:` to `max-sm:`, so below sm the name is `flex-1` beside its bar and the period tag is `basis-full`. This removes the defect (a bar alone on its own line) rather than spending margin on it.
  2. The margin. Tighten the phone header: root `pt-4`→`pt-2`, header `mb-4`→`mb-2`, h1 `mt-2`→`mt-1`, rule and lede `mt-3`→`mt-2`, ul `mt-3`→`mt-2`. Each keeps its `sm:` twin, so 640px and up are unchanged.
  Then remove the "NOT /cycles" paragraph from the globals.css comment, update the page's fold comment, and mark /cycles DONE in `docs/SCREENS.md`. The first command is the red read, which FAILs today:

  ```
  node C:/dev/skylark/sinusoidal-cycles/scripts/check-pass-faces.mjs https://sinusoidalhistory.com --paths /cycles --expect-root prose
  ```

- **Acceptance (observable):**
  1. `check-pass-faces.mjs <origin> --paths /cycles --expect-root prose` (PowerShell): FAIL on production before; PASS on the flag-on build, then live.
  2. `check-glyph-source --paths "/,/cycles"` (PowerShell) exits 0: every probed character drawn by an IBM Plex web font, built then live.
  3. `check-entry-folds` 13 of 13 at 320x568, 360x560 and 390x664, built then live. /cycles at about 39 / 42 / 188px spare (the probe's reading). Every other leg keeps its 11-28 value, since only /cycles' markup changes.
  4. `check-rendered-text.mjs` snap before and diff after on /cycles: identical (no word moved).
  5. One run of `docs/design-pass-2026-11-17/run-prose-faces.mjs` with /cycles added, through `heavy-run --mem 3`, in ONE admission.
  6. CI green, the deploy row in sync, and a signed-out GET of `/cycles` carrying `data-dp="prose"`.
- **Delivery and encounter checks:** delivery is the in-sync drift read plus the face, glyph and fold reads on production. Encounter: no instrument sees a reader. The next page-only Search Console read shows whether /cycles is still shown (36 a month, no click yet), so a click-through reading is months away. Reported as unmeasured.
- **USER-FACING: yes.** Paths: `src/app/(app)/cycles/page.tsx` (the `data-dp` value, the name-row and spacing classes below sm), `src/app/globals.css` (comment only, unless the build shows a rule is owed). Internal: `docs/claims/probe-cycles-fold.mjs` (new; the root lint covers `docs/` because `eslint.config.mjs` ignores only `.next`, `out`, `build` and `next-env.d.ts`, so lint it before the push), `docs/design-pass-2026-11-17/run-prose-faces.mjs` (adds /cycles), `docs/SCREENS.md`, `continuity/items.json` via continuity-edit at close. No mirror moves.
- **HYGIENE INPUTS:**
  - (a) due rows not bearing on the choice: none. Read: `dated gates due today` (0 due on/before 2026-11-29; snapshot taken 2026-11-29). I-086, I-087 and I-071 are dated 2026-12-02, I-091 2026-12-16.
  - (b) owed child rows: none. Read: "rows owed to you in skylark-site's ledger" (0 of 855).
  - (c) CROSSED state reads: none. Read: every state read in the kickoff header. Stale-actionable 0 of 9 (7d). missingLinkedCommits swept nothing (0 of 0), which is not a clean read and printed no threshold.

<!-- findings:begin -->
**Corrections to the packet (P3, 2026-11-29).**
- The packet put the name-row fix at `max-sm:`. The manager review's HYPOTHESIS checked out: at `max-sm:` the period tag leaves the name's line from 430 to 639, so the fix runs below 390 instead. The spacing stayed below sm, as the packet had it, after Codex r1 showed that narrowing it to 390 cut a 390x490 screen.
- The packet's header margin (8px) let the header link's tap padding reach 1-3px into the first entry's link (hit-tested). It is 12px, which costs 4px. So the acceptance numbers moved from about 39 / 42 / 188 to 35 / 38 / 184px at 320 / 360 / 390, and the 360x560 reading is now 3px under the old faces' 41.
- The review's "great version" names the first verdict line on the first screen. That is not met at 360x560 or 320x568, and was not met before either (served CUT 27px). It is carried as I-095.
<!-- findings:end -->

## State Appendix

- Codex at P1: 0 calls (probed, declined: nothing to review before P3). At P3: 2 calls (r1, r2).
- The probe ran three times in three light admissions, each admitted after 0s in the queue. Runs 2 and 3 added the per-block geometry, the name-row candidate and the 390x664 rows; the controls reproduced on every run.

### Close

ACTION: COMPLETED · item I-093 · P3 e32fa63f. The manager review (c524e015) read it COMPLETED, with acceptance met and one reporting gap, which is closed below.

- **Frames, build and live (the review's defect 3).** Build frames, taken on the flag-on build of 3accaa5 by `run-prose-faces.mjs`: `tmp/prose-faces/frame-build-cycles-320x568.png`, `-360x560.png`, `-390x664.png`, `-600x800.png`. Live frames, taken on d0de4f52 by `run-cycles-live.mjs`: `tmp/prose-faces/frame-live-cycles-320x568.png`, `-360x560.png`, `-390x664.png`. The build frames match the live ones at 320, 360 and 390. The line breaks are the same: at 320 "Schlesinger Jr. —" / "liberal/conservative cycle" beside the bar, at 360 "Schlesinger Jr. — liberal/conservative" / "cycle" beside the bar, at 390 one line. The fold falls in the same place: after "Paired data · US Policy Mood (Stimson)" at 320 and 360, with the verdict line cut, and after Turchin's name and tag at 390. The 600x800 frame exists for the build only. There, each name shares its line with its tag.
- **Changed since the P3 post:** nothing on the product.
- **Hygiene draft:** 0 lines — 0 accepted · 0 amended · 0 rejected (all inputs none). READ-MUTATED: none, 0 reads guarded. Checks, from the helper: wait-justification PASS (35 of 102 rows carry one, 0 warn); engineering-zero PASS (0 findings, 0 unreadable).
- **Due gates:** `check-due-gates-dispositioned` verdict CLEAR, snapshot CURRENT (taken 2026-11-29), 0 due at Phase 0, 103 rows swept.
- **Ledger delta** (`continuity/items.json`, via continuity-edit, committed in 370e985 and 90d81ae):
  - I-093 closed: /cycles live at d0de4f52, with the live proof on the row.
  - I-094 minted: the old faces' build-time Google font load, read 2026-12-16.
  - I-095 minted: the first verdict line on a phone's first screen, read 2026-12-16.
- **Receipt:** unchanged from P3 e32fa63f.
- **Pending reads, dates kept as they stand:**
  - 2026-12-02: I-086, I-087, I-071.
  - 2026-12-16: I-091, I-094, I-095.
  - About 2027-01-20: the 60-day baseline, with the Search Console keep-or-reuse query read.
- **Codex:** 2 calls today (r1 on d22b68a, 122,365 tokens; r2 on 3accaa5, 73,517 tokens), all gpt-6.2-sol at effort high, read-only, banner checked. Dispositions: `docs/claims/2026-11-29-codex-i093-cycles.md`.
- **Day's record (close-session, 12:13 MT):**
  - **Shipped live:** d0de4f52 (the change is d22b68a + 3accaa5). A reader on /cycles sees every line in IBM Plex, and its arrows draw in Plex, not Arial. The first entry's description is still on a phone's first screen. This was proved live by `run-cycles-live.mjs`: a signed-out GET carrying data-dp="prose", 0 rejected text runs, 54 of 54 arrows in Plex, folds 13 of 13 (/cycles 35 / 38 / 184px), and rendered text identical. Drift reads in-sync. Held commits: none.
  - **Codex r1 on d22b68a** (122,365 tokens): "Changes requested. The Plex migration preserves the copy and accessible names, and the breakpoint utilities apply as intended."
  - **Codex r2 on 3accaa5** (73,517 tokens): "changes requested. `3accaa5` delivers both fixes at the supplied sample points and preserves the `sm:` layout." Its three LOW findings are dispositioned in the claims file.
  - **David cards answered today for this lane:** none.
  - **Engineering zero:** 0 findings, 0 unreadable (`check-engineering-zero --project sinusoidal-cycles`, after the last push).
  - **Orchestrator notes:** P1 review 55739aa3: its band HYPOTHESIS held, so the fix runs below 390, and I-094 was minted. P3 review c524e015: the build frames are now named and compared in this Close. P5 ack 34a4900c: the flag-off margins will not be measured separately (reason in the primer).
  - **Permission classifier:** no action was refused today.
  - processes verified dead: listener 42952 and waker rungs 42256, 12644 and 33460, each stopped by PID after its command line was read and found to name this repo's path; the re-read is quoted in the close-out post. No dev server or Codex process was left running: both flag-on builds' servers were stopped by their runner (`stopped server tree`), and both Codex runs exited 0.
