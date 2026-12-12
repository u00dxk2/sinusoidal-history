# sinusoidal-cycles — 2026-12-12 (prelaunch)

## BLUF

**Shipped (P3):** I-086 is live. Its closeWhen was met, and it stays monitoring for its outcome read (12-19). On a narrow or zoomed phone, the calibrate sliders no longer jump about 19px on the first drag, because the "published" note moved under the slider. `check-focused-calibrate` read 29 FAIL of 90 at 240x600 before the fix and 378/378 at six sizes (240 to 1280) after it. The 320px premise below was false on today's build; see the findings. No reader has arrived since the deploy (0 events).

**P1 (as chosen):** Nothing is due today (the earliest dated reads are on 12-15). The P1 choice is I-086, a small layout fault on the phone. On a 320px screen, when a reader drags the "Reference peak year" slider in a focused cycle card, a "published 1950" note appears beside the value. That pushes the label onto a second line and moves the slider about 19px down under the reader's finger. That reading is from the 11-16 production frames; it has never been measured before and after a drag. Three ledger reads have failed to answer this row's question, because no check measures it. Today's prep adds that measurement to `scripts/check-focused-calibrate.mjs`. P3 then fixes the shift in `SliderRow` (`src/components/CycleFacet.tsx:850`), if the new measurement reproduces it, and proves it on production. No new iPhone visitor has arrived since 12-11, so I-111 has nothing new to read.

**Round 2 P1 (as chosen):** I-112. A screen-reader user focused on a calibrate slider hears only its current value, never the published value it is compared with. The thumb carries no `aria-valuetext` or `aria-describedby` (`src/components/ui/slider.tsx:56-61`). Prep adds leg 5 to `check-focused-calibrate` (RED on production first). P3 then passes the published value to the thumb. Nothing is due before 12-15. PostHog shows 0 events since the I-086 deploy.

## What changed

**Round 2: I-112 shipped and met its closeWhen on the live read (monitoring for the outcome).** A screen-reader user dragging a calibrate slider now hears how far they are from the published figure. Examples: "1968, 18 years after the published 1950" and "64 years, 11 fewer than the published 75". At the published value the thumb says only the value ("1950", "75 years"). The visible note under the slider is unchanged.

