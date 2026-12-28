# sinusoidal-cycles — 2026-12-28 (prelaunch)

## BLUF

**A short day: nothing a reader sees has changed.** The site can now report who fetches a cycle's chart file or share card (I-097). All 12 overdue rows are settled: 4 closed, 8 re-dated. The two browser checks that could not finish now do, and both pass on the live site: Calibrate 93/93, send-a-cycle 570/570. Search Console shows 64 impressions and 0 clicks since 12-13. The Dalio and Strauss-Howe pages, the sitemap and the `/cycles` title stay untouched until 01-04.

## What changed

- **I-097 (chart file downloads) is read and closed.** `scripts/crawl-read.mjs --files --days 14`, 849 matching log lines: chart files 204 browser-like, 79 crawler, 3 ours; share cards 498 browser-like, 41 crawler, 4 ours, 1 link preview, which is this session's own Twitterbot control. "Browser-like" is the shape of a user agent, not a person. It cannot see a PNG save.
- **I-114 (Calibrate tab check) is closed: 93/93 on production, was 86/93.** All 7 failures were the check's. Three clicked a date-range button instead of the next cycle. Four read the page's scroll position alone while a line above the tabs disappeared. Red arm: a planted 60px scroll fails all 6 by-hand legs at 390x664 and all 6 at 320x568.
- **I-116 (tabs shift on phones) is new.** That disappearing line can move the tabs up 25px at 390 wide or 44px at 320. It is cosmetic and is recorded, not fixed.
- **I-113 (send a cycle): 570/570 on production in 215 seconds.** The old check was stopped at 180 seconds and again at 600, with 153 passes and 0 failures. Its screen sizes now run side by side. The manager review suggested reverting this and running one size at a time; about one size was all the old version finished in 600 seconds, so the change stays.
- **I-101 (versioned share image address) is closed:** no outside link-preview bot fetched a card in 14 days. **I-095 (first verdict below fold) is dropped,** because the 12-25 change put the question links there on purpose.
- **Re-dated:** I-086 to 2027-01-12, I-113 to 2027-01-13, I-087, I-107, I-110 and I-111 to 2027-01-31, I-042 and I-094 to 2027-02-01. I-110's query now also reads page-leaves.
- **Since the last report (12-13), from git:** seven fixes and features to the claim pages (12-24, 12-25), question links first on `/cycles` and two fixes to "Move a peak yourself" (12-25), dependency security updates (12-21, 12-26), two flow walks. This session did not make them.

## Recommendation

### P1 selection packet

- **Outcome + item:** repair the one measurement. I-097 (chart file downloads unread): the site can tell whether anyone takes a chart away. User's words: MISSING. No reader has written.
- **The four questions:**
  - **Smallest harm to stop:** none found that a real person has met. CI is green, live equals head (e41309b3), and Dependabot reads 0 open.
  - **How many people the change reaches:** 0. It is internal.
  - **What it costs a visitor:** nothing.
  - **What the rule does today:** until now, no instrument separated chart-file requests by audience.
