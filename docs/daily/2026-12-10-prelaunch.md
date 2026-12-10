# sinusoidal-cycles — 2026-12-10 (prelaunch)

## BLUF

I-071 (due 12-10) met its closeWhen today. On a zoomed home chart, the start year is now pinned to the chart's left edge, behind a rule, in darker type (a98014b + a4073d8, live at a4073d80, CI green). A fresh walker, pre-registered before the deploy, read the start as 1800 at both phone sizes "because of the dark vertical tick at the left edge". That is the left-edge reading the 12-09 label failed. No real reader has arrived since the deploy (PostHog: 0 events since about 16:05Z), so the encounter is open. The close is for P5.

## What changed

**I-071 label half shipped and passed its walker read on production.** On a zoomed home chart, the start year now sits flush on the chart's left edge, behind a thin rule, in darker type than the round years after it.

- **Implementation:** a98014b (the edge tick) and a4073d8 (Codex r3 fixes; tests and the pre-registration only). `overviewAxisTicks` takes the window's end too. "Zoomed" means either end lies inside 1600–2050 (manager review 7d507913), so `?range=1600-1950` gets an edge tick. Tests: 71 of 71 pass, typecheck and lint are clean. The clearance test was seen RED with its guard removed ("1840–1990 at 320px: every round tick clears the edge label", expected 1 to be ≥ 39), then green with it restored.
- **Codex r3** (gpt-6.2-sol, medium, read-only, banner workdir `C:\dev\skylark\sinusoidal-cycles`, 64,859 tokens, on a98014b):
  - #1 the 320 fixture's axis width was wrong (216, really 184): CONFIRMED, fixed in a4073d8.
  - #2 the edge reserve (32px) is wider than the Plex digits (about 24px): DELIBERATE. The guard drops a tick early and never overlaps.
  - #3 a round 2050 is labelled at the right: PRE-EXISTING (the parent behaves the same), out of scope.
  - #4 the pass accepted "it sits at the left edge": CONFIRMED. Amended before the deploy in a4073d8.
  - #5 `1815-1950` is widened to 1808–1958: CONFIRMED. The window is now 1815–1965.
- **Delivery:**
  - CI ci.yml is green on a4073d80.
  - `check-deployed-sha-drift --service sinusoidal-history`: in-sync, live a4073d80.
  - `scripts/shoot-i071-edge.mjs https://sinusoidalhistory.com`: OK on 4 of 4 shots. At 320, 1800[edge] spans 3–30.8px and the next tick starts at 50.4px. Against the pre-deploy build the same script printed "RED: 4 shot(s) fail the edge geometry".
  - `check-brush-widened 390x664 --preset-return`: PASS. `check-entry-folds 320x568`: 13 of 13.
- **Walker** (pre-registered `docs/walks/2026-12-10-i071-left-edge-preregistration.md`, a fresh helper, run after the deploy read live): 1800 at both sizes. In its words: "a dark vertical tick at the left edge of the plotting area, which reads as the start of the window", and "the bold type and the edge mark together read as 'this is where it starts.'" **PASS.**
  - Recorded, not judged (a second fresh helper, `?range=1815-1965`): 1815 at both sizes. At 320 it doubted that the bold label "could be read as part of that caption" ("height: shape, not size" sits just left of it). That is a residual, carried to the close.
- **Encounter:** PostHog 454749, app `sinusoidal-cycles`, every event since 2026-12-09 16:00Z (`posthog-hogql-read.mjs --key-env POSTHOG_READ_API_KEY`): 1 row, `/` `$pageleave` unlabelled at 2026-12-10 01:35:56Z, and nothing since the deploy at about 16:05Z. So no-arrival 0 of 0. Positive control: that 01:35Z row. My own production reads used `no-analytics-playwright` and cannot appear.
- **Ledger:** I-071 `decision` appended, `notes` appended, `readCommand` re-pointed to the edge geometry read. closeWhen met; the close is for P5.

<!-- findings:begin -->
- The 12-10 01:35:56Z `$pageleave` on `/` has no `$pageview` beside it in the window (the 12-09 07:44Z one did). This bears on I-109 (12-15), not on today's choice.
- The live geometry shows the OLD start label already sat 4.1px from the edge (Plex digits are about 24px wide, not 32). So what separates the new label is its rule and ink, not its position. The amended pass rule asks for exactly that.
<!-- findings:end -->

## Recommendation

### P1 selection packet

