# Journey-walk — 2026-12-25 (flow 1, cold; phone and laptop)

Walked on production `https://sinusoidalhistory.com`, signed out, 2026-12-26T02:18Z to 02:25Z (evening of 2026-12-25 MT), at `e7cf44f`. Walker: an AI agent that did not build these pages. It had read this repo's `docs/key-user-flows.md`, the 11-15 walk and the evangelism bar first. N=1, synthetic. A separate walk of flow 2 was made earlier the same day; this file carries its flow in its name to keep the two apart.

How: headless Chromium at 390x844 (touch emulation) and 1366x768, through `scripts/lib/no-analytics-playwright.mjs`. Entries: `/cycles`, `/?focus=dalio`, `/cycles/dalio`, `/`. Then Back, refresh, bad and old links, a throttled phone, reduced motion and keyboard only. Not walked: `/poster`, `/methods`, `/embed`, Safari, a real phone. The screenshots are not in the repo.

Tags: OBSERVED (seen on the page or read from a named instrument), GUESS.

---
## BLUF
- **The pattern:** the payoff is good and the way to it is long. `/cycles/dalio` answers "Is Ray Dalio's Big Cycle peaking?" on its first screen. Search and the home page's yellow button both lead to `/cycles` instead, where the links to the four question pages sat below all ten entries.
- **The highest-leverage fix:** move that block to just under the opening sentence of `/cycles`. **Live since `76a6db8`.**
- **Plain defect:** on a laptop, "Move a peak yourself" changed nothing on screen. **Fixed, live since `76a6db8`.**
- **Scores:** coherence 3/5, visual/brand 4/5, effectiveness 3/5. (11-15 scored 4/4/4 on a phone only, by a different walker, so the difference is not a trend.)

## Reach
- OBSERVED, Search Console 2026-11-20 to 12-26 (newest days incomplete): 141 impressions, 1 click. `/cycles` had 42 impressions and the click.
- OBSERVED, site analytics, 12-06 to 12-26: 89 page views, most of them probably crawlers (GUESS). The rest are views, not people, and some may be ours.
- No instrument records a press, so nobody can say how many people used any control below.

## Findings
1. **`/cycles` does not open on what its search result promises** (canon R13, R15). OBSERVED, both sizes. The title asks "Do history's cycles hold up?" and the description names Dalio, Strauss-Howe and Turchin. The page opened on Schlesinger, with Dalio 2.2 screens down and the question links 4.2 (phone) and 3.6 (laptop) screens down. **Fixed:** the same block, once, under the opening sentence. Cost: on a phone the first entry starts lower, so `check-entry-folds` now judges the question links on this page.
2. **"Move a peak yourself" did nothing visible** (R18, R19). OBSERVED at 1366x768 by mouse and by keyboard. The address became `/?tab=calibrate`; the page stayed at the top, with the peak slider at 1,716px. **Fixed:** `CalibrateLink.tsx`, gate `scripts/check-move-a-peak.mjs`.
3. **The laptop home page does not state the result on its first screen** (R5). OBSERVED. The phone says "None is confirmed" under its rows; the laptop only says each page says whether its record is long enough. The laptop's ten-row picture is also not clickable, while the phone's rows are. Not changed.
4. **The focused card's picture works against its words** (R4). OBSERVED. Dalio's card says "Not testable" and then draws his wave over the line for the US share of world GDP with the peaks nearly meeting. His own page draws the two apart and says "A shape that looks alike is not a test." The card does not. That a reader would be misled is a GUESS. Not changed.
5. **Small, all OBSERVED, not changed.** Opening a card on the phone home page adds no history entry, so Back leaves the page. `/?focus=strauss-howe` (the slug spelling) is ignored; only `strauss_howe` works. `/cycles/Dalio` is a 404. The fathers-and-sons page opens its answer on a database licence.

## What held (OBSERVED)
Refresh kept a moved slider. Back from Calibrate returned to the same page. Bad links got a clear 404 with two ways out, and `/state/2026` went to `/cycles`. At about 400 kbit/s with a 4x slower processor, first content came at 4.3 to 4.6 seconds. No animation was running on home under reduced motion. The first 24 keyboard stops on `/` and `/cycles/dalio` all showed a focus style. "Send this cycle" copied the right link. No sideways scroll on the pages checked and no console errors beyond the expected 404s.

## Map vs territory (corrected in `docs/key-user-flows.md`)
1. Home has a yellow "Check a cycle against its record" button to `/cycles`; from 640px up it also has "Move a peak yourself" and a ten-row picture. Step 2 named none of them.
2. The phone's ten rows are buttons that open their card. Step 2 said they are not controls.
3. There are four question pages, not three (Kondratiev joined 2026-12-24).
4. `/cycles` was listed only as an exit. It is an entry from search and the target of the main button.
5. "Send this cycle", on cycle pages and focused cards, was not listed.
