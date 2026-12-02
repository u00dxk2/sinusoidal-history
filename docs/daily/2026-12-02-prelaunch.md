# Daily report — sinusoidal-cycles — 2026-12-02 (Wednesday, MT)

## BLUF

**Shipped: every cycle page's figure is now set in the site's own faces (I-100, live at 188416b4; the change is 2b74787).** Under the design-pass flag, which is on in production:
- The ring caption ("Reference peak 1973 · period 54 years") and the hatch label ("years missing from the record") take Plex Sans Condensed 600. Before, they were Geist with a synthesised italic.
- The key under the strip takes Plex Serif 400. Before, it was upright Geist.

All three are upright now, and no word changed. On production, `check-pass-faces --cycles` went from FAIL on 20 of 20 legs to 0 off-face runs on 20 of 20. Every entry page still answers on a 320x568 first screen (13 of 13). The one cost: /cycles/modelski went from 17px to 0px spare there.

A GitHub Actions major outage held the deploy. CI made no run for a96bf4b or for the re-trigger 188416b until GitHub's backlog cleared. The run then went green and Render deployed it. Nobody is measured seeing the change (no client analytics).

**P1 picked the cycle-page figure's faces (I-100, widened).** With the design-pass flag on, which it is in production, every cycle page still draws three pieces of text under the curve in Geist, with a synthesised italic:
- the figure key ("54-year sinusoid … A shape that looks alike is not a test.");
- the peak-ring caption ("Reference peak 1973 · period 54 years");
- the hatch label ("years missing from the record").

The live `check-pass-faces` read on Kondratiev: 10 of 148 text runs are off the pass faces. On turchin-fathers-sons: 6 of 96. The check's default paths include no cycle page, which is why it missed them. P3 would set all three in the display face behind the flag, with no word changed, extend the check to all 10 cycle paths, and then, if time allows, carry the pass to `/embed/docs` and `/poster`. The packet is under Recommendation and waits for the manager review. Nothing user-facing is committed.

## What changed

- **Shipped (P3, live at 188416b4): the curve figure in the pass faces (I-100, closed).**
  - **Commits:**
    - 2b74787 is the change: `src/app/globals.css` gains two rules under `[data-dp]`, and `scripts/check-pass-faces.mjs` gains `--cycles` (the 10 paths from `cycles.json`).
    - 838f8e6 and a96bf4b are the Codex fixes.
    - 188416b is an empty commit that re-triggered CI.
  - **Faces:**
    - The ring caption (`figcaption > .font-sans`) and the hatch label (`[data-key="missing-years"]`) take the display face at 600, upright, as the caption's axis years already did.
    - The key (`[data-key="paired-series"]`) takes the text face at 400, upright.
    - The manager review's HYPOTHESIS, Serif for the key because it is a sentence, held: /cycles/perez kept its fold (0px at 320x568, unchanged). So the page key (Serif) still differs from the share card's key (Condensed, I-099). That is DELIBERATE: the card's keys are image labels.
  - **Before, on production:** `check-pass-faces https://sinusoidalhistory.com --cycles` read FAIL on 20 of 20 legs. Each of the 9 paired pages had 10 Geist runs (the key, the caption and the hatch label); turchin-fathers-sons had 6 (the caption). The three claim pages, where the figure sits below the verdict box, failed the same way, which confirms the P1 CSS hypothesis on all 10.
  - **After, on a local flag-on build:** 20 of 20 PASS, 0 off-face runs, 2830 runs (the same count as before: no text added or lost). The default prose paths PASS.
  - **Folds:** `check-entry-folds` 13 of 13 at 320x568, 360x560 and 390x664. /cycles/modelski at 320x568 went from 17px to 0px spare, because the Serif key wraps one more line; Perez stayed at 0px.
  - **Frames read by eye** (1280 and 320): Kondratiev, Perez, Modelski, Turchin (claim page) and turchin-fathers-sons (caption only).
  - **After, on production:**
    - CI ci.yml green on 188416b.
    - `check-deployed-sha-drift --service sinusoidal-history --wait`: in-sync, live 188416b4 = head.
    - `check-pass-faces --cycles`: 19 of 20 PASS plus one load timeout (turchin-fathers-sons at 390x664). Re-read alone: PASS at both viewports. So 20 of 20 read 0 off-face.
    - `check-entry-folds` 320x568: 13 of 13, the same spares as local.
  - **Strings:** the diff touches no `.tsx` or `.ts` under `src` (`git diff --stat`: `globals.css` and the check script only), so the rendered text cannot change. The 2830-run count is the same before and after. The rendered-text gate was not run; this is by inspection.
  - **Flag off:** every new selector starts with `[data-dp]`, which is absent without the flag.
  - **Codex** (gpt-6.2-sol, read-only, banner workdir checked each round):
    - r1 on 2b74787 (high): PASS with 2 Lows.
      - `--cycles` with `--paths` let `--paths` win: CONFIRMED, fixed in 838f8e6.
      - The comment and the message said all three were italic: CONFIRMED, corrected in 838f8e6 (the key was upright Geist).
    - r2 on 838f8e6 (medium): REQUEST CHANGES, 2 Lows.
      - A trailing or empty `--paths` slipped past the guard: CONFIRMED. This was the second round on the same parse, so the guard changed shape to a presence test in a96bf4b. Four edge cases reproduced, each exit 2.
      - SCREENS.md repeated the italic error: CONFIRMED, fixed in a96bf4b.
    - r3 on a96bf4b (low): PASS.
  - **Red arm:** `node scripts/check-pass-faces.mjs https://sinusoidalhistory.com --cycles` against pre-fix production printed "RESULT: FAIL — 20 page/viewport leg(s) with text not drawn in the pass faces, or not loaded (exit 1)".
  - **The CI outage:**
    - GitHub created no run for a96bf4b, nor for the empty re-trigger 188416b. githubstatus.com, fetched at 17:58:50Z, read "Actions: major_outage (updated 12/02/2026 16:50:17)" and "Webhooks: degraded_performance".
    - The orchestrator confirmed it fleet-wide (bus f85ba406).
    - The run for 188416b was created later, stamped 17:52:05Z, and went green; Render then deployed it.
    - The re-trigger commit was made before the status page was read. Once it had been read, no further re-trigger was pushed.
  - **Ledger:** I-100 closed with the live reads. Its readCommand now carries `--cycles`: the old command read no cycle page and could not see this defect. SCREENS.md's cycle-page row names the figure text and the check.
  - Receipt: USER-VISIBLE: on all 10 cycle pages, the curve figure's ring caption, hatch label and key are set in the site's Plex faces, upright, instead of Geist with a synthesised italic on the two labels — 2b74787 [proof: production check-pass-faces --cycles FAIL 20 of 20 legs (10 and 6 Geist runs) before → 0 off-face runs on 20 of 20 after; live 188416b4 = head, check-deployed-sha-drift in-sync] [coverage: Search Console page-only · last good read 2026-12-02 · founder+test excluded no] [exposure: blind — no client analytics or visitor instrument by standing choice; Search Console shows impressions, never a read · bug row I-087]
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

