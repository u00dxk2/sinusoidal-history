# Daily report — sinusoidal-cycles — 2026-12-09 (Wednesday, MT)

## BLUF

**Shipped: the zoom strip on the home chart now lands drags on round years, and the zoomed axis shows its start year first (I-071, live at 9ab1e35).** A drag aimed at 1800–1950 now reads 1800–1950. Production checks pass: CI green, deploy in sync, check-brush-widened PASS, first screens 13 of 13. But the pre-registered walker read FAILED: a fresh reader would not take the leftmost label, 1800, as the start ("can't tell"). I-071 stays open on that half. No one has arrived since the deploy (0 page views).
- New since 12-08: a 4th unlabelled page view on `/` (12-09 07:44:16Z), followed 7 s later by the **first `$pageleave` on record** (07:44:23Z). The open state of I-109 ("no `$pageleave` row while `$pageview` rows exist") no longer holds. It is not I-109's test (that wants a labelled load), so it goes to the close.
- Unlabelled `/` landings since the counter went live: 4, none went to a second page. Under the readable bar of 10.

## What changed

**Shipped (P3): the zoom strip's drag ends land on round years, and the zoomed axis names its start year (I-071). Live at 9ab1e35; the change is 97c1993, cd1adb5 and 9ab1e35.**
- A drag aimed at 1800–1950 now reads 1800–1950 (each end snaps to the nearest 5 years). The click test reads the unrounded years first (manager review 30223c7c, item 1). A widened window snaps too: 1900–1955 now gives 1855–2005, where it gave 1853–2003 (item 2). A pan that moved snaps its start and keeps its span; a still press keeps the window, so an odd-year window from a link (1803–1953) does not jump (item 3). A drag whose snapped ends cover the whole strip resets, and the box is cleared.
- The at-a-glance axis puts the window's start year first (`src/lib/overviewAxis.ts`).
- I-071's two decisions, with reasons: (1) snap: yes, 5 years, because one pixel is more than a year at phone width; at a rail the rail wins (a link window with an odd span panned to the right edge stays flush with 2050). (2) label the left edge: yes, the start year; not the end year.
- Proof:
  - CI ci.yml green on 9ab1e351.
  - check-deployed-sha-drift: in-sync, live 9ab1e351 = head.
  - check-brush-widened on production: PASS at 390x664 with `--preset-return` and at 320x568.
  - check-entry-folds 320x568: 13 of 13.
  - Live DOM (`scripts/shoot-i071-axis.mjs`, `?range=1800-1950`): labels 1800, 1850, 1900, 1950 at 320x568 and 390x664.
  - I-071 readCommand: no match (exit 1) for `Math.round(xScale.invert`; it matched 2 lines at 15:25Z today.
  - Unit legs: 6 brush and 7 axis legs failed on 33a6752 and pass now; the review fixes' legs failed on their parent commits; 65 of 65 pass on 9ab1e35.
- Review: Codex, read-only, gpt-6.2-sol, medium, banner workdir checked each round. Round 1 on 97c1993: 3 findings. Two were fixed in cd1adb5: a reset left the box drawn (my change caused it); the handler rounded before the click test (pre-existing). One is DELIBERATE: a link window panned to the right rail stays flush. Round 2 on cd1adb5: 1 finding (float error read a 5-year drag as 4.9999999999998), fixed in 9ab1e35.
- Encounter: PostHog 454749, app sinusoidal-cycles, every event since 2026-12-06 17:00Z, read after the deploy: no event after 2026-12-09 07:44:23Z, so 0 arrivals since the deploy (15:58Z). Positive control: the same read shows the 4 unlabelled `/` views. no-arrival 0 of 0.

Committed with the P1 report: one AGENTS.md line naming the Render service (`sinusoidal-history`, not the slug), yesterday's Q12 #1.