- **Outcome + item:** I-071, "Small zoom readings", the label half. The user problem in the 12-09 walker's words: "can't tell what the first year is … 1800 is simply the leftmost label" (`docs/daily/2026-12-09-prelaunch.md` findings; window `?range=1800-1950`, `docs/walks/2026-12-09-i071-preregistration.md`).
- **Evidence:**
  - OBSERVED · `src/lib/overviewAxis.ts:25`: `place` clamps every label centre to at least `LABEL_HALF` (16px). At the start year (x = PAD = 3) the label is centred 13px right of the year it names, so its left edge does not line up with the chart's left edge.
  - OBSERVED · `src/components/CycleOverview.tsx:132-139`: every tick, the start year included, renders with the same class (`-translate-x-1/2 … text-ink-soft/80`). A round start year like 1800 looks exactly like the 1850/1900/1950 ticks after it. The walker's words describe that: the label read as the leftmost round tick, not as the start of the window.
  - OBSERVED · the 12-09 production reads at 9ab1e351: axis labels 1800, 1850, 1900, 1950 at 320 and 390 (`scripts/shoot-i071-axis.mjs`). Every label sits inside the figure (`scripts/measure-overview-axis-edge.mjs`).
  - MISSING · `docs/evangelism-evidence.md` does not exist. No real-user words on the zoom strip. The page-view counter does not record drags.
  - MISSING · arrivals not re-read today. They do not bear on this choice, and the last read is 12-09 (4 unlabelled `/` views since 12-06, below the 10 at which home → a cycle page becomes a readable candidate).
