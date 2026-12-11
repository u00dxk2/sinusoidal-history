# sinusoidal-cycles — 2026-12-11 (prelaunch)

## BLUF

The site's first iPhone reader arrived today (PostHog 454749, 11:00–11:04Z, iOS Mobile Safari, unlabelled). They landed on `/?focus=dalio`, then loaded `/?focus=turchin` four times in under four minutes. Each `$pageview` carries a new per-load id, so these were four full page loads, not in-app state changes. Two of them began 0.5–0.6s after the previous `$pageleave`, and a fifth load sent a `$pageleave` with no `$pageview`. That pattern looks like Safari reloading the page, and nothing in `src` sets `touch-action` or `overscroll-behavior`. Today's choice was to investigate that possible real-user failure on the home chart on iPhone. At P3, a WebKit iPhone run on production found no self-reload and no page error at 390x664 and 402x656. It also found that a `?focus=` arrival lands scrolled to the focused cycle, not at the top. So no app-side cause was reproduced and no fix shipped. Ledger row I-111 watches the next iOS visits (due 12-15). The leading explanation is now the reader re-opening the link from outside Safari: every load is `$direct`. I-107 (due today) read zero again: no visitor on `/embed/docs`.

## What changed

**The iPhone reload was investigated, and no app-side cause was reproduced (outcome (b) of the approved packet). No fix shipped.** Ledger row I-111 was minted (monitoring, due 2026-12-15).

- **Instrument:** `scripts/check-ios-touch-reload.mjs`. It runs WebKit with an iPhone user agent, `isMobile` and `hasTouch`, against production with `?synthetic=1`, through `no-analytics-playwright`, queued through heavy-gate (admitted after 21m22s in the queue).
- **Result:** "RESULT: OK — no self-reload, no page error (exit 0)" at 390x664 and 402x656, on `/?focus=turchin` and `/?focus=dalio`. Each run made 1 document load over 15s of idle plus taps and scrolls, with no page or console error.
- **Precondition read:** once the chart renders, a `?focus=` arrival lands scrolled down to the focused cycle (scrollY 1355 for Turchin, 1429 for Dalio, of about 5,000). It does not land at the top. So Safari's pull-to-refresh right after arrival would need the reader to scroll all the way back up first. The first queued run read scrollY 0 because it read before the chart rendered; the second waits for a 200px-wide svg.
- **Touch:** computed `touch-action` is `auto` all the way up from both charts. This WebKit build exposes no `overscrollBehaviorY`, so that read is UNREAD, not "none". The main chart has hover and tap handlers only.
- **Why no fix:** an `overscroll-behavior` change would take the page's refresh gesture away from every reader, and the precondition it addresses (being at scroll-top on arrival) is false for `?focus=` arrivals. The manager review said not to ship on the precondition alone.
- **Hypotheses, re-ranked on I-111:**
  1. The reader re-opened the same link from outside Safari. Every load is `$direct`, including the jump from Dalio to Turchin, and a sub-second gap from leave to load is how Safari replaces a page when an external link is tapped again.
  2. Pull-to-refresh after scrolling back to the top.
  3. A WebKit memory reload. A `$pageleave` on each load argues against it, and the page is small: 669 elements, 33 svgs.
- **Not proven:** the script's RED branch (a self-reload or a page error) was not seen to fire. It is an investigation instrument, not a gate, and nothing in CI runs it.

<!-- findings:begin -->
- **Correction to my P1 packet:**
  - (1) There were four leave-to-load gaps, not three: 22s, 2m17s, 0.54s and 0.59s (manager review 1919863c).
  - (2) "no `touch-action` … anywhere in `src`" was a wrong-literal zero. `src/components/ui/slider.tsx:34` carries Tailwind `touch-none`, and d3-brush sets `touch-action: none` on the brush (`node_modules/d3-brush/src/brush.js:210`).
  - (3) The scroll-top precondition I named as hypothesis 1 is false on arrival.
