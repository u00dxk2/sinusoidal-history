# Daily report — sinusoidal-cycles — 2026-11-28 (Saturday, MT)

## BLUF

**Shipped: /methods, /about, /colophon and the 404 now set every line in the site's own type (I-093, live at a2cf3a12).** On production their body text was still in the two retired faces. Now `check-pass-faces.mjs` reads 0 rejected text runs on all four, live at both viewports, and the /methods arrows draw in Plex (14 of 14). No word or fold changed. /cycles was tried and left out, because the new face pushed its first entry below the 360x560 fold. It stays on I-093. Nothing measures a reader, so encounter is blind.

**P1 picked I-093 and widens it on a measurement: four pages marked DONE in `docs/SCREENS.md` still set most of their text in the old faces.** A computed-face census of live production (1280x900, every visible element with its own text) reads Geist and Fraunces on `/cycles` (83 + 29 elements), `/methods` (100 + 25), `/about` (28 + 29) and `/colophon` (18 Fraunces), beside the Plex headings. The arrows that I-093 was minted for are the visible symptom: `scripts/check-glyph-source.mjs` on production reads 60 of 60 probed characters on `/cycles` and `/methods` drawn by Arial under a Geist element. P3 changes the shape rather than adding selectors a third time: one page-level face rule for the prose pages, so every element on them inherits Plex. No word changes. The packet is under Recommendation and waits for the manager review.

## What changed

- **Shipped (P3, live at a2cf3a12): /methods, /about, /colophon and the 404 are set wholly in the site's own type (I-093).** Their body text, inline links and source names were still in Geist and Fraunces under the flag. Now each page's root carries `data-dp="prose"` and everything on it inherits Plex Serif, with display headings in Plex Sans Condensed 600 and no slant or 500 weight left. No word changed, so the markdown mirrors are unchanged. Commits: 5d98d14 (the CSS and the four attributes, the checker, the runner, SCREENS.md), then 26aae50, 249928c and a2cf3a1 (the instruments, after Codex r1 to r3). CI ci.yml green on a2cf3a122e; `check-deployed-sha-drift --service sinusoidal-history` in-sync, live a2cf3a12.
  - **Faces, before → after, live:** `scripts/check-pass-faces.mjs https://sinusoidalhistory.com` (new). Before, on production: Geist and Fraunces on every prose page (at 1280x900: /methods 79 Geist and 25 Fraunces elements, /about 28 and 29, /colophon 18 Fraunces). After, live: 0 text runs rejected on /methods (263 and 284 runs), /about (134), /colophon (27) and the 404 (4), at 1280x900 and 390x664. Every run is drawn by an IBM Plex file at its shipped weight, upright. The only fallback glyphs are the 6 Δ and φ on /methods, which Plex does not carry.
  - **Arrows, live:** `check-glyph-source.mjs --paths "/,/methods"` exits 0, 14 of 14 drawn by Plex. Before, /methods drew 5 of 5 in Arial.
  - **Folds, live:** `check-entry-folds` 13 of 13 at 320x568, 360x560 and 390x664; /methods 18 / 10 / 106px spare, unchanged.
  - **Text:** `check-rendered-text.mjs` production → build identical on /cycles, /methods, /about and /colophon (323, 352, 100 and 39 lines).
  - **Signed-out GET:** `/` 200 with `data-design-variant="a"` ×1 and `data-dp-chart`; `/about` 200 with `data-dp="prose"`.
  - **Red-armed:** the checker read FAIL on production before the deploy. Under mutation it fails on a text face pointed at local Arial, on weight 500, on italic, and on a 600 asked of a 400-only face. The runner's ownership rule refuses production's /about against the local build (2 of 13 assets absent).
  - **Codex:** 3 rounds (gpt-6.2-sol, high, read-only, banner checked). r1 found the CSS met the contract. Every MEDIUM finding over r1 to r3 was about the two new instruments, which were fixed, then reshaped, then narrowed in what they claim. Dispositions: `docs/claims/2026-11-28-codex-i093.md`.
  - **Not fixed by this, and why:** /cycles. With the prose rule, its first entry fell 18px below the 360x560 fold, so it stays on `data-dp=""` and on I-093 (correction below).
