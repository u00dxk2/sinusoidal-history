# sinusoidal-cycles — 2026-12-29 (prelaunch)

## BLUF

**Nothing needs doing today, so this lane proposes a short day.** There are no security alerts, no failing build and no due row. The live site is the newest commit. Search Console shows 66 impressions and 0 clicks from 12-13 to today, against 64 and 0 yesterday. The next real read is 2027-01-04: did Google come back to the rewritten pages?

No first command — every open row is dated 2027-01-04 or later.

## What changed

- **Nothing a reader sees.** One new internal script reads when Google last fetched the rewritten pages: not since the rewrite, on all five.
- **Seven page views since yesterday's read, none labelled as ours.** Six came within 92 seconds on odd window widths, which looks automated. One Kondratiev page load lasted about 3 seconds. Whether it was a person is UNREAD.

## Recommendation

### P1 selection packet

- **Outcome + item:** no eligible action. The blocking row is W-005 (search clicks after the rewrite), due 2027-01-04. User's words: MISSING. No reader has written.
- **The four questions:**
  - **Smallest harm to stop:** none found that a real person has met.
  - **How many people a change would reach:** close to 0. I-115 (embed ignores hyphenated names) has 0 people on record, and the page-view counter does not run on `/embed`, so its current reach is UNREAD. I-116 (tabs shift on phones) could reach at most the 4 unlabelled phone-width loads of the last 14 days, and at least 2 of those were our own walk.
  - **What it costs a visitor:** I-115 shows an empty chart to anyone who types the hyphenated name. I-116 moves the tabs 25 to 44px, once. Neither has been met by a known reader.
  - **What the rule does today:** the hold keeps the Dalio and Strauss-Howe pages, the sitemap and the `/cycles` title unchanged until 01-04, so the search change can be measured.
- **Evidence:**
  - OBSERVED · Search Console, 2026-12-13 to 12-29 · 66 impressions, 0 clicks, average position 21.3 · the last 2 to 3 days are not in yet. Positive control: the same read from 12-01 shows 127 impressions and 1 click.
  - OBSERVED · PostHog 454749, app `sinusoidal-cycles`, the 14 days to 2026-12-29 16:16Z, not labelled synthetic · 73 page views, 8 page-leaves, 4 page views under 500px wide. Loads are not people, and `/embed` is not counted.
  - OBSERVED · Dependabot 0 open, CI green on 3ad43ced, live commit = head. No Sentry project is registered for this site, so there is no Sentry count.
  - MISSING · any reader's words, and any share. The bar reads UNMEASURED.
- **Permission:** both candidates are lane-owned, open and dated 2027-01-31. No lane card is open. Rotation: "no product-love cycle picks this lane today".
- **Next action:** none. What resumes work: the 2027-01-04 read, a security alert, an error, or a reader's report.
- **Acceptance condition:** the day closes with 0 alerts, green CI, the live commit equal to head, and W-005 still dated 2027-01-04.
- **Delivery and encounter checks:** not applicable, because nothing ships.
- **USER-FACING: not applicable.** No path changes except this report and the close documents.
- **Revenue:** no step this session. With 0 search clicks in the window, there is almost no stranger to offer anything to. The standing guess, a print of `/poster`, is untested. The first step is the 01-04 read.
- **HYGIENE INPUTS:**
  - (a) Due rows: none — read the kickoff's "dated gates due today" and this session's `--snapshot`, 0 due of 124 rows.
  - (b) Owed child rows: none — read the kickoff's skylark-site ledger line, 0 of 891.
  - (c) State reads marked CROSSED: none — read the kickoff's state reads. Stale-actionable is 0 of 12.

## State Appendix

### Section 0

- Primer: `docs/cold-starts/2026-12-28.md`.
- Listener: 🟢 SSE alive (session start 15:59:36Z, last hello 16:13:42Z), wake armed by tool call, waker rungs 1 to 3 launched.
- Codex: GREEN (the kickoff's probe line, 16:02:40Z). Not used at P1.
- CI: GREEN on 3ad43ced (1 success, 0 failures). Drift: in-sync, live 3ad43ced = head.
- Harness: running 2.1.358 · fleet UNIFORM (29 of 29 panes) · installed 2.1.358 (SAME).
- Recs yesterday: executed (I-097, chart file downloads, closed in `f2e61c9`).
- Due reads: 0 due on or before 2026-12-29, from the session's one `--snapshot`.

### Close

ACTION: NEVER-DISPATCHED · item W-005 · P1 496cd0be

- **Why:** the manager review accepted the short day ("nothing selected to build after your P1, so there is no P3 today"). Meanwhile this session did the P1 reads and this close.
- **Changed since the P1 post:** one new read-only script, `scripts/read-google-last-crawl.mjs`, and the two rows below.
- **Hygiene draft:** ABSENT, because the helper runs in P3 and there was no P3. The checks were run by hand:
  - `triage-due-rows`: 0 open rows due on or before 2026-12-29.
  - `check-due-gates-dispositioned`: "verdict: CLEAR — every gate due at Phase 0 was dispositioned", snapshot CURRENT.
  - `check-wait-justification`: PASS, 35 of 124 rows, 0 warnings.
  - `check-engineering-zero`: "lane sinusoidal-cycles: 0 finding(s), 0 unreadable, nothing to waive".
- **Ledger today:** W-008 added, W-005 noted, both after the P5 post, on the manager's review of it (48be71cb).
- **Correction:** the BLUF and packet above say 01-04 reads whether Google came back. No row asked that; W-005 asks only about clicks on `/cycles`. W-008 now asks it, for the Dalio, Strauss-Howe, Turchin and Kondratiev pages (live 2026-12-25 15:06Z) and `/cycles` (live 2026-12-26 02:55Z).
- **First read of W-008, today:** `scripts/read-google-last-crawl.mjs` printed "RESULT: READ · back 0 · not back 5 · unread 0 of 5". Google has not fetched any of the five since the rewrite. Its last visit to the Dalio page was 2026-10-30.
- **W-005 will probably give no click verdict on 01-04:** `/cycles` is at position 32.2 with 70 impressions since 2026-11-05, and the row stops judging past position 20.
- **The hold ends on 2027-01-04 whatever the two reads say.** The reasons are on the two rows.
- **Pending reads:** 2027-01-04 W-005, W-008 · 01-12 I-086, I-112 · 01-13 I-113 outcome · 01-31 I-087, I-107, I-110, I-111, I-115, I-116 · 02-01 I-042, I-094.
- **Held until 2027-01-04:** the Dalio and Strauss-Howe pages, the sitemap and the `/cycles` title.
- **Codex:** no runs today.
- **Instruction lines that cost time:** none in this repo's files. Searched: this session's work only.

### Session record

- **Live today:** `f3e3b74`, an internal script, ledger rows and docs. A visitor can do nothing new. `7b38155` is docs only. CI is green on both.
- **Held:** nothing waits for release. Branch `held/search-day-build` (030d293) is kept only until David says it may be deleted. New public words: no.
- **Codex:** no runs today, and no saved prompt is owed.
- **Cards:** none of this lane's cards is open or was answered today.
- **Engineering zero, re-read after the last code push:** "lane sinusoidal-cycles: 0 finding(s), 0 unreadable, nothing to waive".
