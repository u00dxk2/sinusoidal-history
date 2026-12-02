# Daily report — sinusoidal-cycles — 2026-12-02 (Wednesday, MT)

## BLUF

**P1 picked the cycle-page figure's faces (I-100, widened).** With the design-pass flag on, which it is in production, every cycle page still draws three pieces of text under the curve in Geist, with a synthesised italic:
- the figure key ("54-year sinusoid … A shape that looks alike is not a test.");
- the peak-ring caption ("Reference peak 1973 · period 54 years");
- the hatch label ("years missing from the record").

The live `check-pass-faces` read on Kondratiev: 10 of 148 text runs are off the pass faces. On turchin-fathers-sons: 6 of 96. The check's default paths include no cycle page, which is why it missed them. P3 would set all three in the display face behind the flag, with no word changed, extend the check to all 10 cycle paths, and then, if time allows, carry the pass to `/embed/docs` and `/poster`. The packet is under Recommendation and waits for the manager review. Nothing user-facing is committed.

## What changed

- Section 0:
  - Primer: `docs/cold-starts/2026-12-01.md` (no 12-02 file). Its first action, the snapshot, matched: 3 due today (I-071, I-086, I-087).
  - Listener: 🟢 SSE alive. The session-start hook restarted the listener at 2026-12-02T15:33:07Z (pid 45628), followed by hello and a replay of 0. The loop is armed by `ScheduleWakeup`. All three waker rungs ran; rank 1 fired a wake-shorten for this kickoff and was relaunched.
  - Codex: GREEN, from the kickoff's probe line (15:41:35Z, execute and write proved).
  - CI: GREEN on f7263e58f2 (`check-ci-status --workflow ci.yml`, exit 0). The kickoff composer read UNKNOWN (a gh timeout). Drift: in-sync, live f7263e58 = head (`check-deployed-sha-drift --service sinusoidal-history`).
  - Harness: running 2.1.334 · fleet UNIFORM (28 of 28) · installed 2.1.334 (SAME).
  - Due gates: `3 gate(s) due on/before 2026-12-02` (snapshot `tmp/due-gates-snapshot.json`, taken once; 109 ledger items swept). All three were run through `--run` and stamped, each exit 0:
    - I-071: `TimeRangeBrush.tsx:131-132` still on `Math.round`.
    - I-086: 81 of 81 PASS in 165s; no leg measures the label wrap.
    - I-087: 13 of 13 at 320x568; / 49px spare, /cycles/perez 0px.
  - Product-love rotation: no cycle is due (`check-cycle-rotation`: evangelism-bar, 28 days of a 30-day cadence, exit 0).
  - Cards: `answered-cards` reads 0 for this lane, plus 4 portfolio-wide riders, none new.
  - Working tree: one modified file, `continuity/continuity-disposition-events.jsonl`. It holds 8 events from the 12-01 round-2 close (I-099 closed, I-100 and I-101 minted, I-097 noted) that were not committed with it. Kept and committed with today's stamps.
- Recs yesterday: one, I-099, the share card in the site's faces. Executed, live at b3bacfb3 (P3, manager review, no defect found). Its round-2 close named I-100 as the next face, and that is today's choice.

## Recommendation

### P1 selection packet

The packet as posted is `tmp/p1-packet-2026-12-02.md`. Its substance:

- **Outcome + item:** I-100, widened from the figure key to every text run in the cycle-page figure, on all 10 pages, behind the design-pass flag. The user problem is a HYPOTHESIS: "the chart's labels look like they came from a different site than the page around them."
- **Evidence:**
  - OBSERVED · `check-pass-faces` live, `--paths /cycles/kondratiev,/cycles/turchin-fathers-sons`, both viewports: FAIL. Kondratiev 10 of 148 runs (214 Geist glyphs), turchin-fathers-sons 6 of 96 (34). The runs are the key `p[data-key="paired-series"]` (`CycleCurveFigure.tsx:241-258`), the caption (`:217-232`, 600 italic) and the hatch label (`:189-211`, 400 italic). Control: about 900 to 1,075 Plex Sans Condensed SemiBold glyphs and about 6,500 Plex Serif glyphs on the same pages.
  - HYPOTHESIS, read from the CSS: the cycle-page pass rules (`globals.css:215-298`) reach none of the figure's three elements on the two pages read. The three claim pages were not read.
  - OBSERVED · Search Console, 2026-11-02 to 12-02, page-only: 80 impressions and 2 clicks (both on `/`). At least 27 impressions went to the cycle pages, and the list was truncated at the row limit.
  - OBSERVED · `/embed/docs` and `/poster` carry no `[data-dp]` root (CANNOT JUDGE).
  - MISSING · any reader's reaction, shares and analytics (none by standing choice).
- **Permission:** lane-owned, inside the live design-pass system (I-087); gated on `[data-dp]`, which is covered by the tested rollback. No word changes, so no claims pass is owed. A Codex code review (rule 3).
- **Next action (improve):** add pass rules for the figure under `[data-dp]` (display face, upright) and extend `check-pass-faces` to the 10 cycle paths. Red read first:

  ```
  node C:/dev/skylark/sinusoidal-cycles/scripts/check-pass-faces.mjs https://sinusoidalhistory.com --paths /cycles/kondratiev,/cycles/turchin-fathers-sons
  ```

- **Acceptance:**
  1. The check covers 10 cycle paths and reads 0 off-face at both viewports: red today, green locally with the flag on and then on production.
  2. The rendered-text gate reads no string change.
  3. Flag off, nothing changes.
  4. Folds are 13 of 13 at 320, 360 and 390; Perez is at 0px today.
  5. I read the frames by eye.
  6. A Codex review with dispositions, CI green, drift in-sync, I-100 closed and SCREENS.md updated.
  - Go big, only after those: `/embed/docs` and `/poster` into the pass with their own check legs. `/embed` ships only with an iframe check, or stays NEXT with a date.
- **Delivery and encounter:** production reads after the deploy. Encounter is unmeasured (no client analytics; at least 27 cycle-page impressions a month, 0 clicks).
- **Revenue:** the most plausible paid object is a physical print (the poster). No paid step is taken this session; the demand read is at about 2027-01-20. Revenue: none (RevenueCat snapshot); Stripe UNREAD.
- **USER-FACING: yes.** `src/app/globals.css`, maybe `src/components/CycleCurveFigure.tsx` (attribute only), `scripts/check-pass-faces.mjs`, `docs/SCREENS.md`, `continuity/items.json`, plus the poster and embed-docs files for the go-big leg.
- **HYGIENE INPUTS:**
  - (a) 2 due rows not bearing on the choice:
    - I-071: read, exit 0; still `Math.round`, no decision recorded.
    - I-086: read, 81 of 81; the wrap is unmeasured.
  - (b) none: 0 of 860 owed.
  - (c) 3 CROSSED reads:
    - dated gates: 3 of 3, all read today;
    - cards: 4 riders, 0 new;
    - HEAD CI: UNKNOWN at compose, re-read GREEN, drift in-sync.

## State Appendix

- HEAD f7263e5 at P1. Live f7263e58.
- Snapshot: `tmp/due-gates-snapshot.json` (3 due).
- Live faces read: the JSON is at `C:\Users\david\AppData\Local\Temp\claude\17513fc36ecaa17b\41ea52f8-a69a-4589-86cc-1a9ee26c0597\scratchpad\pass-faces-live.json` (session scratch, not durable). The counts above are copied from it.