- P1 prep reads (before any edit): the production glyph read and the face census below, so the before state is on record.
- Section 0:
  - Primer `docs/cold-starts/2026-11-27.md` read (no 2026-11-28 primer, which is normal after a clean close).
  - Listener: 🟢 SSE alive (restart marker 2026-11-28T17:21:39Z, pid 44264, hello, replay 0) + loop armed by `ScheduleWakeup`; the three waker rungs relaunched this session.
  - Codex: GREEN (the kickoff's probe line, 17:27:51Z, execute and write proved).
  - CI: GREEN on 48e17704a6 (`check-ci-status --workflow ci.yml`, exit 0). Drift: in-sync, live 48e17704 = head (`check-deployed-sha-drift --service sinusoidal-history`).
  - Harness: running 2.1.332 · fleet UNIFORM (28 of 28) · installed 2.1.332 (SAME).
  - Due gates: `0 gate(s) due on/before 2026-11-28` (snapshot `tmp/due-gates-snapshot.json`, taken once this session; 101 ledger items swept).
  - Product-love rotation: no cycle picks this lane today (`check-cycle-rotation`, exit 0), so P3 is the normal P3.
  - Cards: `answered-cards` 0 for this lane, 0 new; the portfolio rider 312499ee (machine memory) does not touch this choice.
- Recs yesterday: one, I-092 (the arrows in Plex). Executed (live c10a5e6b, P3 d75b43b7, manager review 44bbe418 COMPLETED). Its carry, I-093, is today's choice.

## Recommendation

### P1 selection packet

- **Outcome + item:** the prose pages read in the site's own type (I-093, widened). The user problem is HYPOTHESIS: a reader moving from the chart to `/cycles` (the site's most-shown page) or `/methods` sees Plex headings over body text in a different family, with arrows in a third. On pages whose job is to look checked with care, the type is visibly unfinished.
- **Core-experience link:** the would-tell-a-friend moment is "someone actually checked" (`docs/evangelism-bar.md`). `/cycles` is where search sends readers to find their cycle, and `/methods` is where "how was this checked" is answered.
- **Evidence:**
  - OBSERVED · `node C:/dev/skylark/sinusoidal-cycles/scripts/check-glyph-source.mjs https://sinusoidalhistory.com --paths "/cycles,/methods"` (PowerShell, 2026-11-28) · production, 1280x900 and 390x664 · RESULT FAIL, 60 of 60 probed characters (→ and ≥) drawn by Arial (SYSTEM) under `element face Geist`: the cycle descriptions, "How the test works →", "See the chart →", the /methods caveats. Limits: it probes only the characters Plex's latin subset used to lack, so it cannot see a whole paragraph in the wrong face.
  - OBSERVED · face census (scratchpad script `face-census.mjs`, Playwright, production, 1280x900, 2026-11-28) · every visible element in `[data-dp]` with a direct text node, counted by its computed primary family. `dpDisplay`/`dpText` are the Plex variables.
    - `/cycles`: dpDisplay 99 · Geist 83 · Fraunces 29 (the ten cycle-name links are Fraunces).
    - `/methods`: dpDisplay 107 · dpText 1 · Geist 100 · Fraunces 25.
    - `/about`: dpDisplay 23 · Fraunces 29 · Geist 28.
    - `/colophon`: dpDisplay 4 · Fraunces 18 (its body paragraphs).
    - Positive control `/cycles/dalio`: dpDisplay 67 · dpText 35 · Geist 4 (four chart labels in the figure; out of scope here).
    - Limits: one viewport, and "primary family" is the first entry of the computed stack, not the glyph source (the glyph checker covers that).
  - OBSERVED · `docs/DESIGN.md:56, 81` · the pass's intent is two families only: "Fraunces goes", and Geist is replaced. So the census is a defect against the design, not a choice.
  - OBSERVED · `src/app/globals.css:213-302` · the `[data-dp]` rules enumerate elements (h1, `.font-mono`, the breadcrumb, `header > p`, and everything after `#does-it-hold-up`). `/cycles`, `/methods`, `/about` and `/colophon` have no `#does-it-hold-up`, so only their headings and labels moved. This is the second time an enumerated selector list has missed body text: batch 2 on 11-17, then the I-092 correction on 11-27. Under portable rule 2 that means changing the shape, not adding a third list.
  - OBSERVED · `node C:/dev/skylark/sinusoidal-cycles/scripts/gsc-read.mjs --start 2026-10-28` (2026-11-28) · page-only · TOTAL 77 impressions, 2 clicks. `/cycles` 37 impressions (position 14.5), `/about` 14, `/methods` 7, `/colophon` 2; both clicks on `/`. Limits: 2-3 days of lag; the page list is truncated at the row limit (the TOTAL is whole); it cannot see a share.
  - OBSERVED · `node C:/dev/skylark/sinusoidal-cycles/scripts/check-entry-folds.mjs https://sinusoidalhistory.com --width 320 --height 568` (2026-11-28) · 13 of 13; `/cycles` 30px spare, `/methods` 18px. These two are the fold risk if Plex Serif sets wider than Geist.
  - MISSING · any real-user reading of these pages. No client analytics, by standing choice; the bar reads UNMEASURED (`docs/evangelism-bar.md:30`).