- **Commits:** e9c29a7 adds the thumb's `aria-valuetext`, the formatter `src/lib/sliderValueText.ts` with its test, and check leg 5. 7be48ba makes leg 5 match the wording exactly (Codex r1). `ui/slider.tsx` now hands `aria-valuetext` to the Thumb, the `role="slider"` node. The manager's hypothesis that the props spread had been putting it on the Root was never tested separately: the Thumb is passed the prop directly, so the answer does not change what ships.
- **Before** (production 189b186, 320x568): legs 1-4 read 189/189 at 320, 256 and 240. Leg 5 read "63/81 PASS", and every one of the 18 FAILs was leg 5 (before "", after ""). That was measured twice, on the first leg 5 and on the tightened one.
- **After** (live 7be48ba): `check-focused-calibrate` at 390x664, 320x568, 280x653, 256x600, 240x600 and 1280x800 read "486/486 PASS (9 paired cycles)". `check-entry-folds --width 320 --height 568`: "OK: 13 of 13". CI ci.yml green on 7be48ba. `check-deployed-sha-drift --wait`: live 7be48ba3 = head.
- **Codex r1** (gpt-6.2-sol, medium, read-only, banner workdir `C:\dev\skylark\sinusoidal-cycles`), on e9c29a7. Thumb wiring: no defect (Radix 1.3.6 spreads the prop onto the `role="slider"` span, and CycleFacet is the wrapper's only consumer). Leg 5 had two STATIC findings, both confirmed and fixed in 7be48ba. First, a substring match accepted a wrong sign or "unpublished 75". Second, before the drag it accepted extra words. Leg 5 now builds its own expected wording, without importing the product formatter, and compares it exactly. Not seen by leg 5: what a screen reader speaks, the computed accessible description, and the Calibrate tab (it renders the same `SliderRow`).
- **Sibling sweep:** `<Slider`, `<SliderRow` and `aria-valuetext` across `src/` found 2 `SliderRow` uses and 1 `Slider` use, all in CycleFacet, and both rows got the change.
- **Encounter:** MISSING, and blind by design. The counter sends no interaction or assistive-technology signal. The outcome needs a reader's words, and with none by 2027-01-12 the row closes as "outcome unreadable by design" (I-112 onTrigger).

**I-086 shipped and met its closeWhen on the live read (monitoring for the outcome since the close).** On a narrow or zoomed phone, the calibrate sliders in a focused cycle card no longer jump under the finger on the first drag. The "published <value>" note now sits between the min and max under each slider, not beside the value.

- **Commits:** d07f02c (component and check leg 4) and c61ba47 (fixes from Codex round 1). CI ci.yml green on c61ba4726f ("GREEN after 2 poll(s), 96s"). `check-deployed-sha-drift --service sinusoidal-history --wait`: live c61ba472 = head, in-sync.
- **Before** (af109df), `check-focused-calibrate --size 240x600 --size 200x600`: "61/90 PASS". At 240x600 every peak drag read label lines 1/2/2 with a slider drop of 17.9–18.9px.
- **After** (live c61ba472), the same script at 390x664, 320x568, 280x653, 256x600, 240x600 and 1280x800: "378/378 PASS (9 paired cycles)", label lines 1/1/1, max shift 0.6px. Frame `tmp/i086-post/240x600-dalio-mid-drag.png`: "1920 published 1950 1980" sits on one line under the slider. A second default-size run had been meant as the pre-fix read, but it was admitted after the deploy; it read "252/252 PASS" on the fixed build.
- `check-entry-folds --width 320 --height 568` on production: "OK: 13 of 13".
- **Ledger:** `I-086.readCommand` re-pointed at leg 4 (`--size 320x568 --size 256x600 --size 240x600`). I-086 was closed at P3 and reopened as monitoring at the close (see Close).
- **Codex round 1** (gpt-6.2-sol, medium, banner workdir `C:\dev\skylark\sinusoidal-cycles`), on d07f02c:
  - Fixed in c61ba47: the period drag must now change `aria-valuenow`; the period track is now read across the peak drag; `--size` floor W ≥ 200, H ≥ 400; 256x600 is a default size; the period comment; `docs/key-user-flows.md`.
  - Deliberate: an intermediate-step transient (the note appears once when the value moves, so the mid read sits in that state); a label that already wraps fails by design; a short custom H fails leg 2 on its own (now documented).
  - Before this diff, unchanged: the slider thumb's accessible name carries no published value.
- **Encounter:** PostHog 454749, app `sinusoidal-cycles`, every event since 2026-12-12 16:46Z: 0 rows. Positive control: the same query shape returned 7 real rows from 12-11 11:05Z to 12-12 09:48Z. My runs go through `no-analytics-playwright` and cannot appear.

<!-- findings:begin -->
- **Correction to my P1 packet: the 320px premise was false on today's build.** The production check with the new leg (af109df) passed at 320x568 and 390x664: 27 of 27 peak-slider drags, then 90 of 90 checks (both sliders) at 280x653 and 320x568. Label lines were 1/1/1, and the slider moved at most 0.6px. The 280 mid-drag frame shows "Reference peak year 1807 published 1789" on one line. The 11-16 frames predate the design pass, which changed the faces (HYPOTHESIS: that is why 320 now fits).
- **The fault was still in the code, below the narrowest phone.** The red arm: `check-focused-calibrate.mjs https://sinusoidalhistory.com --size 240x600 --size 200x600` on af109df gave "61/90 PASS" (exit 3). At 240x600 every peak drag read label lines 1/2/2 and a slider drop of 17.9–18.9px, the same shape as the 11-16 frames. The period slider failed the same way (17.8px). The threshold lies between 240 and 280 CSS px. A 320px phone at 125% browser zoom lays out at 256px. So the fix ships as the review's "great version", not as a 320 fix.
<!-- findings:end -->

## Recommendation

### P1 selection packet

- **Outcome + item:** improve. I-086, the calibrate slider shifts under the reader's finger on a small phone. The reader's own words: MISSING. What a reader would meet: at 320 wide, on `/?focus=<cycle>`, the first drag of "Reference peak year" wraps its label onto two lines and drops the slider about 19px mid-drag.
- **Evidence:**
  - OBSERVED · the I-084 production frames (`docs/evidence/2026-11-16-i084/`, Dalio and Perez at 320x568), 2026-11-16 · 2 cycles, 1 size · limits: one mid-drag frame per cycle and no before/after geometry. That frame is where "~19px" comes from.
  - OBSERVED · `src/components/CycleFacet.tsx:871-881`, read today. The label and value share one flex row (`justify-between`). The `published {value}` span is rendered only when `value !== published`, so the row is one item wider from the first slider step onward. At 320 that can push it onto two lines.
  - OBSERVED · `scripts/check-focused-calibrate.mjs`, read today. Its drag leg checks only that the slider is on screen and that the curve moved. No leg reads the label's line count or the slider's top before and after the drag. That is why the 11-25, 12-02 and 12-09 reads passed 81/81 and still could not answer the closeWhen (row notes).
  - OBSERVED · PostHog 454749, app `sinusoidal-cycles`, every event since 2026-12-11 11:05Z · 7 rows, all `$pageview`, all unlabelled, all `$direct`, Windows or Mac only. That includes `/?focus=turchin` and `/cycles/dalio` today. 0 iOS rows, so I-111 has no repeat and no new data. Positive control: the same query shape returned the 11 rows of the first iOS visit on 12-11. Not proven: that any real reader used a slider at 320. The counter sends no interaction events.
  - MISSING · interaction events (by design: one cookie-free page-view counter). No reader's words. `docs/evangelism-evidence.md` does not exist.
- **Permission:** a lane-owned component and a lane-owned check script, P4 decision class. No card is open (`answered-cards`: 0 lane cards, 0 new). No freeze: the design pass is shipped and the flag is on in production. Product-love rotation: "no product-love cycle picks this lane today" (`check-cycle-rotation`, exit 0).
- **Next action:** improve. First command, read-only: a baseline of the existing check against production. The new leg is then added as prep and is not committed before review.

```
node C:/dev/skylark/sinusoidal-cycles/scripts/check-focused-calibrate.mjs https://sinusoidalhistory.com --frames C:/dev/skylark/sinusoidal-cycles/tmp/i086-baseline
```

  Prep before review: add a leg to `check-focused-calibrate.mjs` that, at 320x568, reads three things before and after a drag. (1) The line count of the "Reference peak year" label (its height ÷ line-height, or the label row's rects). (2) The slider's top. (3) The same on release. FAIL when the slider's top moves more than 2px or the label goes to two lines. Run it against production. It must go RED there, which is the red arm. P3's fix candidate is to stop the `published` note from changing the row's width: move it off the label's line (under the value, or into the min/max row beneath the slider), or reserve its space. The pick is made at P3 from the frames, and both slider rows get the same fix.
- **Acceptance condition:** on production, the new leg passes for every paired cycle at 320x568, with the slider's top within 2px of where it started and the label on one line. The existing 81 legs still pass. `check-entry-folds --width 320 --height 568` still passes. The new leg is seen RED on the pre-fix build (production before the deploy), then GREEN after it. `I-086.readCommand` is re-pointed at the new leg, and the row closes on that live read.
- **Delivery and encounter checks:** delivery is the new leg on production after the deploy (CI green and the deploy landed, both read first). Encounter: the counter records no slider use, so no encounter read exists. The nearest one is a `/?focus=` `$pageview` from a ≤360px-wide device, which PostHog's `$viewport_width` can show. It is readable at N = 1 as an arrival only, never as use. HYPOTHESIS: this will stay unread at today's traffic.
- **USER-FACING: yes.** Paths: `src/components/CycleFacet.tsx` (`SliderRow`), `scripts/check-focused-calibrate.mjs`, `continuity/items.json`.
- **Revenue:** what would make a stranger pay is not known. HYPOTHESIS, unchanged: a print of `/poster`. This session takes no revenue step: `/poster` has no real arrival in today's read (0 of 7 rows), and the first step waits on one.
- **Grok:** none.
- **Prior-retro finding that bears on the choice:** 12-11 Q6 said to probe a WebKit or Playwright script locally for syntax before queueing it. So the new leg runs once against a local `next start` before the production run goes through heavy-gate. The run reads the processor queue first, against Skylark's line of 32.
- **Banner vs lead:** they agree. The banner's I-086 line ("build the 320px label-wrap leg before its read; no fourth bare re-date") is this choice.
- **HYGIENE INPUTS:**
  - (a) Due rows not bearing on the choice: none. Read: `check-due-gates-dispositioned --snapshot`, "0 gate(s) due on/before 2026-12-12", 119 rows swept.
  - (b) Owed child rows: none. Read: the kickoff's skylark-site ledger line, 0 of 865.
  - (c) State reads marked CROSSED: none. Non-zero reads to dispose of:
    - board cards carrying David's word: 3 skylark-site riders (78c66a13 pricing memo, 37b8b2fc Astra tests, a6a035a0 SendGrid reputation). None names a lane row, and `answered-cards` shows 0 new.
    - key numbers: "no list yet" (`docs/key-metrics.json` absent).
  - Not due, noted: I-111 has no new iOS row since 12-11 11:05Z (7 rows read, above). No change to its date.

### P1 selection packet (round 2)

The round 2 packet is posted on the bus as the P1 task-complete (title "P1 evidence and choice 2026-12-12 — sinusoidal-cycles: I-112 slider thumb names its published value"). In brief:
- **Item:** I-112, improve. **USER-FACING: yes.** Paths: `src/components/ui/slider.tsx`, `src/components/CycleFacet.tsx` (`SliderRow`), `scripts/check-focused-calibrate.mjs`, `continuity/items.json`.
- **Evidence:** the thumb gets only `aria-label` (slider.tsx:56-61). The "published" span is not tied to it (CycleFacet.tsx:894-898). The PostHog read since 12-11 11:05Z: 7 `$pageview` rows, all desktop, none since 16:46Z. MISSING: a reader's words and any assistive-technology signal.
- **Acceptance:** on production after a drag, both thumbs expose the published value to assistive technology (live DOM), and say nothing extra at the published value. Leg 5 goes RED on the current build, then GREEN after the deploy. Legs 1-4 and `check-entry-folds 320x568` still pass. `I-112.readCommand` is set to leg 5.
- **HYGIENE INPUTS:** (a) none (`--snapshot`: 0 due, 120 swept). (b) none (0 of 865). (c) none CROSSED. Riders 37b8b2fc and a6a035a0 name no lane row. Key metrics: no list yet.
- **Revenue:** no step this session (`/poster` has 0 real arrivals in the read).

## State Appendix

### Section 0

- Primer: `docs/cold-starts/2026-12-11.md` read whole (written yesterday; no 12-12 primer).
- Listener: 🟢 SSE alive (session start 16:00:01Z, hello 16:00:16Z, slug sinusoidal-cycles, launched this session) + the wake armed by tool call. Waker rungs 1–3 are running; rank 1 was relaunched after a wake-shorten FIRE that surfaced this kickoff. The old pidfile's pid 26988 now belongs to a `conhost.exe` (a reused PID). The listener left it alone, as designed.
- Codex: GREEN (the kickoff's `[codex-probe: GREEN …]` line, 15:58:29Z).
- CI: GREEN, `check-ci-status --workflow ci.yml`, af109df9a6, 1 success, 0 failures. Drift: `check-deployed-sha-drift --service sinusoidal-history` in-sync, live af109df9 = head.
- Harness: running 2.1.346 · fleet UNIFORM (30 of 30 panes) · installed 2.1.346 (SAME). The tool reports CHANGED against its 09-18 record; this is a read, not a stop.
- Recs yesterday (the 12-11 packet): I-111 investigation executed, outcome (b) with no app-side cause (P3 805b1d05, closed COMPLETED). I-107 was re-dated to 12-15 at the close. I-109 and I-110 carried to their 12-15 dates. I-086 is carried into today, as the choice above.
- Due reads: `--snapshot` written, 0 due.

### Close

- **ACTION: COMPLETED** · item I-086 · P3 3ccbe1da. The acceptance in force was the P1 packet as approved by manager review b52155f0 (new leg RED on production before the fix, GREEN after the deploy, both sliders, entry-folds 320x568, readCommand re-pointed). It was confirmed COMPLETED in the manager review of 3ccbe1da.
- **Premise correction, kept in the record:** the jump did NOT reproduce at 320 on today's build. It reproduced at 240x600 on af109df (29 FAIL of 90), and the threshold lies between 240 and 280 CSS px. The fix shipped on the zoomed-phone basis (findings block above).
- **Changed since P3:**
  - CI on the close commit f9727a2: `check-ci-status --workflow ci.yml --sha f9727a2777c32b93232c073f5eaa11e543f306f1` → "GREEN — 1 completed non-scheduled success(es)".
  - I-086 status closed → **monitoring**. The P5 rule: a shipped change still owed an outcome read is not closed. I closed it at P3; this corrects that.
- **Ledger delta (continuity-edit):**
  - I-086: status monitoring, `closedAt` removed, `onTrigger` = the first non-synthetic narrow-window (`$viewport_width` ≤ 320, or ≤ 400 zoomed) `/?focus=` `$pageview` in PostHog 454749 (query on the row), nextEvaluation 2026-12-19, note appended. readCommand stays leg 4 (re-pointed at P3).
  - I-112 minted (open, P4, 2027-01-12): the slider thumb's accessible name carries no published value. This predates I-086 (Codex r1 and the manager suggestion).
- **Hygiene draft:** 0 lines (0 accepted, 0 amended, 0 rejected). READ-MUTATED: none, 0 reads guarded.
  - check-wait-justification, re-run after the ledger edits: "RESULT: PASS — 35 of 120 row(s) carry `waitJustification`; 0 warn / 0 info".
  - check-engineering-zero (helper): "RESULT: PASS — lane sinusoidal-cycles: 0 findings, 0 unreadable". Its Sentry zero means no registered Sentry project for this lane.
- **Verify:** `check-due-gates-dispositioned` (no flag) → "verdict: CLEAR — every gate due at Phase 0 was dispositioned", snapshot CURRENT (taken 2026-12-12).
- **Pending reads:** 12-15: I-042, I-107, I-109, I-110, I-111 · 12-16: I-087, I-091, I-094, I-095, I-097 · 12-17: I-101 · 12-19: I-086 (outcome; encounter so far no-arrival, 0 events since 16:46Z) · 2027-01-12: I-112.
- **CI on the last close commit** e24d633: `check-ci-status --workflow ci.yml --sha e24d633edcd5d27935d366e96431824d39bde2ab` → "GREEN — 1 completed non-scheduled success(es)".
- **Receipt (unchanged from P3 3ccbe1da):** the USER-VISIBLE line there still holds. Exposure is still no-arrival, and no outcome read exists.

### Session close-out (10:38 MT)

- **Shipped live:** commit d07f02c + commit c61ba47. On a narrow or zoomed phone the calibrate sliders no longer jump on the first drag, because the published note sits under the slider. Proven live: `check-focused-calibrate` on c61ba472, "378/378 PASS (9 paired cycles)" at six widths, with the frame read at 240x600; `check-deployed-sha-drift --wait`, "live commit IS the branch head".
- **CI:** ci.yml green on c61ba47, f9727a2 and e24d633.
- **Held:** branch `held/search-day-build` (030d293), unchanged; ask before deleting it. No saved Codex prompt is owed.
- **Codex runs:** 1. It reviewed commit d07f02c (component and check leg 4) on gpt-6.2-sol at medium effort (both chosen at launch; no model pin), read-only, banner workdir `C:\dev\skylark\sinusoidal-cycles`. Verdict: no component defect; 5 findings on the check leg plus doc and comment notes. 6 were fixed in commit c61ba47 and 3 kept as deliberate. Tokens used: 61,967.
- **Cards:** none of this lane's answered today.
- **Engineering zero:** "lane sinusoidal-cycles: 0 finding(s), 0 unreadable, nothing to waive".
- **Permission classifier:** refused nothing today.
- **Orchestrator notes:** the P1 review's "read both sliders" condition became the period half of leg 4. The P3 review's two carries went into the P5 close: the f9727a2 CI read was recorded GREEN, and I-086 went back to monitoring with its trigger. The P5 ack's one open item (CI on e24d633) is recorded above: GREEN.
- **Retro:** bus msgId cddb9e59.
- **Processes:** listener pid 42376 (matches `tmp/.bus-listen.pid`) and waker rungs pids 37904 (rank 1), 41936 (rank 2) and 43672 (rank 3). Each was found by a `Win32_Process` command line naming this lane and stopped by PID. Re-read: all four gone, and 0 node or codex processes name this lane. **processes verified dead.**

### Close (round 2)

- **ACTION: COMPLETED** · item I-112 · P3 55a6d7a0. The acceptance condition in force was the P1 packet as approved by the manager review: leg 5 RED on 189b186, GREEN live after CI and deploy, legs 1-4 and entry-folds 320x568 still passing. The manager review of 55a6d7a0 confirmed it COMPLETED.
- **Changed since P3:** nothing on the surface.
  - **Correction:** the Root-spread hypothesis is **untested**. The e9c29a7 commit message states it as fact ("not the Root, where the props spread had put it"). That was not measured: the fix passes `aria-valuetext` to the Thumb directly, so nothing read where the prop would have landed otherwise. This record outranks that message.
- **Ledger delta (continuity-edit, at P3, b80677a):** I-112 status open → **monitoring**, readCommand = leg 5, onTrigger = the outcome read, plus a ship note. nextEvaluation stays **2027-01-12**.
  - The outcome read is a reader's words (an email, a mention, an accessibility report).
  - With none by 2027-01-12, the row closes as "outcome unreadable by design", and the regression guard is leg 5.
  - Encounter: blind (the counter sends no interaction or assistive-technology signal).
- **Hygiene draft (round 2):** 0 lines, 0 accepted, 0 amended, 0 rejected. READ-MUTATED: none.
  - check-wait-justification: "RESULT: PASS — 35 of 120 row(s) carry waitJustification; 0 warn / 0 info".
  - check-engineering-zero: "RESULT: PASS — lane sinusoidal-cycles: 0 findings, 0 unreadable" (Sentry: no registered project).
- **Verify:** `check-due-gates-dispositioned` reads "verdict: CLEAR — every gate due at Phase 0 was dispositioned", snapshot CURRENT (taken 2026-12-12).
- **Pending reads:**
  - 12-15: I-042, I-107, I-109, I-110, I-111
  - 12-16: I-087, I-091, I-094, I-095, I-097
  - 12-17: I-101
  - 12-19: I-086 (outcome)
  - 2027-01-12: I-112 (outcome, a reader's words)
- **Receipt:** unchanged from P3 55a6d7a0. The USER-VISIBLE line there still holds: exposure blind, bug row I-112, outcome open.
- **Codex runs (round 2):** 1. It reviewed e9c29a7 on gpt-6.2-sol, medium effort, read-only, banner workdir `C:\dev\skylark\sinusoidal-cycles`. It found 2 leg-5 findings, both fixed in 7be48ba.
- **Cards:** none. Nothing waits on David.

### Session close-out (round 2, 15:31 MT)

- **Shipped live:** commit e9c29a7 plus commit 7be48ba. A screen-reader user dragging a calibrate slider now hears how far they are from the published figure. Proven live by `check-focused-calibrate` on 7be48ba, "486/486 PASS (9 paired cycles)" at six sizes, and by `check-deployed-sha-drift --wait`, "live commit IS the branch head".
- **CI:** ci.yml green on 7be48ba. b80677a and afd72e9 are docs and ledger only.
- **Held:** branch `held/search-day-build` (030d293), unchanged; ask before deleting it. No saved Codex prompt is owed.
- **Codex runs:** 1. Codex r1 reviewed commit e9c29a7 on gpt-6.2-sol at medium effort (effort chosen at launch, model the default), read-only, banner workdir `C:\dev\skylark\sinusoidal-cycles`. Verdict line: "The thumb implementation meets the contract in static review, and leg 5 can still pass misleading comparison text." Both leg-5 findings were fixed in 7be48ba. Tokens used: 36,722.
- **Cards:** none of this lane's answered today.
- **Engineering zero:** "lane sinusoidal-cycles: 0 finding(s), 0 unreadable, nothing to waive (both counts are zero)".
- **Permission classifier:** refused nothing this round.
- **Orchestrator notes:** the P1 review's distance wording shipped. Its HYPOTHESIS (the Root spread) stays untested and is recorded as such. The P3 review's process note, a commit message that stated it as fact, is corrected in the Close above. The P5 ack left nothing open.
- **Retro:** bus msgId 69081961.
- **Processes:** this session started 4 processes, and each was stopped by PID after reading its `Win32_Process` command line, which named this lane: listener pid 57820 (matches `tmp/.bus-listen.pid`; relaunched by the SessionStart hook) and waker rungs pids 66284 (rank 1), 51448 (rank 2) and 30544 (rank 3). Re-read: all four gone, and 0 node or codex processes name this lane. The Codex run and every heavy-gate job had already exited. **processes verified dead.**
