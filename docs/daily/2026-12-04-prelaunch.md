# Daily report — sinusoidal-cycles — 2026-12-04 (Friday, MT)

## BLUF

**Shipped: every poster row description now reads whole (I-104, closed; live at e3d1a46, the change is c54d2f4).** On /poster, and in the PNG its Download button saves, each of the ten cycle descriptions used to stop mid-word after about 87 characters. Now each wraps onto 2 to 4 lines, with no word changed. The PNG grew from 2400x3174 to 2400x3962. Proof on production: `run-poster.mjs --origin https://sinusoidalhistory.com` read "10 of 10 clipped" before and "0 of 10, hidden 0 -> ok" at 1280 and 390 after, RESULT: PASS. The check itself was rebuilt: it used to count a CSS class and would have read "0 of 0" after the fix, so it now measures each description's box and was shown to fail first (10 of 10 clipped on the old site; hidden 10 with CSS injected on the new one). Three read-only Codex rounds shaped the runner; CI green, deploy in sync. Nobody is measured seeing it (no client analytics).

**P1 picked I-104, the poster's cut row descriptions (pulled forward from 12-10).** On production today every row description on /poster, and in the PNG its button saves, stops mid-word after about 87 characters with an ellipsis, 10 of 10 rows at both 1280 and 390. A reader who prints or keeps the poster gets ten half-sentences. The kickoff offered two lines (line-clamp-2) or poster-length copy. Measured against the live PNG, two lines still cut 9 of 10 (only Strauss-Howe, 170 characters, fits in about 175), and three lines still cut Dalio (283) and Turchin (297). The recommendation is a third option: let each description wrap whole, with no clamp. No word changes, so no claims pass is owed, and the sheet has no fixed height (`minHeight: 800`). The cost is a taller poster, about 2 to 3 lines per row. One instrument fix goes with it: `run-poster.mjs` counts cut rows by the `.truncate` class, so it would read "0 of 0" after any fix that removes the class. P3 has to judge clipping by geometry instead. The manager review approved it (bus f345462b) with four sharpenings, each answered above.

## What changed

