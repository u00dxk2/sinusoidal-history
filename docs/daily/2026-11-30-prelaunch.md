# Daily report — sinusoidal-cycles — 2026-11-30 (Monday, MT)

## BLUF

**Shipped: on each of the 9 cycle pages that has a paired record, a reader can now save the page's figure as a file: the cycle's curve over its record, with its key, data credit and page address drawn inside it (I-096, live at 35f612b).** Before today the only way to keep that picture was a screenshot. Now `/cycles/<slug>/curve.svg` serves it on all 9 pages on production (1200x606), and "Curve PNG ↓" saves `<slug>-curve.png` at 2400x1212. The file paints its own background, and the unpaired page returns 404. Its key says the curve is "drawn by this site, not fitted to the record", and it says nothing about the present. Both of those wordings came from Codex's first round. Each paired page gains exactly two words of visible text (the two links), and the phone first screens are unchanged (13 of 13). Nothing measures a reader, so the encounter is blind (I-097).

**P1 picks a new thing a reader can keep: each cycle page's own figure, the cycle's curve drawn over its record, as an SVG and PNG file (I-096, minted today).** Today a reader who wants that picture can only screenshot it. A cycle page offers the paired CSV and the spectral figure as files. `/poster` offers all ten cycles in one image. The per-cycle share card draws the curve alone, with no record. The figure itself already exists as a server-rendered SVG on 9 of the 10 cycle pages, so the build is a standalone export of that SVG plus two links in the reuse row. It is also the next step on the revenue question: 11-29 found the gap, and today's step is to fill it. Demand is unmeasured: there are no client analytics, and Search Console shows cycle pages 23 times in 30 days with 0 clicks. The packet is under Recommendation and waits for the manager review. Nothing is committed.

## What changed

