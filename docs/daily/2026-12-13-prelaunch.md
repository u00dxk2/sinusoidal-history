# sinusoidal-cycles — 2026-12-13 (prelaunch)

## BLUF

**Shipped (P3), live 2c29f363:** a reader can now send a cycle to someone. "Send this cycle" sits under the answer on the focused card and on all ten cycle pages. It opens the phone's share sheet with the cycle page's link. Without a share sheet it copies the link and says so. If neither works, it shows the link to copy by hand. After a moved slider, it says first that the link opens the published cycle. Six of the ten link previews said the record was "too short to test the period"; they now say "too short for this site's test". `check-send-cycle` on production: 570/570. Nobody has arrived since the deploy (0 events).

**P1 choice: I-113, a way to send a cycle to someone.** This project's bar is a reader sending a cycle page to the friend who quoted that cycle at them. The site has no control for that. A reader who copies the address bar from the focused card sends `/?focus=turchin`, and its preview says only "Sinusoidal History": no Turchin, no verdict. Each cycle's own page previews with the cycle's name and a card that answers "Does it hold up?". P3 adds one control to the focused card and to every cycle page, and it always hands over the cycle page's link. Nothing is due today; the next dated reads are on 12-15.

## What changed

**I-113 shipped and met its closeWhen on the live read (monitoring for the outcome).**

- **Commits:** 358db49 (the control, both placements, the preview wording, `sentPreviews.json` and its test, `check-send-cycle`), bab4cae and 4c5b3a6 (Codex r1 and r2 fixes), b3ccfbe and 2c29f36 (the check). CI ci.yml green on 2c29f363. `check-deployed-sha-drift --service sinusoidal-history --wait`: "live commit IS the branch head" after 95s.
- **What the reader gets:** the link is always the bare `/cycles/<slug>` page, whose preview names the cycle and carries its "Does it hold up?" card. The share call passes the URL alone, so the preview's words are the page's own. The control sends no event and stores nothing, so `/colophon#privacy` stays true as written.
- **The preview wording:** six descriptions changed from "The paired record is too short to test the period." to "The paired record is too short for this site's test." (`src/lib/cycleRoutes.ts`). The 3.0-period floor is this site's rule, as the card already said. All ten titles, descriptions and card alt texts are pinned in `src/lib/sentPreviews.json`, read by `sentPreviews.test.ts` and by the check against the served pages.
- **Before** (production ae35bd36, 320x568): `check-send-cycle` "4/40 PASS": 30 FAILs for the missing control and 6 for the old descriptions.
- **After** (live 2c29f363): `check-send-cycle` "570/570 PASS (10 cycles)", at 390x664, 320x568, 1280x800 and 256x600. `check-entry-folds` "OK: 13 of 13" at 390x664, 360x560 and 320x568. `check-focused-calibrate` "324/324 PASS (9 paired cycles)". `check-holds-up-line` "RESULT: 46/46 PASS · 0 FAIL · 0 UNREAD". Frames read: the shown link at 320 on `/cycles/dalio`, the moved-slider note on the Perez card.
- **Every leg seen red:** a local build with one planted fault per leg read "34/180 PASS"; each of the 15 leg kinds failed on all 10 cycles, or on the 6 changed previews. The files were restored and `git status -- src` was clean afterwards.
- **Codex** (gpt-6.2-sol, medium, read-only, through `codex-review-launch`; every banner workdir `C:\dev\skylark\sinusoidal-cycles`):
  - r1 on 358db49: every factual sentence in the ten previews HOLDS, with no REFUTED-AS-WRITTEN. Control findings fixed in bab4cae: an in-app browser with no share targets rejects with the same error as a closed sheet, so a press could end in silence; a status hid the moved-slider note; the fallback could not be reached by keyboard. Kept as they are: Turchin's 183-character description (verdict first, its scope in the card), and "Not testable on its paired record" when a headline is lifted alone.
  - r2 on bab4cae: a retry cleared a link already shown, and the attempt counter discarded an earlier result. That was the second round on lost results, so the counter was deleted (4c5b3a6).
  - r3 on 4c5b3a6: two edges accepted. Two answers landing in the same render can drop a "copied" line. An in-app browser whose share getter itself throws leaves a press silent. Check-header corrections went into b3ccfbe.