<!-- findings:begin -->
- **The pre-registered walker read FAILED** (`docs/walks/2026-12-09-i071-preregistration.md`, written and committed in 8909ef9 before the deploy). A fresh helper shown only the two cropped figures from production 9ab1e35 answered, at both 320x568 and 390x664: "can't tell what the first year is … 1800 is simply the leftmost label" and "Nothing on the axis says 'starts at'". The pre-registered bar counts "can't tell" as a fail, so it fails. The live DOM labels 1800 first at both sizes (`scripts/shoot-i071-axis.mjs`). So the label is there; what fails is a reader trusting the leftmost label as the window's start.
- So I-071 stays OPEN. The snap decision is met; the label's half is not, because the closeWhen's walker leg failed. Next step, for a later session: make the first label read as the window's start (for example, a tick at the left edge that the label is attached to), then run a NEW pre-registered walker. Re-asking the same walker until it passes would be shopping for a pass.
- The walker's other claim, that "1950" is cut off at the right edge at 320x568, is REFUTED by measurement. `scripts/measure-overview-axis-edge.mjs` on production found every label inside its figure, at both sizes, on four windows. At 320x568, "1950" spans 276.1–299.9px and the figure ends at 304.0. The Modern preset's "2050" sits in the same spot, so that position predates I-071.
- Measured beside it: the first label is centred 13px right of the year's own position (1800 is at x=123, its label centred at x=136), because a label at the edge is clamped inward to fit. That may be part of why the walker would not take it as the start. HYPOTHESIS.
<!-- findings:end -->

## Recommendation

### P1 selection packet