- **Shipped (P3, live at e3d1a46): poster row descriptions wrap whole (I-104, closed).**
  - **Commits:** c54d2f4 is the change (`src/components/Poster.tsx`: `truncate` removed from the description; `run-poster.mjs`: the geometry `clipped` leg; I-104's closeWhen and readCommand rewritten, manager item 1). b67b61c, ede90e4 and e3d1a46 are the runner fixes from Codex r1-r3. Pushed 8d60eae..e3d1a46.
  - **The check, red first:** the new leg finds each description by structure (`h3 + p`), wants one per cycle in cycles.json, and fails on a box that overflows either way (manager item 2) or one hidden by `visibility`/zero `opacity`. On production before the change: "10 of 10 row descriptions clipped", `clipped` FAIL, RESULT: FAIL. With `--inject-css "h3 + p { visibility: hidden }"`: hidden 10, FAIL (on the old site) and RESULT: RED-ARM, exit 1 (on the fixed site).
  - **Flag-on build (heavy-run, held 6m31s, peak 2320 MB):** 0 of 10 clipped at 1280 and 390; textContent identical (3516 chars at each); faces 0 off-face of 144; PNG 2400x3962, read by eye (every description whole, Plex Serif, nothing overlapping); folds 13 of 13 at 320/360/390 (perez and modelski still 0px at 320).
  - **Manager item 3 (strip alignment):** measured in the PNG; the strips stay vertically centred on purpose, beside the description each one summarises. Top-aligned would sit each strip beside the name, with an empty gap under it in the 3-4 line rows.
  - **Flag off:** judged by inspection. The class change is not under the flag, so the same wrap applies; no flag-off build was run.
  - **Codex** (gpt-6.2-sol, medium, `--sandbox read-only`, banner workdir `C:\dev\skylark\sinusoidal-cycles` checked each round):
    - r1 on c54d2f4: MEDIUM a visibility filter let an unrelated `h3 + p` refill the count (PLAUSIBLE, fixed b67b61c); MEDIUM `visibility:hidden` passed (PLAUSIBLE, fixed b67b61c); LOW the 1px tolerance (DELIBERATE: scroll and client sizes round separately).
    - r2 on b67b61c: MEDIUM `--inject-css` could end PASS and overwrite evidence (CONFIRMED, fixed ede90e4); MEDIUM `filter: opacity(0)` passes (CONFIRMED as a limit: the same class a second time, so per portable rule 2 the header now claims only visibility and zero opacity, and other paint is the eye-read's job); LOW missing flag values accepted (fixed, RESULT: USAGE exit 2); LOW stale wording (fixed).
    - r3 on ede90e4: five findings, all on the red-arm option. Its third round, so it narrowed: `--inject-css` is refused on a build run (closes the shared "before" files and the port-refusal FAIL), and the CSS is echoed as one JSON string (closes a pass-looking comment line). CSS starting with `--` stays refused (DELIBERATE, fails closed). I-104's readCommand names "hidden N" as open. e3d1a46 holds these and was **not** reviewed again: refusals and wording only.
  - **Delivery:** CI ci.yml GREEN on e3d1a46d8a (`check-ci-status --sha … --wait`). `check-deployed-sha-drift --service sinusoidal-history --wait`: in-sync, live e3d1a46d = head.
  - **After, on production** (`run-poster.mjs --origin https://sinusoidalhistory.com`, held 3m02s): "clipped live 390: 0 of 10 (want 0 of 10), hidden 0 -> ok" and the same at 1280; faces PASS; PNG 2400x3962, byte-identical to the build PNG read by eye (sha256 65b9309c46192973…); folds 13 of 13 at all three sizes; RESULT: PASS.
  - **Hygiene helper:** dispatched at P3 start. Its draft `tmp/hygiene-draft-sinusoidal-cycles-2026-12-04.md` has 0 drafted lines. check-wait-justification PASS (112 swept, 41 in scope, no expired until); engineering zero PASS (0 findings; no Sentry project is registered for this lane, so that zero searched none).
  - Receipt: USER-VISIBLE: every row description on /poster and in the PNG its Download button saves now reads whole on 2-4 lines instead of stopping mid-word after ~87 characters — c54d2f4 [proof: production run-poster --origin "10 of 10 row descriptions clipped" before → "0 of 10 (want 0 of 10), hidden 0 -> ok" at 1280 and 390 after, PNG 2400x3174 → 2400x3962; live e3d1a46d = head, check-deployed-sha-drift in-sync] [coverage: Search Console page-only · last good read 2026-12-04 · founder+test excluded no] [exposure: blind — no client analytics or download count by standing choice; Search Console shows impressions, never a view or a download · bug row I-087]
- P1 (earlier today): the selection below.
- Red read, taken on production through heavy-run (`poster-pass`, 1 slot, held 2m26s, peak 879 MB): `run-poster.mjs --origin https://sinusoidalhistory.com` printed `10 of 10 truncate rows cut` at 1280x900 and at 390x664 (3516 chars at each). Faces PASS (0 off-face of 144 runs at each viewport), PNG 2400x3174 read by eye, folds 13 of 13 at 320, 360 and 390 (perez and modelski 0px at 320). RESULT: PASS. Read once, this is I-104's own open state.

<!-- findings:begin -->
- Two lines does not fix I-104. In the live PNG a description holds about 87 characters on one line. The ten descriptions run 170 to 297 characters (`src/data/cycles.json` `short_description`), so line-clamp-2 would leave 9 of 10 cut and line-clamp-3 would leave 2 of 10 cut.
- `run-poster.mjs` (lines 95-98, 204-206) finds cut rows by the `.truncate` class, not by geometry. Any fix that drops the class reads "0 of 0 cut" whether or not text is clipped: a pass for the wrong reason (portable rule 1). The P3 change has to make the runner judge each description's box (scrollWidth/scrollHeight against client size) and be red-armed on today's tree.
- Codex returned findings on the red-arm option in three straight rounds. Each was real, and the third round's narrowing (live-only, one-line echo) is what ended it. The general lesson: a test-only flag on a measurement script is new attack surface on the evidence. Scope it to the one mode that needs it from the start.
- Recurrence of a 12-03 slip: the first drift call used `--service sinusoidal-cycles` and matched nothing. The service is `sinusoidal-history` (render.yaml:3, daily-config.md:78, and lane memory). It cost one call.
<!-- findings:end -->

- Section 0:
  - Primer: `docs/cold-starts/2026-12-03.md` (no 12-04 file). Its first action ran: `0 gate(s) due on/before 2026-12-04` (112 ledger items swept, `tmp/due-gates-snapshot.json`, taken once).
  - Listener: 🟢 SSE alive (the SessionStart hook relaunched it, restart 2026-12-04T16:12:59Z, pid 39008, hello, replay 0). The loop is armed by `ScheduleWakeup`. All three waker rungs ran; rank 1 fired a wake-shorten for this kickoff and was relaunched.
  - Codex: GREEN, from the kickoff's probe line (16:12:33Z, execute and write proved).
  - CI: GREEN on 8d60eae949 (`check-ci-status --workflow ci.yml`, exit 0). Drift: in-sync, live 8d60eae9 = head (`check-deployed-sha-drift --service sinusoidal-history`).
  - Harness: running 2.1.336 · fleet UNIFORM (28 of 28) · installed 2.1.336 (SAME). Record moved 2.1.277 → 2.1.336 (CHANGED, a note only).
  - Product-love rotation: no cycle picks this lane (`check-cycle-rotation`, exit 0).
  - Cards: `answered-cards` reads 0 lane cards and 2 portfolio-wide riders (PostHog read key; ElevenLabs downgrade). Neither binds this lane.
  - Overnight restart: the only worktree is the main checkout at 8d60eae, clean. Branches intact.
- Recs yesterday: one, the I-102 packet. Executed, live at 9128b315 (I-102 closed).
- Prior-day retro findings (4 on discipline, 2 carried): the carried Q4 finding IS today's choice (I-104). The carried Q6 note ("any copy or face change to the title re-reads the PNG by eye") applies at P3: this change touches row text layout, not the title, but the PNG is still read by eye.

## Recommendation

### P1 selection packet

- **Outcome + item:** I-104, every poster row description shown whole. The user problem is a HYPOTHESIS: "the poster I'd print tells me half of each cycle and stops mid-word."
- **Evidence:**
  - OBSERVED · `run-poster.mjs --origin https://sinusoidalhistory.com`, production, 2026-12-04, 1280x900 and 390x664: `10 of 10 truncate rows cut` at each. The row's own open state.
  - OBSERVED · the saved live PNG (2400x3174), read by eye: each description is one line ending in "…", cut after about 87 characters ("…the group cohesion th…", "…global war → world power → delegiti…").
  - OBSERVED, from the source · `src/components/Poster.tsx:217-222`: the description is `max-w-[640px] truncate` at 13px in a `col-span-6` column. The sheet is `width: 1200, minHeight: 800` (line 105), with no fixed height, so it grows with its content.
  - OBSERVED, from the data · `short_description` lengths 170, 184, 200, 202, 222, 223, 235, 249, 283, 297. At ~87 characters a line: whole text needs 2 to 4 lines; a 2-line clamp cuts 9 of 10; a 3-line clamp cuts 2 of 10. (The per-line count is read off one PNG; P3 measures the real wrap.)
  - OBSERVED · Search Console page-only, 2026-11-04 to 2026-12-04 (`gsc-read.mjs --start 2026-11-04`, read today): 78 impressions, 2 clicks, both on `/`. No /poster row in the listed pages (the list is truncated at the route's limit; the total is whole).
  - MISSING · any reader's reaction, any poster download or print (no client analytics, by standing choice). `docs/evangelism-evidence.md` does not exist.
- **Permission:** lane-owned layout change inside the live design pass (I-087). No word changes, so no claims pass is owed. The alternative the kickoff named, poster-length copy, would change words on a public surface and owe a claims pass; it is not chosen. A Codex code review on the diff (portable rule 3, public surface).
- **Next action (improve):** in `PosterRow`, replace `truncate` on the description with normal wrapping (whole text, no clamp), keeping `max-w-[640px]` and `leading-snug`. Change `run-poster.mjs` to judge clipping by each description's geometry, not the class, and red-arm it on today's tree (it must read 10 of 10 clipped before the change). First command, the red read already taken:

  ```
  node C:/dev/skylark/skylark-site/scripts/heavy-run.mjs --label poster-pass --mem 3 -- node C:/dev/skylark/sinusoidal-cycles/docs/design-pass-2026-11-17/run-poster.mjs --origin https://sinusoidalhistory.com
  ```

- **Acceptance:**
  1. The geometry-based runner reads 10 of 10 clipped on production today (red arm), then 0 of 10 on a flag-on build and on production.
  2. The sheet's text content is identical before and after (3516 chars at each viewport); no word changes.
  3. The saved PNG, read by eye, shows every description whole, in the Plex faces, with no row overlapping its strip. Its new height is recorded (it is 2400x3174 today).
  4. Faces: `check-pass-faces --expect-root poster` 0 off-face at both viewports.
  5. Folds: the 13 entry pages are untouched (the change is inside `PosterRow`); 13 of 13 at 320, 360 and 390, perez and modelski still 0px at 320.
  6. Flag off: the same wrap applies (this is a layout fix, not a pass style), and the poster still renders. Stated in the diff so the reviewer can check it.
  7. Codex review with dispositions, CI green, drift in-sync, I-104 closed with the live read.
- **Delivery and encounter:** production reads after the deploy (`run-poster.mjs --origin`, drift). Encounter is unmeasured: no client analytics, and a download leaves no trace. The event that would show it is a /poster row in a Search Console page-only read; none is on record.
- **Revenue:** a print of the poster is still the most plausible thing a stranger would pay for, and a print whose every description stops mid-word is not one anyone would buy. Today's step: make every row read whole. No price, checkout or paid step this session.
- **USER-FACING: yes.** `src/components/Poster.tsx` (the description's class), `docs/design-pass-2026-11-17/run-poster.mjs`, `docs/SCREENS.md` (if the Poster row notes the cut), `continuity/items.json`.
- **Hold:** /cycles/perez and /cycles/modelski are at 0px spare at 320x568. Nothing here touches a cycle page or shared CSS.
- **HYGIENE INPUTS:**
  - (a) none: `dated gates due today` reads 0 due on or before 2026-12-04 (snapshot, 112 swept).
  - (b) none: 0 of 865 owed rows name this lane (skylark-site ledger).
  - (c) none crossed. Every kickoff state read printed no CROSSED threshold: HEAD CI GREEN, report PENDING (this file), queued rows 0, stale-actionable 0 of 13, missingLinkedCommits nothing swept, cards 0 lane cards (2 riders, read).
  - Carried from the primer, for the orchestrator: `held/search-day-build` (tip 030d293) is NOT deleted. Diffed against the shipped release 451a07a7, its code is the earlier cut: WorkedExample still prints the Year column that I-090 (11-25) removed, and its tests are the weaker pre-Codex versions. It also carries report docs. The primer's delete condition was "only the held-build report docs", which this branch does not meet as written, so it waits for a go. Recovery if deleted: `git branch held/search-day-build 030d293`.

## State Appendix

- Lane HEAD 8d60eae (main, clean). Live 8d60eae9.
- Red-read output kept in the session scratchpad; the frames and the saved PNG are in `tmp/poster/` (gitignored).

### Close

- ACTION: COMPLETED · item I-104 · P3 fc895a14. The manager review (3b9e2c3d) read it COMPLETED against the rewritten closeWhen, with no defects found.
- **Known gap, not a pending read:** e3d1a46 (the r3 refusals and wording in `run-poster.mjs`: `--inject-css` live-only, one-line JSON echo, the I-104 readCommand naming "hidden N") shipped without a fourth Codex round. Its two behaviours were each exercised by hand: a build-mode `--inject-css` printed "RESULT: USAGE — --inject-css is a red arm for a LIVE run (--origin <url>) only" (exit 2), and the live inject run printed the CSS as one JSON string and ended RESULT: RED-ARM (exit 1). No reviewer from the other model family has read that commit.
- Since the P3 post: nothing changed on the site. The report and ledger close are at 5e499ca (docs only, deployed in sync per the review's drift read).
- Ledger delta: I-104 closed (in the P3 commit 5e499ca, hand-edited, not through continuity-edit). I-087 got a note through continuity-edit: I-104's encounter rides its /poster first-event trigger. Hygiene draft: 0 lines, 0 accepted · 0 amended · 0 rejected. check-wait-justification PASS; check-engineering-zero PASS (no Sentry project is registered for this lane, so it searched none). Due gates: `check-due-gates-dispositioned` "verdict: CLEAR", snapshot CURRENT (taken 2026-12-04), 0 due.
- Pending reads: I-073 2026-12-08 (CITATION.cff text, then a read-only Codex claims pass); I-071, I-086, I-087 2026-12-09; I-103 2026-12-14. The poster's encounter is blind (no analytics); its trigger is a /poster row in a Search Console page-only read.
- Carried to the next primer, per the 12-03 relay: `held/search-day-build` (tip 030d293) is kept. Diffed against the release 451a07a7, it is the earlier cut of the worked example (Year column, weaker tests) plus report docs.