- **Shipped (P3, live at 35f612b): the per-cycle curve file (I-096).**
  - **Commits:** ae42eee is the change: `src/lib/curveGeometry.ts` (the figure's geometry, shared by page and file), `src/lib/curveFile.ts`, the route `src/app/(app)/cycles/[id]/curve.svg/route.ts`, the reuse-row links, a generalised `FigureDownloads`, the tests, and the runner `docs/claims/run-curve-file.mjs`. 35bc3a2 holds the Codex r1 fixes, and 35f612b the r2 wording fix.
  - **CI and deploy:** CI ci.yml green on 35f612beb4. `check-deployed-sha-drift --service sinusoidal-history --wait` reads in-sync, live 35f612be.
  - **Live, by `run-curve-file.mjs --origin https://sinusoidalhistory.com`** (heavy-run: waited 10m43s, held 2m27s, peak 767 MB):
    - The 9 files answer 200 `image/svg+xml` at 1200x606, and turchin-fathers-sons answers 404.
    - The PNG saves as `khaldun-curve.png` and `kondratiev-curve.png`, each 2400x1212, which is 2x the file's size, so the aspect holds.
    - A corner pixel of the file drawn over black reads rgba(250,250,246).
    - check-entry-folds is OK on all 13 legs at 320x568, 360x560 and 390x664.
    - Frames are in `tmp/curve-file/frame-live-*.png`. The Modelski frame was read by eye: title, curve, strip, hatch, years 1600-2050, ring, the four key rows, credit, licence and address are all inside the file.
  - **Build, by the same runner on a flag-on build** (waited 8m49s, held 4m34s, peak 2287 MB): each paired page's visible text gains exactly "Curve SVG ↓" and "Curve PNG ↓" and loses nothing (line multiset against the production snapshot). The unpaired page is identical.
  - **Tests:** `src/lib/curveFile.test.ts`, 6 of 6. It pins the file's curve and record polylines to the page figure's, on all 9 cycles.
    - Red-armed: making the file draw its period with the year 40 years back failed the drawing test on Kondratiev. The file was restored byte-identical, and the tests went green again.
    - Lint and `tsc -p tsconfig.test.json` exit 0.
  - **Codex:** 2 rounds, gpt-6.2-sol at effort high, read-only, banner workdir checked (`docs/claims/2026-11-30-codex-i096-curve-file.md`).
    - r1 on ae42eee requested changes: one Medium (a year-rollover gap between page and file, declared as a limit), two Lows (fixed), and two claims refuted off the page (both keys reworded).
    - r2 on 35bc3a2 passed on static review. Its one Low (the PNG failure line's promise) was fixed in 35f612b.
  - **Round 0:** a helper's list of 9 topics (title, keys, hatch, credit, address and more), from source. Its three caveats went to the claims pass, which ruled on them.
  - **Manager review items 9-12, all met live:** the file has explicit width and height, and the PNG keeps its aspect. The ring, years, key and hatch key are drawn inside the SVG. The file paints its own background. The PNG is named `<slug>-curve.png`.
- Ledger: I-096 minted at P1. Its readCommand was corrected (see the correction under Recommendation), and I-097 was minted (the encounter is blind: no reader of the file's requests).
- Section 0:
  - Primer: `docs/cold-starts/2026-11-29.md` was read. There is no 2026-11-30 primer, which is normal after the clean 11-29 close.
  - Listener: 🟢 SSE alive. The newest restart marker is 2026-11-30T15:29:36Z (pid 35104), followed by hello and a replay of 0. The loop is armed by `ScheduleWakeup`. All three waker rungs ran; rank 1 fired a wake-shorten for this kickoff and was relaunched.
  - Codex: GREEN, from the kickoff's probe line (15:29:14Z, execute and write proved).
  - CI: GREEN on ec9042552e (`check-ci-status --workflow ci.yml`, exit 0). Drift: in-sync, live ec904255 = head (`check-deployed-sha-drift --service sinusoidal-history`).
  - Harness: running 2.1.332 · fleet UNIFORM (28 of 28) · installed 2.1.332 (SAME).
  - Due gates: `0 gate(s) due on/before 2026-11-30` (snapshot `tmp/due-gates-snapshot.json`, taken once; 103 ledger items swept).
  - Product-love rotation: no cycle picks this lane today (`check-cycle-rotation`, exit 0), so P3 is the normal P3.
  - Cards: `answered-cards` reads none for this lane.
- Recs yesterday: one, I-093's last page (/cycles in the pass faces). Executed, live at d0de4f52 (P3 e32fa63f, manager review c524e015 COMPLETED). The revenue candidate it named, "a keepable per-cycle image", is today's choice.

## Recommendation

### P1 selection packet

- **Outcome + item:** a reader can keep, print or forward the picture a cycle page is built around: the cycle's one drawn period over the record it is judged on (I-096). The user problem is HYPOTHESIS, in the reader's words: "I want to send my friend this picture, the curve against the actual data, not a link they won't open."
- **Core-experience link:** the would-tell-a-friend moment is "look, someone actually checked" (`docs/evangelism-bar.md:20`). Today the only way to carry that picture to a friend is a link or a screenshot. A file that carries the page URL and the record's credit travels with its source.
- **Evidence:**
  - OBSERVED · code read, 2026-11-30 · what a cycle page offers to keep: the paired series' CSV, provenance and the spectral figure as SVG and PNG (`src/app/(app)/cycles/[id]/page.tsx:644-674`, `src/components/ReusePacket.tsx:51-95`). The per-cycle share card (`/og?cycle=<slug>`) draws the curve alone (`src/app/og/route.tsx:410`, `curveDataUri(cycle)`), with no record. Limits: this is what exists, not what anyone wants.
  - OBSERVED · code read · the figure already exists: `CurveFigure` (`src/components/CycleCurveFigure.tsx:21-117`) is a server component that draws one period through `sampleDrawnPeriod` (I-061) over the judged record's own strip, as a 900-wide SVG. Its colours come from `currentColor` and site classes, so a standalone file needs its colours inlined. 9 of 10 cycles have a paired record (`src/data/series.json`, 9 `associated_cycle_id` rows).
  - OBSERVED · `node C:/dev/skylark/sinusoidal-cycles/scripts/gsc-read.mjs --start 2026-10-31` (2026-11-30), page-only · TOTAL 77 impressions, 2 clicks, both on `/`. Six cycle pages are shown 23 times with 0 clicks: Khaldun 8, Dalio 7, Schlesinger Jr. 4, Perez 2, Kondratiev 1, Strauss-Howe 1. Limits: the page rows sum to 92, more than the TOTAL of 77, because page grouping counts each page shown for a query. The list is truncated at the row limit, there are 2-3 days of lag, and it cannot see a share or a download.
  - OBSERVED (carried, 11-28) · the query read found 0 named keep-or-reuse queries, over about 8% of impressions.
  - MISSING · any real reader's word on what they would keep, and any download count. There are no client analytics, by standing choice. The bar reads UNMEASURED (`docs/evangelism-bar.md:30`).
- **Prior-day retro finding that bears on this:** Q5. The P3 prompt should carry the review's "add to your acceptance" items as a numbered checklist, answered item by item in the P3 task-complete. The acceptance below is numbered for that.
- **Revenue (the kickoff's question).** The 11-29 step produced an inventory with one gap: no page offers one cycle's curve over its record as a file. Today's next step is to build that file, free, with no spend and no outreach. Whether a stranger would pay for a print or a set is still unmeasured. The step that would follow is a demand read: Search Console for print or poster queries at the 60-day baseline (about 2027-01-20). This is not a price test, which would be David's call.
- **Permission:** a lane-owned product addition. No David card names it, no ledger row is parked or frozen, and it touches no David ruling's subject. The I-061 rule binds the drawing: it goes through `sampleDrawnPeriod`, with no now-line or present position. The copy rule "no testability claim in short outward text" binds the file: it carries no verdict, and says what it draws. New outward text (the file's title, key and credit) gets a Codex claims pass under portable rule 6, and the code gets a Codex review under rule 3, because it is published.
- **Next action (improve):** export `CurveFigure`'s drawing as a standalone SVG, served per cycle with inline colours and fonts. It adds a title line (the cycle name), axis years, the record's name and its `seriesCredit` licence line, and the page URL. Then add "Curve SVG ↓" and "Curve PNG ↓" to the reuse row on the 9 paired pages, reusing `svgToPngBlob` for the PNG. The unpaired page gets no links. The words are drafted claims-first at P3, with the claims list written before the copy. The first command is the red read, which reads 0 lines today:

  ```
  git -C C:/dev/skylark/sinusoidal-cycles grep -n -e "-curve.svg" -- src
  ```

- **Acceptance (observable, numbered for P3's item-by-item answer):**
  1. The readCommand above reads 1 or more lines.
  2. On production, each of the 9 paired `/cycles/<slug>` pages links a curve SVG that returns 200 with `image/svg+xml`. Opened on its own (no site CSS), it draws the curve, the record's strip and readable text. The PNG button saves a non-blank PNG at 2x. The unpaired page shows no link.
  3. The drawn period is the same one the page draws (same `sampleDrawnPeriod` call, same window). A test pins the file's polyline to the page figure's for at least one cycle.
  4. The file's text has no verdict vocabulary (the `holdsUp.test.ts` ban list), no "now", and no current-year position. A test reads every one of the 9 files.
  5. `check-rendered-text` snap before and diff after on the 9 pages: the only change is the two new reuse-row lines on each page (the line multiset proves it).
  6. `check-entry-folds` 13 of 13 at 320x568, 360x560 and 390x664, unchanged. The reuse row is far below the fold.
  7. Codex: a claims pass on the file's text and a code review, with the model and effort pinned and the banner workdir checked. Each finding gets a disposition.
  8. CI green, and the drift row reads in-sync.
- **Delivery and encounter checks:** delivery is items 2 and 8, read live. Encounter: nothing sees a download. There are no client analytics, and the Render request logs (`scripts/crawl-read.mjs`, monthly) could count GETs of the SVG route, which would be the first readable event. At 23 cycle-page impressions a month with 0 clicks, N is about zero for months. Reported as unmeasured.
- **USER-FACING: yes.** Paths, expected:
  - `src/components/CycleCurveFigure.tsx` (factor the drawing so a standalone file can reuse it)
  - a new route handler for the per-cycle SVG
  - `src/app/(app)/cycles/[id]/page.tsx` (the reuse row)
  - `src/components/ReusePacket.tsx` (the PNG button, generalised)
  - tests beside them
  - `public/llms.txt`, if it lists a cycle page's downloads (swept at P3)
  - `continuity/items.json` (I-096)

  No prose mirror changes unless /about, /methods or /colophon describe the reuse row (also swept at P3).
- **HYGIENE INPUTS:**
  - (a) due rows not bearing on the choice: none. Read: `dated gates due today`, 0 due on/before 2026-11-30, snapshot taken 2026-11-30. I-086, I-087 and I-071 are dated 2026-12-02. I-091, I-094 and I-095 are dated 2026-12-16.
  - (b) owed child rows: none. Read: "rows owed to you in skylark-site's ledger" (0 of 855).
  - (c) CROSSED state reads: none. Read: every state read in the kickoff header. Stale-actionable is 0 of 10 (7d). missingLinkedCommits swept nothing (0 of 0), which is not a clean read and printed no threshold. HEAD CI read UNKNOWN in the kickoff (gh timeout), and the live re-read is GREEN.

<!-- findings:begin -->
**Corrections to the packet (P3, 2026-11-30).**
- The packet's red read, `git grep -n -e "-curve.svg" -- src`, could never go green. The code never writes that literal, because it builds the saved name from the slug and the file stem. Its "0 lines today" was a wrong-literal zero, not a measurement, and it still read 0 after the ship. I-096's readCommand is now `git grep -n -e "curve.svg" -- src`: 3 lines at 35f612b, with the positive control run.
- The packet's file key "the record the verdict counts" was dropped before any code shipped, and two more keys were reworded on Codex r1. Off the page, "years missing from the record" was refuted (Turchin's file has five points before its 1913 cut). A curve drawn over its record could also read as a fit (Modelski's 1945 peak sits on the record's maximum). The page's own keys are unchanged.
<!-- findings:end -->

## State Appendix

- Codex at P1: 0 calls (probed, declined: nothing to review before P3). At P3: 2 calls (r1 on ae42eee, r2 on 35bc3a2), both reviews.
- Hygiene helper: dispatched at the start of P3. The draft is `tmp/hygiene-draft-sinusoidal-cycles-2026-11-30.md` (21 lines; drafts: none). Wait-justification PASS (35 of 104), engineering-zero PASS (0 findings, 0 unreadable).
- Heavy runs, one at a time (wait, then hold): gates (waited 5m38s, held 3m24s); the build runner (8m49s, 4m34s); two short test reruns (6m03s and 10m53s waits); the live runner (10m43s, 2m27s).
- The kickoff's HEAD CI line read UNKNOWN (a 10 s gh timeout at compose). The live `check-ci-status` read GREEN on the same sha. The live read outranks the rendering.

### Close

ACTION: COMPLETED · item I-096 · P3 ba27255a. The manager review (c975362e) read it COMPLETED: acceptance items 1-12 were met live, and no defects were found.

- **Changed since the P3 post:** nothing on the product. The ledger moved, below.
- **Hygiene draft:** 0 lines — 0 accepted · 0 amended · 0 rejected (every input was none). READ-MUTATED: none, 0 reads guarded. Checks, from the helper: wait-justification PASS (35 of 104 rows carry one, 0 warn); engineering-zero PASS (0 findings, 0 unreadable).
- **Due gates:** `check-due-gates-dispositioned` verdict CLEAR, snapshot CURRENT (taken 2026-11-30), 0 due at Phase 0, 105 rows swept.
- **Ledger delta** (`continuity/items.json`, via continuity-edit):
  - I-096 minted at P1 and closed at P5, on its live closeWhen. The live evidence is on the row. Its readCommand was corrected at P3 (the wrong literal; see the correction above).
  - I-097 minted at P3: the curve file's encounter is blind. Its readCommand is the request-log read, `scripts/crawl-read.mjs --days 14`. That read names paths for crawlers only, so the first read on 2026-12-16 adds a path leg for `/cycles/*/curve.svg` before reading.
- **Receipt:** unchanged from P3 ba27255a.
- **Carried, not built:**
  - The per-cycle share card (`/og?cycle=<slug>`) drawing the record too: the manager's suggestion, with the larger reach.
  - A declared limit: around 1 January, Perez's and Turchin's curves can end one year apart between the page and the file until both regenerate (`src/app/(app)/cycles/[id]/curve.svg/route.ts`, its revalidate comment).
- **Pending reads, dates kept as they stand:**
  - 2026-12-02: I-086, I-087, I-071.
  - 2026-12-16: I-091, I-094, I-095, I-097.
  - About 2027-01-20: the 60-day baseline.
- **Codex:** 2 calls today (r1 on ae42eee, r2 on 35bc3a2), both gpt-6.2-sol at effort high, read-only, banner checked. Dispositions: `docs/claims/2026-11-30-codex-i096-curve-file.md`.
- **Primer:** `docs/cold-starts/2026-11-30.md` (banner 1,220 characters).
- **Day's record (close-session, 11:00 MT):**
  - **Shipped live:** 35f612b (the change is ae42eee, 35bc3a2 and 35f612b).
    - What a user can do: on 9 cycle pages, save the page's figure as an SVG or PNG.
    - Proved live by `run-curve-file.mjs --origin https://sinusoidalhistory.com`: RESULT PASS, 9 files at 200 `image/svg+xml` 1200x606, 404 on the unpaired page, the PNG 2400x1212, folds 13 of 13.
    - Drift reads in-sync. Held commits: none.
  - **Codex r1 on ae42eee** (91,062 tokens): "Request changes for rollover parity and clearer detached-file wording. I-096's live close condition remains unverified."
  - **Codex r2 on 35bc3a2** (88,264 tokens): "Pass on static review. Both keys hold across all nine files, and the PNG fallback message is the only non-blocking finding."
  - **David cards answered today for this lane:** none.
  - **Engineering zero:** 0 findings, 0 unreadable (`check-engineering-zero --project sinusoidal-cycles`, after the last push).
  - **Orchestrator notes:**
    - P1 review 2df607f8: items 9-12, all met live.
    - P3 review c975362e: close I-096 and date I-097's read, both done in 78497b5.
    - P5 ack 2d5c1e69: I-097 now names the owner of the path leg and its order, in 34a729e.
  - **Permission classifier:** no action was refused today. A hook did refuse one: the inline-corruption guard refused one `git commit -m` with an inline multi-line message, which was re-run as a here-string.