- **Outcome + item:** I-071, "Small zoom readings". The user problem in the walker's words, as I-071's description quotes them (the walk record, `docs/walks/2026-10-25-i066.md:46-47`, states the same two findings): "I aimed at 1800–1950 and got 1801–1951. Harmless, but slightly odd." and "after zooming there is no left-edge year label, so the starting year can only be read from the text."
- **Evidence:**
  - OBSERVED · `src/components/TimeRangeBrush.tsx:131-132`: drag ends become years by `Math.round(xScale.invert(...))`, so they land on whole years. The strip spans 1600–2050 (`src/lib/siteConfig.ts:13-15`), 450 years. At a phone-width strip of about 330 px, one pixel is more than one year, so a hand aimed at a round year will usually miss it. (The px figure is an ESTIMATE from the 358 px default container in `CycleOverview.tsx:78`, not measured.)
  - OBSERVED · `src/components/CycleOverview.tsx:95`: the zoomed axis labels `xScale.ticks(4)` inside the window only. A window of 1801–1951 gets 1850/1900/1950 and no label at its left edge.
  - OBSERVED · PostHog 454749, app `sinusoidal-cycles`, every event since 2026-12-06 17:00Z, read 12-09 (`posthog-hogql-read.mjs --key-env POSTHOG_READ_API_KEY`): `$pageview` `/` unlabelled n=4 (12-08 03:07Z → 12-09 07:44:16Z); `$pageleave` `/` unlabelled n=1 (12-09 07:44:23Z); `$pageview` `/cycles/dalio` labelled n=1 (the 12-06 positive control). Limits: no person id by design, so the founder, test traffic and JS-running bots are NOT excluded.
  - MISSING · any reading of whether a real reader uses the zoom strip (`/embed` and in-page interactions are not counted; the counter records page loads only).
  - Why this and not the home first screen: 4 landings with no second page is under the 10 at which "home → a cycle page" becomes a readable candidate (yesterday's Q10 item 5). The kickoff's lead puts I-071 first among today's three due rows.
- **Permission:** lane-owned component on a lane-owned page; P4. No card is open and no freeze applies. `docs/SCREENS.md` lists HOLD 0 since 11-18 (the home chart's hold, I-077/I-078, cleared).
- **The decision (I-071 closes on a recorded decision on each):**
  1. Snap drag ends: **yes**. Each end snaps to the nearest 5 years. A pan keeps its span. Reason: a pixel spans more than a year at phone width, so whole-year rounding returns a year the reader did not aim at; 5-year steps match how the walker aimed. The readout and status line keep naming the exact window.
  2. Label the zoomed axis's edges: **yes**, the start year at the left edge when the window is not the full range. Interior ticks that collide with it drop (the existing spacing rule at `CycleOverview.tsx:88-103` already judges placed positions). Reason: the walker could read the start only from the text.
- **Next action:** improve. First command (the row's readCommand, the before-read):

```
git -C C:/dev/skylark/sinusoidal-cycles grep -n "Math.round(xScale.invert" -- src/components/TimeRangeBrush.tsx
```

  Then: unit tests for the snap (in `resolveBrushEnd`'s inputs) and the edge label (placed-position collisions at 320 and 390 px), written first and seen to fail; then the change.
- **Acceptance condition (the closeWhen):** both decisions recorded with reasons; on production, `check-brush-widened` still passes, and one pre-registered walker reads the window from the axis. Plus `check-entry-folds --width 320 --height 568` stays 13 of 13 (the home first screen has 49px spare as of 12-02). CI green, drift in sync.
- **Delivery and encounter checks:** delivery is `check-brush-widened` and the walker read on production after the deploy. Encounter: none readable. Drags are not counted, so the nearest event is a `/` `$pageview` that stays on the page; at N=4 that says nothing.
- **USER-FACING: yes.** Paths: `src/components/TimeRangeBrush.tsx`, `src/components/CycleOverview.tsx`, `src/lib/` brush helpers (`resolveBrushEnd`) and their tests.
- **Revenue:** what would make a stranger pay here is not known. Four landings in three days is no audience to ask. HYPOTHESIS: the poster (`/poster`) is the nearest thing a stranger might buy, as a print. This session takes no revenue step; the first one would be a real arrival on `/poster` (none on record).
- **HYGIENE INPUTS:**
  - (a) due rows not bearing on the choice, 2 of 3 due (`check-due-gates-dispositioned.mjs --snapshot`, "3 gate(s) due on/before 2026-12-09", 117 rows):
    - I-086 (slider label wrap at 320 px). Last read TIMED-OUT at 180000 ms (12-02); still owed one. Raise its timeout or narrow the command.
    - I-087 (variant first screens). Last read 12-02, 13 of 13. Owed a read today.
  - (b) owed child rows: none. Read: the kickoff's skylark-site ledger line, 0 of 865.
  - (c) state reads marked CROSSED: none. Non-zero reads to dispose of:
    - board cards carrying David's word, 3: 40c22bfc (spent, I-105 closed; dismiss it), plus skylark-site riders aa1f732d and a6a035a0, `answered-cards` 0 new, neither names a lane row.
    - key numbers: "no list yet".
  - Also for the close: the first `$pageleave` (above) against I-109; I-109 stays dated 12-15 until its labelled test runs.

## State Appendix

- **Section 0.**
  - Primer: `docs/cold-starts/2026-12-08.md` (no 12-09 primer); banner read.
  - Listener: 🟢 SSE alive (session hook relaunched it; hello 14:43:45Z) + loop armed by tool call. Waker ladder 3 rungs; rank 2 first refused on a stale pidfile (PID 8752 reused by svchost) and was relaunched; rank 1 fired once on purpose to wake the pane for this kickoff and was relaunched.
  - Codex: GREEN per the kickoff's machine-level probe (15:03:04Z).
  - CI: GREEN on 32ab0023 (`check-ci-status --repo-dir … --workflow ci.yml`, 1 success, 0 failures).
  - Deploy drift: in-sync, live 32ab0023 = head (`check-deployed-sha-drift --service sinusoidal-history`).
  - Harness: running 2.1.340 · fleet UNIFORM (29 of 29 panes) · installed 2.1.340 (SAME).
- **Cycle rotation:** exit 0, "no product-love cycle picks this lane today".
- **Yesterday's recommendations:**
  - I-106: executed (closed 12-08, live 1b18e8f).
  - I-105 / v1.2.1: executed (published; Zenodo concept 21998618 → record 24983184, v1.2.1).
  - I-108: executed (closed 12-08, `docs/error-tracking.md`).
  - Q10 lead items 3–6: carrying today (I-071 this round; I-086, I-087 to hygiene; I-107 12-11; I-109 12-15; held branch stays).
- **Prior retro, recurred and bears on the choice:** "words drifted past the round-0 list" — today's change carries no outward prose beyond axis numerals, so no round-0 list is owed; if P3 adds any sentence, round 0 first.

### Close

- **ACTION: DEFERRED — the start-year label failed its pre-registered walker read; next step dated · trigger 2026-12-10 (next rail session) · item I-071 · P3 5cdf5cf9.** Manager review 5a25d777: "DEFERRED (snap half live and checked; the label half failed its pre-registered walker read, so acceptance is not met)".
- **Changed since the P3 post:** the live deploy trigger read `autoDeployTrigger checksPass` (`scripts/read-render-deploy-trigger.mjs`, exit 0). Nothing else.
- **Ledger delta (continuity-edit):**
  - I-071: `decision` field written with both decisions and their reasons (snap: yes, 5 years, plus the widened, pan, still-press and rail rules; left-edge label: yes, start year only, walker read failed). Re-dated 12-09 → 12-10. The note names the next step: a left-edge tick for the start label, then a NEW pre-registered walker.
  - I-086: re-dated 12-09 → 12-16 with a re-point owed (AMENDED from the draft's bare re-date). Its check cannot see the 320px label wrap; one leg must be built before the read.
  - I-087: re-dated 12-09 → 12-16 (draft ACCEPTED); 13 of 13, re-read after the deploy too.
  - The `--run` stamps for I-071, I-086, I-087 and their `continuity/read-outputs/`.
- **Hygiene draft: 3 lines — 2 accepted · 1 amended · 0 rejected.** I-087 accepted; I-109 accepted (command none, stays 12-15); I-086 amended as above. The six READ-MUTATED lines are this lane's own I-071 edits (HEAD stayed 33a6752 while the helper read). wait-justification: "RESULT: PASS — 35 of 117 row(s) carry `waitJustification`; 0 warn / 0 info". engineering-zero: "lane sinusoidal-cycles: 0 findings, 0 unreadable".
- **Due-gate verification:** `check-due-gates-dispositioned.mjs`: "verdict: CLEAR — every gate due at Phase 0 was dispositioned", snapshot CURRENT (taken 2026-12-09).
- **Card:** 40c22bfc dismissed (the v1.2.1 release it asked for is published).
- **Pending reads:** I-071 12-10 (build, then a new walker) · I-107 12-11 (the `/embed/docs` encounter) · I-109 12-15 (a labelled load-and-leave) · I-086 and I-087 12-16.
- **Receipt:** the P3 receipt (5cdf5cf9) still holds; no bracket changed.
- **Day's record (close-session):**
  - Shipped live: commits 97c1993, cd1adb5 and 9ab1e35, live at 9ab1e351. A reader's drag on the zoom strip lands on round years, and a zoomed axis starts with its first year. Proven by check-deployed-sha-drift (in-sync), CI ci.yml green, check-brush-widened PASS and the live axis labels.
  - Held commits: none.
  - Codex r1 reviewed 97c1993. Verdict line: "Confirmed `main` at `97c19933…` with parent `33a6752f…`." 3 findings, 80,067 tokens.
  - Codex r2 reviewed cd1adb5. Verdict line: "Confirmed `main` at `cd1adb5f…`. One round-2 finding." 73,156 tokens.
  - David's cards: none answered today. 40c22bfc (answered 12-08) was dismissed today: v1.2.1 is published, and Zenodo concept 21998618 resolves to v1.2.1.
  - Engineering zero after the last push: "lane sinusoidal-cycles: 0 finding(s), 0 unreadable, nothing to waive (both counts are zero)".
