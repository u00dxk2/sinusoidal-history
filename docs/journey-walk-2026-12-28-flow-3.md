# Journey-walk: Sinusoidal Cycles, flow 3 (embed), cold, phone then desktop

Screenshots named below (`shots/`, `discarded-dpr/`) are not committed.

Walked on production `https://sinusoidalhistory.com`, signed out, 2026-12-28T04:59Z to 05:05Z (late evening 2026-12-27 MT; the file name uses the UTC date it was asked for under). Walker: an AI agent that had read the flow map and the 12-25 walk, and did not build these pages. N=1, synthetic. Not walked: Safari, a real phone, a real blog editor (WordPress, Substack), `/poster` download.

Tags: OBSERVED (seen on the page or read from a named instrument), HYPOTHESIS (not tested).

## BLUF
- **Nothing here is worth building now.** No record shows a real embed or a person on this flow. If someone is in the code anyway, take fix 1.
- **The flow works.** All four snippets copy, fit their frames, and lead back to the right page.
- **The pattern:** the embed page is written for someone who already knows the site's internal names. The one real fault comes from that: a cycle's own address name gives an empty chart.
- **Scores:** coherence 3/5, brand 4/5, effectiveness 4/5. Not comparable with the 12-25 scores: a different flow.
- **The walk was not overdue.** Flow 1 was walked on 2026-12-25 (`docs/journey-walk-2026-12-25-flow-1.md`, commit 6befffa). The shared checkout is 15 commits behind origin/main, so a check that reads the disk there sees 11-15 as the newest.

## Why flow 3
Rule: the flow longest unwalked. Flow 1: 2026-12-25. Flow 2: 2026-12-25, by a mention in that file; I found no file for it. Flow 3: 2026-10-11, and about 30 commits since then touch its files. I also rechecked the two flow 1 fixes shipped on 12-25: both hold. `shots/p-30-cycles.png` (question links on the first phone screen) and `shots/d-40-move-a-peak.png` (focus lands on the peak slider, 2 of 2).

## Who arrives, last 28 days

**Google (Search Console, 2026-11-30 to 12-27; newest 2-3 days incomplete):** 133 impressions, 1 click. Impressions are not people.

| Page | Impressions | Clicks | Avg position |
|---|---|---|---|
| /cycles | 41 | 1 | 37.7 |
| /cycles/turchin | 16 | 0 | 31.7 |
| /methods | 13 | 0 | 6.2 |
| /cycles/kondratiev | 13 | 0 | 12.6 |
| / | 12 | 0 | 5.2 |
| /cycles/schlesinger-jr | 12 | 0 | 12.8 |
| /cycles/turchin-fathers-sons | 9 | 0 | 9.4 |
| /about | 8 | 0 | 35.8 |
| /cycles/khaldun | 7 | 0 | 6.7 |
| /cycles/dalio | 4 | 0 | 5.5 |
| /poster, /cycles/huntington, /colophon, /state/2026 | 3, 2, 1, 1 | 0 | |
| /cycles/strauss-howe, /embed/docs | no row | | |

**Site counter (PostHog 454749).** It started 2026-12-06, so 11-30 to 12-06 is UNREAD. Before my walk: 105 page views, 5 labelled as our own, 100 not labelled. The human/bot split is my judgement from browser, place, time zone and screen; the counter does not label bots.

The visitor rows are kept out of this public file. In total: likely people came from Google, from Yahoo, and with no source given; they opened the home page, `/cycles`, `/about` and one theory page.

- **About 4 likely people in 22 days, roughly 5 a month.**
- **Probably ours, not labelled:** 1 view, 2026-12-15 01:55Z.
- **Cannot tell (UNREAD):** 1 view of /cycles from Google, 12-22, Linux.
- **The rest look like bots:** about 85 views. Most use a new browser and window width on nearly every load; others have a time zone that does not match their country, or come from data centres.

**This flow.** The counter never runs on `/embed`, so I read the server's request logs. They go back only to about 2026-12-14; earlier is UNREAD.
- `/embed?...`: 246 requests. 61 were mine, 10 other headless test browsers, 65 one attack scanner. The other 110 nearly all ask for the exact sample addresses printed on `/embed/docs`, which is what a crawler following that page does.
- `/embed/docs`: 102 requests, mostly crawlers. No page view on the counter, and no Google impressions row.
- The logs do not say which site a request came from. So: **no evidence of a real embed, not proof of none.**

## Findings, ranked
Reach is people per month, from the reads above. Each fault was reproduced at least twice.

### 1. A cycle's own address name gives an empty chart, with no error
OBSERVED, desktop and 390px, 3 of 3. Canon R21, R24.
- **Screens:** `shots/p-10-slug-strauss-howe.png`, `shots/d-10-typo.png`.
- **What happens:** the site's page is `/cycles/strauss-howe`, but the embed only knows `strauss_howe`. With the hyphen (also `schlesinger-jr`, `turchin-fathers-sons`, or any typo) the frame shows "No. 00 · A reckoning. Does each cycle hold up?" over a bare time axis. The overlay view comes up empty too. A space after a comma (`turchin, dalio`) silently drops the second cycle.
- **Cold visitor:** the writer thinks the site is broken and drops the embed. If they miss it, their readers see an empty box.
- **Reach:** 0 seen. No request in the logs, other than mine, used a hyphen name.
- **File and smallest fix:** `src/components/EmbedView.tsx`, the `filteredCycles` memo: trim each name and turn hyphens into underscores. If nothing matches, show one line naming the unknown id and linking to `/embed/docs`. The `?focus=strauss-howe` fault from 12-25 is the same class, so put the clean-up in one shared helper.