- **Permission:** a lane-owned component on a lane-owned page; P4 decision class. No card open (`answered-cards`: 0 lane cards, 0 new). No freeze (`docs/SCREENS.md` HOLD 0 since 11-18). Product-love rotation: "no product-love cycle picks this lane today" (`check-cycle-rotation`, exit 0).
- **The decision for P3** (from the banner; the manager review may change it):
  1. When the window is zoomed (the start year is later than the full range's 1600), the start tick becomes an EDGE tick (an `edge: true` field from `overviewAxisTicks`). It is left-aligned at the chart's left edge (`left: PAD`, no `-translate-x-1/2`), drawn with a 1px left rule the height of the axis row, in full ink rather than `ink-soft/80`. The default full range keeps today's look: 1600 is the range's own start.
  2. A round tick is kept only if its centred box clears the edge label's box (from PAD to PAD + 2·LABEL_HALF, plus the rule) by the existing gap.
  3. The overview-axis code changes only in `src/lib/overviewAxis.ts` and `CycleOverview.tsx`. The time strip (`TimeRangeBrush.tsx`) and the snap stay as they are.
- **Next action:** improve. First command (the prep test run, before any change):

```
npx vitest run src/lib/overviewAxis.test.ts
```

  Prep before the review: new cases in `src/lib/overviewAxis.test.ts`, seen to fail first. (a) A zoomed window returns its start tick with `edge: true` at x = PAD, at 320 and 390 widths. (b) Every round tick clears the edge box. (c) The full range returns no edge tick. Nothing is committed until the P3 go.
- **New pre-registration** (P3 writes it to `docs/walks/2026-12-10-i071-left-edge-preregistration.md` before the deploy; a fresh helper with no part in the build; never the 12-09 helper):
  - Surface: production `/?range=1800-1950&synthetic=1` at 320x568 and 390x664, through `scripts/lib/no-analytics-playwright.mjs`, cropped to `figure[aria-labelledby="cycle-overview-title"]`.
  - Question, verbatim: "This is a zoomed timeline. Look only at the year labels along its bottom edge. At what year does the timeline begin at its left edge, and how can you tell?"
  - **Pass:** at both sizes, the walker names 1800 as the year the timeline begins at its LEFT EDGE, and the "how" points at the label or mark at that edge, not at 1800 being the leftmost round number (P5 ack d1358724). **Fail:** any other year, "can't tell", or an answer that infers the start only from 1800 being the first round label.
  - Recorded, not judged: the same question on `/?range=1815-1950` (a start year that is not a round tick, reachable now that ends snap to 5 years).
- **Acceptance condition:** the walker passes on production at both sizes, or the row carries a dated reason. Plus: `check-brush-widened https://sinusoidalhistory.com 390x664 --preset-return` PASS; `check-entry-folds --width 320 --height 568` 13 of 13; CI green; drift in sync; I-071's readCommand re-pointed off the removed `Math.round(xScale.invert` grep.
- **Delivery and encounter checks:** delivery is the walker read and the two checks above on production after the deploy. Encounter: none readable. The counter records page loads, not zooms; at 4 `/` landings since 12-06 there is nothing to read.
- **USER-FACING: yes.** Paths: `src/lib/overviewAxis.ts`, `src/components/CycleOverview.tsx`, `src/lib/overviewAxis.test.ts`, `docs/walks/2026-12-10-i071-left-edge-preregistration.md`, `continuity/items.json` (I-071).
- **Revenue:** what would make a stranger pay is not known. HYPOTHESIS, unchanged from 12-09: the nearest thing is a print of `/poster`. This session takes no revenue step. The first one would be a real arrival on `/poster`, and none is on record.
- **Grok:** none. This lane has no section in `2026-12-09-grok-x-research-findings.md` and no plan in the plans folder (kickoff lead).
- **Prior-retro finding that bears on the choice:** "Q2 — wish delegated" (still on discipline). Today the test cases and the pre-registration are short and I write them. The walker is a fresh helper by design.
- **HYGIENE INPUTS:**
  - (a) Due rows not bearing on the choice: none. Read: `check-due-gates-dispositioned --snapshot`, "1 gate(s) due on/before 2026-12-10", 117 rows; the one due row, I-071, is the choice.
  - (b) Owed child rows: none. Read: the kickoff's skylark-site ledger line, 0 of 865.
  - (c) State reads marked CROSSED: none. Non-zero reads to dispose of:
    - board cards carrying David's word: 1, a6a035a0 (a skylark-site rider, SendGrid sender reputation). It names no lane row; `answered-cards` 0 new.
    - key numbers: "no list yet" (`docs/key-metrics.json` absent).

## State Appendix

### Section 0

- Listener: 🟢 SSE alive (hello 15:02:18Z and 15:16:19Z, slug sinusoidal-cycles) + the wake armed by tool call; waker rungs 1–3 running (rank 1 relaunched after a wake-shorten FIRE).
- Codex: GREEN (the kickoff's `[codex-probe: GREEN …]` line, 15:10:28Z).
- CI: GREEN, `check-ci-status --workflow ci.yml`, f0ad3444bb, 1 success, 0 failures. Drift: `check-deployed-sha-drift --service sinusoidal-history` in-sync, live f0ad3444 = head.
- Harness: running 2.1.341 · fleet UNIFORM (29 of 30 panes read; manager-8b unreadable) · installed 2.1.341 (SAME). The tool exits 3 on CHANGED against its 09-18 record; this is a read, not a stop.
- Recs yesterday (12-09 packet): I-071 snap half executed (live 9ab1e35). Label half carried to today → P3. I-086 / I-087 hygiene: carried to their 12-16 dates by the 12-09 close.
- Due reads: `--snapshot` written, 1 due (I-071). `--run I-071`: exit 1, empty output. As expected: the grep looks for `Math.round(xScale.invert`, which 97c1993 removed. To be re-pointed at the close.

### Close

- **ACTION: COMPLETED** · item I-071 · P3 d3d7e71a. The acceptance condition was met on production: a pre-registered fresh walker PASS, check-brush-widened PASS, check-entry-folds 13 of 13, CI green, drift in-sync (manager review 5029d483: COMPLETED).
- **Changed since P3:** cbb5a7b (docs and the read script): CI ci.yml green (`check-ci-status --workflow ci.yml`, 1 success, 0 failures).
- **Ledger delta:**
  - I-071 closed 2026-12-10.
  - I-110 minted (monitoring, P4, nextEvaluation 2026-12-15). Trigger: the first real `$pageview` with `range=` in PostHog 454749 after 2026-12-10 16:05Z. First `--run`: exit 0, "RESULT: 0 rows". Positive control: the same read with no time filter returns 7 URL rows, including `/?focus=huntington` and `/?focus=dalio`, so allowlisted query keys reach `$current_url`. No `range=` URL has ever been recorded. The 320px caption-adjacency doubt is noted on I-110, not minted as a fix: both helpers named the right year at both sizes.
- **Hygiene draft:** 0 lines (no inputs) — 0 accepted · 0 amended · 0 rejected. READ-MUTATED: none. check-wait-justification PASS (35 of 117 with waitJustification); check-engineering-zero PASS (0 findings, 0 unreadable).
- **Due-gate verify:** `check-due-gates-dispositioned` "verdict: CLEAR", snapshot CURRENT (taken 2026-12-10), I-071 closed.
- **Receipt:** P3's line stands unchanged (exposure no-arrival 0 of 0; outcome open on I-110).
- **Pending reads:** 12-11 I-107 · 12-15 I-042, I-109, I-110 · 12-16 I-086, I-087, I-091, I-094, I-095, I-097 · 12-17 I-101.

### Session close-out (09:33 MT)

- **Shipped live:**
  - commit a98014b: on a zoomed home chart the start year is pinned to the left edge with a rule and darker type. Proved live: drift in-sync at sha a4073d80, `shoot-i071-edge.mjs` OK 4 of 4, walker PASS.
  - commit a4073d8: tests and pre-registration only.
  - commit cbb5a7b: report and the read script; CI green.
- **Held commits:** none. Unpushed: none.
- **Codex:** one run, r3 on commit a98014b. Verdict: 5 findings (2 MEDIUM, 3 LOW; 3 CONFIRMED and fixed in commit a4073d8, 1 DELIBERATE, 1 PRE-EXISTING). Tokens used: 64,859.
- **David's cards answered today:** none for this lane.
- **Orchestrator notes:**
  - P1 review 7d507913: its window rule and 320px test are in commit a98014b.
  - P3 review 5029d483: I-071 closed and I-110 minted.
  - P5 ack 21b54f48: accepted, no action owed.
- **Permission classifier refusals today:** none.
- **Engineering zero:** 0 findings, 0 unreadable.
- **Processes:** listener pid 41872 and waker rungs pids 48908, 40184, 42760 stopped by PID at the close (see the close-out post for the verify line).