- **First iOS reader, five full loads in four minutes** (PostHog 454749, app `sinusoidal-cycles`, 2026-12-11 10:59–11:05Z, 11 events). Each per-load `distinct_id` is different (the counter's `no-client-storage` mode makes a new id per page load, `src/lib/analytics.ts:7-9`), so each `$pageview` is a separate document load. Time on each load was 9.2s (dalio), 17.9s, 3.1s, 46.1s and 1.5s (`$prev_pageview_duration` on each `$pageleave`). The gap from a leave to the next load was 22s, then 0.54s, then 0.59s.
- **An orphan `$pageleave` came at 11:04:09.175Z.** Its id (`01a264c6-50bb…`) sorts *before* the 11:04:08.479Z load's id (`…512d…`), and it has no `$pageview` and no `$pageview_id`. That is the shape I-109 has been tracking (12-06, 12-10 01:35:56Z). This time it sits next to a reload.
- **`$pageleave` now records on real loads.** iOS sent 6 of them and Android 1 (12-09), each paired with its `$pageview`. That bears on I-109's open state, which is "no $pageleave row while $pageview rows exist".
- **Hong Kong desktop loads, 09:47–11:29Z** (kondratiev, schlesinger-jr, `?focus=khaldun` ×2 from two different OSes 25s apart, `/`, `?focus=turchin`). Every one is `$direct`, none has a `$pageleave`, and the khaldun pair comes from Windows and Mac half a minute apart. HYPOTHESIS: a link scanner or preview fetcher, not a reader. Not used in the choice.
<!-- findings:end -->

## Recommendation

### P1 selection packet

- **Outcome + item:** investigate a user failure. On an iPhone, the home chart on `/?focus=turchin` reloaded the page repeatedly. No row yet; P3 mints it (or folds it into I-109, if review prefers). The reader's own words: MISSING. Their behaviour: four full loads of one URL in 3m25s, two of them starting within 0.6s of leaving.
- **Evidence:**
  - OBSERVED · PostHog 454749 · app `sinusoidal-cycles`, every event 2026-12-11 10:59–11:05Z · 11 rows: 5 `$pageview` and 6 `$pageleave`, one iOS Mobile Safari visitor in FR, each load with its own `distinct_id` and `$session_id`. Limits: no click or touch capture, so what they did on each load is unseen. Founder exclusion: not provable from a cookie-free counter. David is in MT and this is FR/iOS, so HYPOTHESIS: not the founder. My own production reads go through `no-analytics-playwright` and cannot appear.
  - OBSERVED · `src/` greps today: no `touch-action`, `touchAction` or `overscroll` anywhere. The only `location` write is `FigureScroller.tsx:154` (`if (location.href === pendingFor) write();`), which is not a navigation. So no app code reloads the page on purpose.
  - OBSERVED · `src/lib/analytics.ts:66-71`: only `focus` and `range` survive on sent URLs. A tab or calibrate change would be scrubbed, but it would also keep the same per-load id. These ids differ, so they were loads, not URL-state writes.
  - HYPOTHESIS (ranked): (1) Safari's pull-to-refresh fires when a downward touch-drag on the chart starts at scroll-top, because the chart does not claim vertical touch; (2) WebKit reloads a page whose content process was killed for memory (a crash would not normally send `$pageleave`, which counts against this one); (3) the reader refreshed or re-opened the link on purpose.
  - MISSING · no iOS reproduction on record, no real iPhone on this machine, `docs/evangelism-evidence.md` does not exist, and none of the reader's words.
  - I-107 (due today) read: 3 rows since 2026-12-07 18:00Z, `/` ×13, `/cycles/schlesinger-jr` ×1, `/cycles/kondratiev` ×1, all unlabelled; **no `/embed/docs` row**. Still no site owner has arrived. Search space: project 454749, app `sinusoidal-cycles`, `$pageview`, since 2026-12-07 18:00Z. Positive control: the same query returns 15 real rows today.
- **Permission:** a lane-owned page and lane-owned CSS/components; P4 decision class. No card open (`answered-cards`: 0 lane cards, 0 new). No freeze (`docs/SCREENS.md` HOLD 0 since 11-18). Product-love rotation: "no product-love cycle picks this lane today" (`check-cycle-rotation`, exit 0).
- **Next action:** investigate a user failure, then fix only what reproduces. First command (read-only prep, finding every touch and pointer handler on the chart):

```
git -C C:/dev/skylark/sinusoidal-cycles grep -n -E "onTouch|onPointer|touchstart|touchmove|pointerdown|preventDefault" -- src
```

  Prep before review: a WebKit iPhone-13 run (`scripts/lib/no-analytics-playwright.mjs`) on production `/?focus=turchin&synthetic=1` that records scroll position on arrival, the computed `touch-action` on the chart and brush, the JS heap, and any console error. It also records whether a vertical touch-drag starting on the chart is handled by the page or by the chart. Playwright cannot fire Safari's own pull-to-refresh, so that leg is the precondition (the drag reaches the document at scroll-top), not the reload itself. Nothing is committed before the P3 go.
- **Acceptance condition:** one of these, stated with its evidence on the new row: (a) a reproduced app-side path to the reload, with a scoped fix (candidate: `overscroll-behavior-y: contain` and/or `touch-action` on the chart region, a choice for review because it changes the page's refresh gesture), live, plus `check-brush-widened 390x664 --preset-return` PASS, `check-entry-folds --width 320 --height 568` 13 of 13, and vertical page scroll over the chart still working at 390x664 in WebKit; or (b) no app-side path found, so the row stays open with the three hypotheses dated, and the next iOS arrival read is the trigger.
- **Delivery and encounter checks:** delivery is the WebKit run above on production after any deploy. Encounter: the next non-synthetic iOS `$pageview`. The failure shows as ≥2 loads of one URL within 60s with ≤1s from leave to load. One iOS visit is readable (N = 1, so OBSERVED on that visit only). Read at P5 and again on 12-15, beside I-109 and I-110.
- **USER-FACING: yes** (if a fix ships). Candidate paths: `src/app/globals.css` or the chart components (`src/components/CycleOverview.tsx`, `src/components/Viz.tsx`, `src/components/TimeRangeBrush.tsx`), a new check script under `scripts/`, `continuity/items.json`.
- **Revenue:** what would make a stranger pay is not known. HYPOTHESIS, unchanged: a print of `/poster`. This session takes no revenue step: `/poster` has no real arrival on record (today's read: 0 `/poster` rows), and the first step waits on one.
- **Grok:** none. This lane minted no Grok row on 12-10 (12-10 packet: "Grok: none").
- **Prior-retro finding that bears on the choice:** "Q7 — wait and waste": vitest, typecheck and the Playwright shoot ran outside heavy-gate on 12-10. Today's WebKit run and any test run go through `C:/dev/manager/shared-tools/heavy-gate/heavy-gate.mjs`, after a processor-queue read.
- **Banner vs lead:** they agree. I followed the banner's due set (I-107 only today).
- **HYGIENE INPUTS:**
  - (a) Due rows not bearing on the choice: I-107 (read above; zero encounter, trigger unchanged, re-date). Read: `check-due-gates-dispositioned --snapshot`, "1 gate(s) due on/before 2026-12-11", 118 rows swept.
  - (b) Owed child rows: none. Read: the kickoff's skylark-site ledger line, 0 of 865.
  - (c) State reads marked CROSSED: none. Non-zero reads to dispose of:
    - board cards carrying David's word: 1, a6a035a0 (a skylark-site rider, SendGrid sender reputation). It names no lane row; `answered-cards` 0 new.
    - key numbers: "no list yet" (`docs/key-metrics.json` absent).
  - Not due, bearing on a row: I-109 (12-15) now has paired real `$pageleave` rows plus a fresh orphan beside a reload (findings above). Put it in the note on that row; don't change its date today.

## State Appendix

### Section 0

- Listener: 🟢 SSE alive (session start 15:39:34Z, hello 15:39:41Z, slug sinusoidal-cycles; hook-relaunched pid 26988) + the wake armed by tool call; waker rungs 1–3 running (rank 1 relaunched after a wake-shorten FIRE).
- Codex: GREEN (the kickoff's `[codex-probe: GREEN …]` line, 15:43:43Z).
- CI: GREEN, `check-ci-status --workflow ci.yml`, 5247f7ede8, 1 success, 0 failures. Drift: `check-deployed-sha-drift --service sinusoidal-history` in-sync, live 5247f7ed = head.
- Harness: running 2.1.345 · fleet UNIFORM (30 of 30 panes) · installed 2.1.345 (SAME). The tool notes CHANGED against its 09-18 record; this is a read, not a stop.
- Recs yesterday (12-10 packet): I-071 label half executed (live a4073d8, closed 12-10). I-107 carried to today → read above. I-086, I-109, I-110 carried to their dates.
- Due reads: `--snapshot` written, 1 due (I-107), run by its readCommand from PowerShell (exit 0, 3 rows).

### Close

- **ACTION: COMPLETED** · item I-111 · P3 805b1d05. The acceptance condition in force was the packet's outcome (b), held by the manager review 1919863c and confirmed COMPLETED in review e4d5a577. No app-side reload path was reproduced; I-111 is open with dated hypotheses and the next iOS arrival as its trigger.
- **Changed since P3:**
  - I-111 `onTrigger` was re-numbered to match its notes (manager defect): (1) re-opening from outside Safari, (2) pull-to-refresh, (3) a memory reload.
  - Encounter: no behaviour shipped. The pending encounter is I-111's next non-synthetic iOS `$pageview`, read 2026-12-15.
- **Ledger delta (continuity-edit):**
  - I-107 re-dated 12-11 → 12-15 (hygiene draft ACCEPTED);
  - I-109 note appended, date unchanged (AMENDED: the draft gave the text but no command);
  - I-111 `onTrigger` replaced.
  - I-111 was minted at P3 (e46e0ab).
- **Hygiene draft:** 2 lines, 1 accepted, 1 amended, 0 rejected.
  - READ-MUTATED, quoted: "READ-MUTATED I-107 scripts/check-ios-touch-reload.mjs — NOT named in the readCommand: may be the lane's own concurrent P3 edit". It was: this lane's script (status aa6f294a).
  - check-wait-justification: "RESULT: PASS — 35 of 118 row(s) carry `waitJustification`; 0 warn / 0 info".
  - check-engineering-zero: "RESULT: PASS — lane sinusoidal-cycles: 0 findings, 0 unreadable".
- **Verify:** `check-due-gates-dispositioned` (no flag) printed "verdict: CLEAR — every gate due at Phase 0 was dispositioned", with the snapshot CURRENT (taken 2026-12-11).
- **Pending reads:** 12-15: I-042, I-107, I-109, I-110, I-111 · 12-16: I-086, I-087, I-091, I-094, I-095, I-097 · 12-17: I-101.
- **Receipt (unchanged from P3):** USER-VISIBLE: none — the iPhone reload investigation found no app-side cause, so nothing shipped.

### Session close-out (10:25 MT)

- **Shipped live:** nothing user-facing. Commit e46e0ab (the investigation script and I-111) and commit af9691e (the close) are both green on ci.yml (`check-ci-status --wait`: "GREEN after 2 poll(s), 82s" and "GREEN after 1 poll(s), 7s").
- **Held:** branch `held/search-day-build` (030d293), unchanged; ask before deleting it. No saved Codex prompt is owed.
- **Codex runs:** 0 (no product diff).
- **Cards:** none of this lane's answered today.
- **Engineering zero:** "lane sinusoidal-cycles: 0 finding(s), 0 unreadable, nothing to waive".
- **Retro:** bus msgId 6af307f6.
- **Processes:** listener pid 26988 and waker rungs pids 67280 (rank 1), 41208 (rank 2) and 41856 (rank 3). Each was found by a `Win32_Process` command line naming this lane, then stopped by PID at the close.