- **Revenue (the kickoff's question), the step taken today:** a query-grouped Search Console read for keep-or-reuse demand (poster, print, wall, download, dataset, data, csv, buy, shop, licence, api) over 2026-08-30..2026-11-28. It found **0 matching queries**. The search space was 7 named queries carrying 20 of 240 impressions (page-only total, 3 clicks). The other 220 impressions sit in queries Search Console anonymizes, so this zero is a floor over 8% of impressions, not a finding of no demand. The named queries are "cycle of ten" (12), four Ray Dalio "big cycle" variants (6), "sinusoid" (1) and "when was the peak" (1). The read needed no David line and no spend. The next read is the same query at the 60-day baseline (about 2027-01-20).
- **Permission:** lane-owned design work inside the design pass David put live behind `NEXT_PUBLIC_DESIGN_PASS_VARIANT=a` (rollback tested 2026-11-17). No David card names I-093. No word changes, so neither the claims pass nor the markdown mirrors are triggered (`public/about.md`, `methods.md` and `colophon.md` stay as they are). If any accessible name or text node changes, it becomes a copy change and gets a Codex claims pass at `-c model_reasoning_effort=high`, with the banner workdir checked.
- **Next action (improve):** set the four prose pages in the pass faces through one inheriting rule. Mark the prose pages' `[data-dp]` root as prose (for example `data-dp="prose"` on `/cycles`, `/methods`, `/about` and `/colophon`). Then: that root takes `font-family: var(--dp-text)`; `.font-display` and `.font-display-italic` inside it map to the display face and upright text face, as below the verdict box; and the `strong`/`em` weight rules apply as they do there. Every element then inherits rather than being listed. The cycle pages keep their enumerated, fold-tuned rules (`/cycles/perez` is at 0px spare). Then correct the four SCREENS.md DONE rows to say what moved. A committed checker, the census as `scripts/check-pass-faces.mjs`, goes red-armed on production before any edit. The first command is that red read; its scratchpad form has already run:

  ```
  node C:/Users/david/AppData/Local/Temp/claude/17513fc36ecaa17b/83eb0af4-c296-47d6-8832-aabf5c02b03a/scratchpad/face-census.mjs https://sinusoidalhistory.com /about,/colophon,/cycles,/methods,/cycles/dalio
  ```

- **Acceptance (observable):**
  1. `scripts/check-pass-faces.mjs`, committed: production reads FAIL first (the census above). On the flag-on build it reads 0 Geist and 0 Fraunces elements in `[data-dp]` on `/cycles`, `/methods`, `/about` and `/colophon` at 1280x900 and 390x664, then the same live.
  2. `scripts/check-glyph-source.mjs https://sinusoidalhistory.com --paths "/,/cycles,/methods"` (PowerShell) exits 0: every probed character drawn by an IBM Plex web font, built then live. Δ, φ and ▾ are absent upstream; if any of them appear they get named, not counted as passes.
  3. `scripts/check-rendered-text.mjs` snap before and diff after: identical on all four pages (no word moved).
  4. `check-entry-folds` 13 of 13 at 320x568, 360x560 and 390x664, built then live. If `/cycles` or `/methods` loses its fold, that page leaves the batch and stays on I-093.
  5. All four in ONE heavy-gate admission, declared at about 1.5 GB (the 11-27 build plus browser peaked at 871 MB).
  6. CI green, the deploy row in sync, and a signed-out GET of `/` carrying `data-design-variant="a"`.
- **Delivery and encounter checks:** delivery is the in-sync drift read plus the face and glyph reads on production. Encounter: no instrument sees a reader. The only signal is the next page-only Search Console read; `/cycles` draws about 37 impressions a month and no click yet, so a click-through reading is months away. Reported as unmeasured.
- **USER-FACING: yes.** Expected paths: `src/app/globals.css`, `src/app/(app)/cycles/page.tsx`, `src/app/(app)/methods/page.tsx`, `src/app/(app)/about/page.tsx`, `src/app/(app)/colophon/page.tsx` (the `data-dp` attribute value only). Internal: `scripts/check-pass-faces.mjs` (new; root lint reaches `scripts/`, so lint it before the push; no history read, so no `fetch-depth` change), `docs/SCREENS.md`, `docs/DESIGN.md` if a note is owed. No mirror moves.
- **HYGIENE INPUTS:**
  - (a) due rows not bearing on the choice: none. Read: `dated gates due today` (0 due on/before 2026-11-28; snapshot taken 2026-11-28). I-086, I-087 and I-071 are dated 2026-12-02, I-091 2026-12-16.
  - (b) owed child rows: none. Read: "rows owed to you in skylark-site's ledger" (0 of 855).
  - (c) CROSSED state reads: none. Read: every state read in the kickoff header. Stale-actionable 0 of 9 (7d). missingLinkedCommits swept nothing (0 of 0), which is not a clean read and printed no threshold.

<!-- findings:begin -->
**Correction to the packet (P3, 2026-11-28).** The packet put four pages in the batch. /cycles left it under the packet's own fold rule. On the flag-on build with `data-dp="prose"`, Plex Serif set the first entry's description (the fold target, `header + ul > li:first-child p`) 18px below the 360x560 fold, where it had 41px spare. It also cut 320x568 from 30px to 11px spare. /cycles was reverted to `data-dp=""`, so it keeps Geist body text and Arial arrows, and I-093 stays open for it. Re-fitting its first screen is a layout change, not a face move. The 404 and the error screen took the prose value: the 404 already read 0 off-face elements and still does, and the error screen has the same markup, with its rendered faces never walked. The review's HYPOTHESIS (an element with its own font-family class will not inherit from the root) held for `.font-display`, `.font-display-italic` and Tailwind's `.font-serif` and `.italic`, each of which needed its own mapping. `.font-mono` was already mapped by `[data-dp] .font-mono`.
<!-- findings:end -->

## State Appendix

- Prior-day retro (c16a0a2b): one finding is "still on discipline" and bears on today: every Codex finding over the two 11-27 rounds was about this lane's own new instruments. So `check-pass-faces.mjs` is written red-armed before it is trusted, and goes to Codex with the diff. The CARRIED finding (give the batch runner a "the change is files X" mode) is not needed today: this change is `globals.css` plus four page files, so a base tree that restores named files is the one case it still lacks. P3 either adds it or runs before and after as two built trees in one admission. (P3 did neither: production was the before tree, in sync with the base, and `run-prose-faces.mjs` snapped it first.)
- That finding recurred today, and harder: all of Codex's MEDIUM findings over three rounds were about the two new instruments again, not the product change. Round 2 found the same two defect classes as round 1, so the instruments were reshaped. Round 3 found new hostile constructions, and the claims were narrowed rather than the code grown again (portable rule 2).

### Close

ACTION: COMPLETED · item I-093 · P3 048ddfd7. The manager review (364d57a2) read it COMPLETED for /methods, /about, /colophon and the 404, with /cycles DEFERRED under the packet's own fold rule.

- **Two acceptance legs were met differently from how they were written:**
  - Leg 2 named `check-glyph-source --paths "/,/cycles,/methods"`. It ran on `/` and `/methods` only, because /cycles left the batch. /cycles' arrows still draw in Arial.
  - Leg 5 said one heavy-gate admission at about 1.5 GB. That run was memory-killed at 2.1 GB mid-build and re-queued at 3 GB, where the build peaked at 1.9 GB. heavy-run now reserves at least 2.5 GB for this label on its own ("never lowered"), which covers the review's 3 GB suggestion with no code change.
- **Changed since the P3 post:** nothing on the product. The report's one mistyped CI sha was corrected (35ef80f).
- **Ledger delta** (`continuity/items.json`, via continuity-edit): I-093 stays open, nextEvaluation 2026-12-04 unchanged.
  - The note records the four pages done (live a2cf3a12) and three carries: /cycles' first-screen re-fit (layout work, picked up in the next design-pass session, read due 2026-12-04), the error screen's unwalked faces, and the Δ/φ fallback.
  - readCommand now reads /cycles: `check-pass-faces.mjs https://sinusoidalhistory.com --paths /cycles --expect-root prose`. It FAILs today, and passes only together with check-entry-folds at 320x568 and 360x560.
- **Hygiene draft:** 0 lines (all inputs none). Checks: wait-justification PASS (35 of 101), engineering-zero PASS (0 findings, 0 unreadable). READ-MUTATED: none.
- **Due gates:** `check-due-gates-dispositioned` reads CLEAR, snapshot CURRENT (taken 2026-11-28), 0 due at Phase 0.
- **Pending reads:**
  - 2026-12-02: I-086, I-087, I-071.
  - 2026-12-04: I-093 (/cycles).
  - 2026-12-16: I-091.
  - About 2027-01-20: the 60-day baseline. The Search Console query read for keep-or-reuse demand repeats with it.
- **Codex:** 3 calls (r1 on 5d98d14, r2 on 26aae50, r3 on 249928c), all gpt-6.2-sol at effort high, read-only, banner checked. Tokens 109,092 / 73,152 / 70,741. Dispositions: `docs/claims/2026-11-28-codex-i093.md`.
- **Receipt:** unchanged from P3 048ddfd7.
- **Day's record (close-session, 13:31 MT):**
  - **Shipped live:** a2cf3a12 (the change is 5d98d14). A reader on /methods, /about, /colophon or the 404 sees every line in IBM Plex, and /methods' arrows draw in Plex, not Arial. Proved live by `check-pass-faces.mjs` (0 rejected text runs, 4 paths x 2 viewports), `check-glyph-source --paths "/,/methods"` (14 of 14 Plex), folds 13 of 13 at 320/360/390, and drift in-sync. Held commits: none.
  - **Codex r1 on 5d98d14** (109,092 tokens): "meets the scoped CSS and copy contract, but the runner's build identity and the post-deploy fold gate remain unverified."
  - **Codex r2 on 26aae50** (73,152 tokens): "changes requested. Both MEDIUM findings remain open."
  - **Codex r3 on 249928c** (70,741 tokens): "changes requested. Both MEDIUM findings remain open." All three ran gpt-6.2-sol at reasoning effort high. r2 and r3 were about the instruments only; dispositions in `docs/claims/2026-11-28-codex-i093.md`.
  - **David cards answered today for this lane:** none.
  - **Engineering zero:** 0 findings, 0 unreadable (`check-engineering-zero --project sinusoidal-cycles`, after the last push).
  - **Orchestrator notes:** P1 review f564aab9: the 404 and error screens took the prose value, and the HYPOTHESIS was checked and held. P3 review 364d57a2: the two legs are recorded as met differently, and I-093 is kept open with a dated trigger. P5 ack 82ae1fcf asked for a citation for the heavy-run claim: `skylark-site/scripts/lib/heavy-gate-reservation.mjs:133` and `heavy-run.mjs:65`.
  - **Permission classifier:** refused nothing today.