- **Evidence:**
  - OBSERVED · Search Console, 2026-12-13 to 12-28 · 64 impressions, 0 clicks, average position 19.4 · the last 2 to 3 days are not in yet.
  - OBSERVED · PostHog 454749, app `sinusoidal-cycles`, 2026-12-13 19:20Z to 2026-12-28 15:20Z, not labelled synthetic · 81 page views and 9 page-leaves. 10 of the 81 are addresses that do not exist, 4 came from another site, 4 were on a screen under 500px wide. At least 2 of those 4 phone loads were our own walk (I-115's note). Loads are not people.
  - HYPOTHESIS · many of the 81 are automated: most have no page-leave, and several arrive seconds apart on odd window sizes. How many are people is UNREAD.
  - OBSERVED · Render request logs, 14 days, the new `--files` read · chart files: 204 browser-like, 79 crawler, 3 our own. Share cards: 498 browser-like, 41 crawler, 2 our own, 0 from a known link-preview bot. LIMIT: "browser-like" is the shape of a user agent. The share-card group includes scanner probes such as `?cycle=/etc/passwd`, so these are not reader counts.
  - OBSERVED · those probes are harmless: the route looks the value up in the cycle list, and a probe value returned the same image, byte for byte, as plain `/og`.
  - MISSING · any reader's words, and any share. The bar reads UNMEASURED. `docs/evangelism-evidence.md` does not exist.
- **Permission:** lane-owned script and ledger. No lane card is open (`answered-cards`: 0 lane cards, 0 new). Rotation: "no product-love cycle picks this lane today". Hold in force: the Dalio and Strauss-Howe pages, the sitemap and the `/cycles` title, until 2027-01-04 (today's lead).
- **Next action:** repair the measurement. First command, needing no key or network:

```
node C:/dev/skylark/sinusoidal-cycles/scripts/crawl-read.mjs --selfcheck
```

- **Acceptance condition:** the self-check passes, and fails when the audience rule is removed (both seen today); a live 14-day read ends `RESULT: READ` (seen today, exit 0); the change is committed with CI green; each of the 12 due rows carries today's result and a new date or a close.
- **Delivery and encounter checks:** delivery is CI green on the commit. Encounter: not applicable, because nothing reaches a reader.
- **USER-FACING: no.** Paths: `scripts/crawl-read.mjs`, `scripts/check-calibrate-tab.mjs` (I-114), `scripts/check-send-cycle.mjs` (I-113, added at P3), `docs/daily-config.md`, `continuity/`, `docs/`.
- **Revenue:** no step this session. With 0 search clicks in the window there is no stranger to offer anything to. The standing guess is a print of `/poster`, which is untested. The first step is the 01-04 read of whether Google returned to the rewritten pages.
- **HYGIENE INPUTS:**
  - (a) Due rows not bearing on the choice, 11 of the 12 due. All are late: due 12-15 to 12-19, read 9 to 13 days after.
    - I-042 (wrong article, Strauss-Howe page): still live. The page is held until 01-04, and the text is frozen until a spectral re-freeze.
    - I-086 (focused card label wrap): 243/243 PASS.
    - I-087 (embed widget not redesigned): 13 of 13 entry pages answer on the first screen at 320x568. The embed is still to do.
    - I-094 (Google fonts at build): still one import, `src/app/layout.tsx:2`.
    - I-095 (first verdict below fold): 274px below the screen at 360x560 and 281px at 320x568, against 30px and 33px in November. The 12-25 change put the question links there on purpose. Proposed: drop the goal, dated, naming that change. 0 of the 4 `/cycles` loads were on a phone.
    - I-101 (versioned share image address): 0 link-preview fetches in 14 days. Proposed: close, reopen if one appears.
    - I-107 (embed Copy button): no outside visitor to `/embed/docs`; the only 3 loads were our own.
    - I-110 (zoomed chart link): 0 arrivals. The read cannot see a zoom made on the page.
    - I-111 (iPhone reload pattern): no repeat identified.
    - I-113 (send a cycle): encounter seen 12-14, which proves a load and not a person. The production check is UNREAD today: it was stopped at its 180-second limit and needs a longer one. Outcome due 2027-01-13.
    - I-114 (Calibrate tab check): UNREAD today. The run was stopped at its 180-second limit. It needs a longer limit and the known one-line fix to the check.
  - (b) Owed child rows: none — read the kickoff's skylark-site ledger line, 0 of 888.
  - (c) State reads marked CROSSED: stale-actionable (7 days), 12 of 15.
  - Also found: AGENTS.md asks for the JSX whitespace probe to be re-run on a version bump, and no run is recorded for Next 16.5.3.

## State Appendix

### P3 checks

- Hygiene helper (Sonnet): no stale row beyond the 12. `check-wait-justification`: "RESULT: PASS — 35 of 123 row(s) carry `waitJustification`; 0 warn / 0 info". `check-engineering-zero`: "RESULT: PASS — lane sinusoidal-cycles: 0 findings, 0 unreadable".
- `check-due-gates-dispositioned`: "verdict: CLEAR — every gate due at Phase 0 was dispositioned."
- The P1 packet above is as posted at P1. Its "UNREAD today" lines for I-113 and I-114 are superseded by What changed.

### Section 0

- Primer: `docs/cold-starts/2026-12-13.md`, the newest, 15 days old.
- Listener: 🟢 SSE alive (session start 14:48:05Z, last hello 15:11:09Z), wake armed by tool call, waker rungs 1 to 3 running.
- Codex: GREEN (the kickoff's probe line, 15:00:06Z). Not used at P1.
- CI: GREEN on e41309b3 (1 success, 0 failures). Drift: in-sync, live e41309b3 = head.
- Harness: running 2.1.358 · fleet UNIFORM (30 of 30 panes) · installed 2.1.358 (SAME).
- Recs yesterday: none, no session on 12-27. The last report's choice, I-113, shipped on 12-13.
- Due reads: 12 due on or before 2026-12-28, from the session's one `--snapshot`.
- Prior-day retro: none on record for this lane.

### Close

ACTION: COMPLETED · item I-097 · P3 5bcef29b

- **Acceptance met:** the self-check passes, and fails with the link-preview rule removed. The 14-day read ends `RESULT: READ`. Commit `f2e61c9` has green CI (run 52332466774) and is live. All 12 due rows carry a 12-28 result and a new date or a close.
- **Changed since the P3 post:** I-113's stored command now goes through the shared queue with an 8 GB limit, date 2027-01-13 unchanged. Proved with `check-due-gates-dispositioned --run I-113`: admitted at once, exit 0 in 193 seconds. The script exits 0 only when every leg passes. The total itself is not visible on this route.
- **Evidence saved:** the full I-097 output is in `continuity/read-outputs/I-097.txt`.
- **Hygiene draft:** 0 lines, so 0 accepted, 0 amended, 0 rejected. READ-MUTATED: none.
- **Checks re-run at the close:** `check-due-gates-dispositioned`: "verdict: CLEAR — every gate due at Phase 0 was dispositioned", snapshot CURRENT. `check-wait-justification`: PASS, 35 of 124 rows, 0 warnings. `check-engineering-zero`: PASS, Dependabot 0 open. No Sentry project is registered for this site, so there is no Sentry count to read.
- **Ledger today:** closed I-095, I-097, I-101, I-114. Re-dated I-042, I-086, I-087, I-094, I-107, I-110, I-111, I-113. Added I-116.
- **Pending reads:** 2027-01-04 W-005 · 01-12 I-086, I-112 · 01-13 I-113 outcome · 01-31 I-087, I-107, I-110, I-111, I-115, I-116 · 02-01 I-042, I-094.
- **Held until 2027-01-04:** the Dalio and Strauss-Howe pages, the sitemap and the `/cycles` title.
- **Instruction lines that cost time:** none in this repo's files. The time went to two stored read limits of 180 seconds that were too short (I-113, I-114), now 600. Searched: this session's work only, not every instruction file.

### Session record

- **Shipped live today:** `f2e61c9`, internal scripts and ledger. A visitor can do nothing new. Proof: CI run 52332466774 green, and `check-deployed-sha-drift` read the live commit as the branch head. `0c7e8ec` is docs and ledger only, CI green.
- **Held:** nothing waits for release. Branch `held/search-day-build` (030d293) was released to production on 2026-11-25 and is kept only until David says it may be deleted. New public words: no.
- **Codex:** no runs today, and no saved prompt is owed.
- **Cards:** none of this lane's cards is open or was answered today.
- **JSX whitespace probe:** run on Next 16.5.3, same result as on 16.4.5 (`docs/rendered-text-gate.md`). The local install was stale, so `npm ci` ran first.
- **Engineering zero, re-read after the last code push:** "lane sinusoidal-cycles: 0 finding(s), 0 unreadable, nothing to waive".