### Close

- ACTION: COMPLETED · item I-100 · P3 73acdd3a. The manager review (efce469e) read COMPLETED and found no defect in the shipped work.
- **Since the P3 post:** the manager's drift read shows live a23e010c = head, which descends from 188416b4. Nothing user-facing changed after P3.
- **Rendered-text gate (acceptance item 2):** not run, and replaced by inspection. The diff is CSS-only (`globals.css` and the check script, no `.tsx` or `.ts` under `src`), adds no `content:` or `text-transform` (the manager's read), and the 2830-run count is the same before and after.
- **Hygiene draft:** 2 lines, both accepted.
  - I-071 re-dated to 12-09. This is the sixth re-date, and its proof is a decision that is still not recorded.
  - I-086: `readCommandTimeoutMs` set to 600000 (stored as a number; the first write stored it as a string, so I re-set it), and re-dated to 12-09.
  - The helper's READ-MUTATED lines (`globals.css` and `check-pass-faces.mjs`) were this lane's own I-100 edits, as status 31aa0e32 said.
  - Checks: wait-justification "RESULT: PASS — 35 of 109 row(s) carry `waitJustification`; 0 warn / 0 info"; engineering-zero "RESULT: PASS — lane sinusoidal-cycles: 0 findings, 0 unreadable".
  - The untracked `continuity/read-outputs/I-086.partial.txt` (the helper's timed-out read; its own header says it is not a reading) was deleted.
- **Ledger delta:**
  - I-100 closed in P3.
  - I-087 re-dated to 12-09. Its notes name the Modelski fold cost (17px to 0px at 320x568) and the skipped text gate.
  - Minted I-102, /poster into the pass, dated 12-09: it needs its own SVG runner.
  - Minted I-103, /embed/docs into the pass, dated 12-14: a code face is decided first.
  - SCREENS.md's Embed docs and Poster rows now carry those dates.
- **Due gates:** `node C:/dev/skylark/skylark-site/scripts/check-due-gates-dispositioned.mjs` read "verdict: CLEAR — every gate due at Phase 0 was dispositioned", with "snapshot CURRENT: taken today (2026-12-02)".
- **Pending reads:**
  - 12-08: I-073.
  - 12-09: I-071, I-086, I-087, I-102.
  - 12-14: I-103.
  - 12-15: I-042.
  - 12-16: I-091, I-094, I-095, I-097.
  - 12-17: I-101.
  - About 2027-01-20: the 60-day baseline.
- Receipt: P3's line stands; nothing in it changed.

### Close-out

- **Shipped live:** 188416b4 (the change is 2b74787). A reader on any cycle page now sees the chart's caption, hatch label and key in the same faces as the rest of the page. Proved live with `check-pass-faces https://sinusoidalhistory.com --cycles` (0 off-face on 20 of 20 legs) and `check-deployed-sha-drift` (in-sync).
- **Held commits:** none.
- **Codex runs** (all gpt-6.2-sol, read-only, workdir C:\dev\skylark\sinusoidal-cycles):

  | Round | Reviewed | Effort | Verdict | Tokens used |
  |---|---|---|---|---|
  | r1 | 2b74787 | high | PASS (2 Lows) | 107,195 |
  | r2 | 838f8e6 | medium | REQUEST CHANGES (2 Lows) | 54,213 |
  | r3 | a96bf4b | low | PASS | 32,688 |

- **David cards:** none answered or open for this lane.
- **Orchestrator notes:**
  - The P1 review's Serif HYPOTHESIS was measured and taken.
  - The CI-incident note (f85ba406) matched my own diagnosis (0a739336); no further re-trigger was pushed.
  - The P3 review's carries (the Modelski cost, the skipped text gate, the I-102 and I-103 dates) are in I-087 and in the ledger.
- **Permission classifier:** refused nothing. One `npx eslint` from Bash parked for its 120s timeout and then exited 0.
- **Engineering zero:** "lane sinusoidal-cycles: 0 finding(s), 0 unreadable" (`check-engineering-zero --project sinusoidal-cycles`), and 0 open Dependabot alerts by the direct API read.
- Customer impact today: on every cycle page, the chart's labels and key now read in the site's own typefaces instead of a fallback font.
