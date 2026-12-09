# Daily report — sinusoidal-cycles — 2026-12-09 (Wednesday, MT)

## BLUF

**P1 choice: I-071, the zoom strip on the home chart.** A drag aimed at 1800–1950 should read 1800–1950, and once the chart is zoomed, its axis should show the year it starts at. Both are reading problems a cold walker named in their own words. Today the build is a proposal for the P1 review; nothing has been built.
- New since 12-08: a 4th unlabelled page view on `/` (12-09 07:44:16Z), followed 7 s later by the **first `$pageleave` on record** (07:44:23Z). The open state of I-109 ("no `$pageleave` row while `$pageview` rows exist") no longer holds. It is not I-109's test (that wants a labelled load), so it goes to the close.
- Unlabelled `/` landings since the counter went live: 4, none went to a second page. Under the readable bar of 10.

## What changed

Nothing user-facing yet (P1 is the choice). Committed with this report: one AGENTS.md line naming the Render service (`sinusoidal-history`, not the slug), yesterday's Q12 #1.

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