- **Local measurement fix (2c29f36):** at 256x600 the moved-slider note read as overflowing on 9 of 10 cards while the row's height was unchanged. The check measured the inline box, which runs past the line height. Measured by its block it sits 1px inside the row: 60/60.
- **Found, not caused:** `check-calibrate-tab` reads 86/93 on production ae35bd36 and on this build alike (the picker's second chip opens the same cycle; hand-opening Calibrate at 320x568 scrolls 706 to 662). Minted as I-114.
- **Encounter:** no-arrival. PostHog 454749, app `sinusoidal-cycles`, every event since 2026-12-13 19:20Z: 0 rows. Positive control: the same query from 12-06 returned 31 rows, the latest at 2026-12-13 14:09Z. My runs go through `no-analytics-playwright` and cannot appear. A press is unseen by design.

## Recommendation

### P1 selection packet

- **Outcome + item:** improve. I-113: a reader who wants to pass a cycle on can do it from where they are reading, and what arrives carries the verdict. The reader's own words: MISSING. The bar's version, a hypothesis: "look, someone actually checked."
- **Evidence:**
  - OBSERVED · production HTML for `/?focus=turchin`, read today with a link-preview user agent · 1 cycle · `og:title` "Sinusoidal History", `og:image` `/og`, no cycle name and no verdict on that cycle. `src/app/(app)/page.tsx:16-21` sets one static metadata block for every `?focus=`, so the other nine get the same.
  - OBSERVED · production HTML for all ten `/cycles/<slug>` pages, same kind of read · every title names its cycle or asks its question, and every page has its own card `/og?cycle=<id>`, whose alt text answers "Does it hold up?". For nine the answer is "Not testable on its paired record"; for the fathers-and-sons cycle it is "No paired data series". In the preview text (not the image), the three claim pages carry that headline, six say the record is "too short to test the period", and the fathers-and-sons page says it has no series. No title carries a verdict.
  - OBSERVED · `src/`, searched today for `navigator.share`, `navigator.clipboard`, "Copy link" and "Share" · 2 hits, the embed-snippet button and the citation button. Neither hands over a page link.
  - OBSERVED · PostHog 454749, app `sinusoidal-cycles`, 2026-12-06 17:00Z to today · 31 rows: 22 unlabelled `$pageview`, 8 `$pageleave`, 1 labelled synthetic. Of the 22 page views, 14 are `/?focus=<cycle>`, 3 a cycle page, 3 `/`, 1 `/cycles` and 1 `/about`. So the focused card is where most loads land, and it is the surface with the empty preview.
  - LIMITS on that read · loads are not people. Five of the 14 are one iPhone visitor on 12-11. None of the desktop page views has a matching `$pageleave`, so some may be automated (HYPOTHESIS). Every row is `$direct`, so how anyone got the link is unknown.
  - OBSERVED · Search Console, 2026-11-13 to 2026-12-13 · 102 impressions, 2 clicks, average position 21.1. Search is not bringing readers yet, so a link passed on by a reader matters more.
  - OBSERVED, synthetic · finding 7 of `docs/journey-walk-2026-10-14.md`, "No share action on the cycle page", was marked Carried and never got a row. I-113 is that row.
  - MISSING · any real share, and any reader asking for one. The bar reads UNMEASURED. `docs/evangelism-evidence.md` does not exist.
- **Permission:** lane-owned components, one new check script. No ruling covers it: `docs/` and `continuity/` hold no decision against a share control. No card is open (`answered-cards`: 0 lane cards, 0 new). No freeze covers the surface. Rotation: "no product-love cycle picks this lane today" (exit 0).
- **Next action:** improve. First command, the check that must be red before anything is built:

```
node C:/dev/skylark/sinusoidal-cycles/scripts/check-send-cycle.mjs https://sinusoidalhistory.com
```

  Run today through heavy-gate on production (ae35bd36): "10/70 PASS (10 cycles)", exit 3. All 60 failures are the missing control (10 cycles, 2 surfaces, 3 sizes). The 10 passes are the previews. Only leg 1 has been seen red: the share, copy, blocked and cancelled legs stop behind it, so P3 owes each of those a red arm on the built control.

- **Plan for P3:**
  - One small client component, used on both surfaces. It opens the share sheet where the browser has one. Otherwise it copies the link and says so. If the copy is blocked, it says that and leaves the link selected. It reuses `src/lib/copySnippet.ts`, which already separates those outcomes.
  - The link is always `https://sinusoidalhistory.com/cycles/<slug>`, with nothing added to it. A reader who has moved the sliders still sends the published cycle.
  - On a cycle page it sits after the verdict sentence, so no first screen moves. On the card it sits beside the verdict or under the chart; P3 picks from frames.
  - The words are written from the round-0 fact list (`docs/claims/i113-round0-claims.md`, Sonnet helper, 45 facts on topics 1-5 plus a checker list that is PARTIAL), then get a Codex claims pass before the first commit.
  - The control sends no event and stores nothing, so the colophon's privacy text stays true unchanged.
- **Not in scope:** giving `/?focus=` its own preview. That would make the home page render per request. Anyone who still copies the address bar gets today's empty preview.
- **Acceptance condition:** on production, `check-send-cycle` passes for all ten cycles, on both surfaces, at 390x664, 320x568 and 1280x800. It is seen RED on today's build first. `check-entry-folds` still reads 13 of 13 at 390x664, 360x560 and 320x568, and `check-focused-calibrate` still passes at its default sizes.
- **Delivery and encounter checks:** delivery is that check on production after CI is green and the deploy is live. Encounter: the first unlabelled `$pageview` on `/?focus=` or `/cycles/<slug>` after the deploy, readable at N = 1 as "someone was shown the control", never as a use. The control sends no event, so a press is blind by design. The outcome is an unprompted share or mention, which no instrument here can see.
- **USER-FACING: yes.** Paths: a new component under `src/components/`, `src/components/CycleFacet.tsx`, `src/app/(app)/cycles/[id]/page.tsx`, `scripts/check-send-cycle.mjs`, `continuity/items.json`.
- **Revenue:** no step this session. What a stranger would pay for is unknown; the standing guess is a print of `/poster`, which has 0 page views in today's read. This change brings that nearer only if it brings readers.
- **The kickoff's other candidate:** the Calibrate tab's live check was set aside, as the kickoff asked. It is a check, not something a reader meets.
- **HYGIENE INPUTS:**
  - (a) Due rows not bearing on the choice: none — read `check-due-gates-dispositioned --snapshot`, "0 gate(s) due on/before 2026-12-13", 120 rows swept.
  - (b) Owed child rows: none — read the kickoff's skylark-site ledger line, 0 of 865.
  - (c) State reads marked CROSSED: none — read every kickoff state line. Not crossed, noted: 2 skylark-site rider cards (37b8b2fc, a6a035a0) that name no lane row; key numbers "no list yet".

## State Appendix

### Section 0

- Primer: `docs/cold-starts/2026-12-12.md`, read whole (written yesterday; no 12-13 primer).
- Listener: 🟢 SSE alive (session start 16:43:16Z, hello 16:43:34Z), wake armed by tool call. Waker rungs 1-3 launched; rank 1 fired once to surface the kickoff and was relaunched.
- Codex: GREEN (the kickoff's `[codex-probe: GREEN …]` line, 16:43:22Z).
- CI: GREEN, `check-ci-status --workflow ci.yml`, ae35bd3655, 1 success, 0 failures. Drift: `check-deployed-sha-drift --service sinusoidal-history`, in-sync, live ae35bd36 = head.
- Harness: running 2.1.346 · fleet UNIFORM (29 of 29 panes) · installed 2.1.346 (SAME).
- Recs yesterday (the 12-12 packets): I-086 executed (c61ba47, live) and I-112 executed (7be48ba, live). Both are monitoring.
- Due reads: `--snapshot` written, 0 due.

### Close

- **ACTION: COMPLETED** · item I-113 · P3 3c1dd1bd. The acceptance condition in force was the P1 packet plus the review's three additions. The manager review of 3c1dd1bd confirmed it COMPLETED.
- **Changed since P3:** nothing on the surface. One finding fate was missing from P3, and it is recorded here.
  - **Kondratiev's description: KEPT as written, with this reason.** It says "…plotted against US TFP growth (annual, unsmoothed). The paired record is too short for this site's test." Codex r1 marked it HOLDS, and its finding (Low) asked only for a sharper word. The record named in the sentence before "paired record" is the judged annual cut. The card alt says "Judged on US TFP growth (annual, unsmoothed)", and the page's "Judged on · why?" link explains the two labels. Changing "paired" to "annual" would make this the one description of the six that differs. That is not worth a second preview change on a page with no recorded visitor.
- **Ledger delta (continuity-edit):**
  - I-113 minted at P1. At P3 it moved open → monitoring. Its readCommand is now `check-send-cycle` on production (570/570), with nextEvaluation 2026-12-16.
  - I-113's onTrigger holds the encounter and outcome query (PostHog 454749 since 2026-12-13 19:20Z). With no outcome by 2027-01-13, the row closes as "outcome unreadable at this traffic".
  - I-114 minted (open, P3, 2026-12-17): `check-calibrate-tab` reads 86/93 on production ae35bd36 and on this build alike. Found by this work, not caused by it.
- **Hygiene draft:** 0 lines (0 accepted, 0 amended, 0 rejected). READ-MUTATED: none, 0 reads guarded.
  - check-wait-justification: "RESULT: PASS — 35 of 121 row(s) carry `waitJustification`; 0 warn / 0 info". Re-run after the I-114 mint: "35 of 122".
  - check-engineering-zero: "RESULT: PASS — lane sinusoidal-cycles: 0 findings, 0 unreadable". Dependabot 0 open; Sentry has no registered project for this lane.
- **Verify:** `check-due-gates-dispositioned` reads "verdict: CLEAR — every gate due at Phase 0 was dispositioned", snapshot CURRENT (taken 2026-12-13).
- **Pending reads:**
  - 12-15: I-042, I-107, I-109, I-110, I-111
  - 12-16: I-087, I-091, I-094, I-095, I-097, I-113 (encounter)
  - 12-17: I-101, I-114
  - 12-19: I-086
  - 2027-01-12: I-112
  - 2027-01-13: I-113 (outcome)
- **Receipt:** unchanged from P3 3c1dd1bd. Exposure is no-arrival 0 of 0, and the outcome is open.

### Session close-out (12:50 MT)

- **Shipped live:** commits 358db49, bab4cae, 4c5b3a6, b3ccfbe and 2c29f36. A reader can now send any cycle to someone from the focused card or its page, and the link's preview carries that cycle's "Does it hold up?" answer. Proven live by `check-send-cycle` on 2c29f363 ("570/570 PASS (10 cycles)") and `check-deployed-sha-drift --wait` ("live commit IS the branch head").
- **CI:** ci.yml green on 2c29f363. 3eea435 and 93f82b8 are docs and ledger only.
- **Held:** branch `held/search-day-build` (030d293), unchanged; ask before deleting it. No commit is held and no saved Codex prompt is owed.
- **Codex runs (3):** every run on gpt-6.2-sol at medium effort, chosen at launch, read-only, through `codex-review-launch.mjs`, banner workdir `C:\dev\skylark\sinusoidal-cycles`.
  - r1 reviewed 358db49. Verdict line: "The six short-record descriptions hold under the site's own test rule. All ten period and reference-peak values match the catalogue." Tokens used: 86,766.
  - r2 reviewed bab4cae. Verdict: "The promise is false" (a retry and a remount could drop a result). Tokens used: 61,808.
  - r3 reviewed 4c5b3a6. Verdict: "Two answers can land before React commits either one" (accepted). Tokens used: 39,574.
- **Cards:** none of this lane's answered today. The orchestrator's notes were each acted on: the P1 review's three additions (all shipped), the 8-helper cap b75c0925 (no helper was running when it arrived; one at a time after), and the heavy-gate note 0c37bb35 (the job was re-queued at 2 slots).
- **Engineering zero:** "lane sinusoidal-cycles: 0 finding(s), 0 unreadable, nothing to waive (both counts are zero)"; Dependabot 0 open, read from GitHub at 19:50Z.
- **Permission classifier:** refused nothing today.
- **Retro:** bus msgId e7c48559.