### 2. The embed page is a dead end
OBSERVED, phone and desktop, 2 of 2. Canon R12, R14.
- **Screens:** `shots/p-03-embed-docs.png`, `shots/d-03-embed-docs.png`.
- **What happens:** no header, no footer and no link to the home page. The only way on is "methods". It opens on "The /embed routes are iframe-safe and URL-driven", then "Query params"; the snippets start below the first phone screen (668px on a 659px screen) and no chart is shown.
- **Cold visitor:** a writer who is not a programmer does not learn that this puts a chart in their article.
- **Reach:** 0 people seen.
- **File and smallest fix:** `src/app/embed/docs/page.tsx`: add a "Sinusoidal History" link home above the title, and move "Copy-paste snippets" above "Query params". No new words needed.

### 3. The page a writer is reading never offers its own chart
OBSERVED, phone and desktop. Canon R27, R29.
- **Screen:** `shots/p-31-dalio-reuse.png`.
- **What happens:** "Reuse this" on `/cycles/dalio` offers a citation but not the embed. The only route is the "Embed" footer link, and none of the four snippets is a plain single cycle: the writer must edit the Huntington one and remove its moved peak. A Dalio embed made by hand works (`shots/p-10-dalio.png`).
- **Cold visitor:** takes a screenshot instead, so no link comes back.
- **Reach:** about 2 of the 4 likely people opened a cycle page or card for one theory. None is known to be a writer.
- **File and smallest fix:** a "Copy embed code" button beside "Copy attribution" in `src/components/ReusePacket.tsx`, reusing `CopySnippetButton`. **Not before the 2027-01-04 read:** it changes the Dalio and Strauss-Howe pages.

### 4. "No. 10 · A reckoning" reads as an issue number
OBSERVED on the verdict embed (`shots/p-10-snip0.png`) and the poster (`shots/p-30-poster.png`). Canon R10. That it misleads is a HYPOTHESIS.
- **What happens:** the number is the count of cycles, so a two-cycle embed says "No. 02".
- **Reach:** 0 seen on the embed.
- **Files and smallest fix:** `src/components/NowSummaryPanel.tsx:82` and `src/components/Poster.tsx:116`: "10 cycles". This is brand voice, so David's call. Not worth a card by itself.

## What held (OBSERVED)
- Copy gives the exact code shown and says "Copied." (`shots/p-05-copied.png`), 4 of 4. Windows changes only the line endings.
- At 358px and 680px columns the verdict and Huntington snippets fit with no scrolling. The full stack scrolls, and the overlay scrolls on a phone, both as the page says.
- The moved-peak embed says so above the curve (`shots/d-10-snip2.png`).
- The verdict link opens the Dalio page on its answer (`shots/p-20-return-verdict.png`).
- No console errors, no sideways scroll on the site's own pages.

## Map against territory
Flow 3 lists the docs page, the views and the writer's page, and those match. Missing from `docs/key-user-flows.md`, for the lane to add:
- the Copy button (since 12-07);
- the return path from an embed: verdict link to the cycle page, "via" link to the home page;
- the empty state in finding 1;
- a rotation-log row for this walk. No repo file was changed.

## The 2027-01-04 Google read
**The question** (reminder 3ccbaa5f): has Google come back to the Dalio and Strauss-Howe pages since they were rewritten on 2026-12-25? It reads the last crawl date of each, with 28-day clicks beside it.

**Baseline read now:** not yet. Google last crawled `/cycles/dalio` on 2026-10-30 and `/cycles/strauss-howe` on 2026-11-01. `/cycles` was crawled 2026-12-22.

**Leave unchanged until it is read.** The reminder forbids only rebuilding the sitemap dates; the rest is my inference about what would blur the answer.
- The words, title, description and address of those two pages. A second rewrite makes "Google has seen the rewrite" ambiguous.
- The sitemap, which carries no dates (closed 2026-12-27).
- No indexing request and no IndexNow ping for those pages.
- The question links that lead to them.
- Also `/cycles` title and description: ledger row W-005 reads their clicks the same day. By its own rule it cannot judge click-through past position 20, and /cycles is at 37.7.

**Which findings disturb it:** only finding 3. Finding 1's `/embed` half, 2 and 4 do not touch those pages.

## Walk record (for excluding this walk)
- **My block on the counter failed in the phone browser: 9 page views were recorded**, 2026-12-28T04:59:56Z to 05:02:56Z, all "Mobile Safari". Why the block failed is not established. Seven carry the own-visit label.
- **Two are NOT labelled**, because the embed's own links opened new tabs without the marker. Each also has a page-leave event. Exclude by id:
  - `01a2bb07-7721-7b00-8c6e-a63a7d1fcbdd`: `/cycles/dalio`, 05:02:41Z
  - `01a2bb07-8913-79b1-9077-83ca2b7c7352`: `/`, 05:02:46Z
- The desktop browser recorded none. `navigator.webdriver` reads false in playwright-cli's phone browser, so the site's own bot check does not stop it. The next walk should confirm the block on the counter before relying on it, and add the marker to links that open new tabs.
- One `curl` each of `/embed/docs` (user agent `skylark-walk/1.0`) and `/cycles/dalio`; these fire no counter event. About 60 `/embed` loads show in the server logs.
- The iPhone emulation drew embeds at a third of their width (a pixel-ratio fault in the tool), so those captures are in `discarded-dpr/` and the phone embeds were redone at 390px in a desktop browser, without touch.
- Only the two browsers I started were closed.
