# Daily report — sinusoidal-cycles — 2026-12-01 (Tuesday, MT)

## BLUF

**Round 2 shipped: the share card is now set in the site's own faces (I-099, live at b3bacfb3; the change is 34ef00e, the review fix 0f0717a).** A shared cycle link's preview, and the main card, used to draw every line in next/og's one built-in sans. They now use the pass faces: Plex Sans Condensed 600 for the titles, labels, keys and stat values, and Plex Serif, upright, for the verdict lines and the dek. No word changed. With the flag off, all 11 cards are byte-identical to before. Production answers 33 of 33 fetches (11 cards × a browser, Twitterbot and facebookexternalhit) with 200 `image/png` 1200x630, and every byte matches the local flag-on render. Codex: r1 REQUEST CHANGES (2 Medium, 2 Low, dispositioned below), r2 PASS. Nothing measures a person who sees a card (I-097).

**Round 2 P1 picked the share card's faces (I-099, to be minted at P3).** Every line on the share card is drawn today in one fallback sans. The code asks for Georgia and system-ui, but the card renderer has no system fonts and is given none. P3 would set the card in the site's own Plex faces, behind the design-pass flag, with no word changed. That moves the last high-reach NEXT row in `docs/SCREENS.md` to DONE. The packet is under Recommendation, "P1 selection packet, round 2", and waits for the manager review. Nothing is committed.

**Shipped: when a cycle page is shared, the preview card now shows the cycle's curve over the record it is judged on, not the curve alone (I-098, live at 149f055).** All 9 paired cards draw the record's own strip under the curve, from the same geometry as the page figure and the curve file. Under the strip, two key lines say the curve is "drawn by this site, not fitted to the record" and name the record, "drawn below on its own scale". On Kondratiev and Turchin, where the verdict counts a cut of the paired series, the card now also carries the page's own "Judged on" stat ("Annual figures", "1913 onward"), because Codex found the big "Paired data: TFP growth · 5-yr" read as the name of the annual strip. Production serves all 10 cards at 200 `image/png` 1200x630 to a browser, to Twitterbot and to facebookexternalhit, and the unpaired card keeps the curve alone. Nothing measures a person who sees a card; a link-preview bot's fetch is the readable sign of a share (I-097).

**P1 picked the per-cycle share card (I-098, minted today).** The card is the preview a friend sees when someone sends them a cycle page, and today it draws the cycle's curve with no record under it. The page and the saved curve file (I-096, live since 11-30) both draw the curve over the record it is judged on. P3 would draw the record's strip on the card too, through the same `src/lib/curveGeometry.ts`, on the 9 paired cycles. This is the reach step that follows the 11-30 file. Demand is unmeasured. The packet is under Recommendation and waits for the manager review. Nothing is committed.

## What changed

- **Shipped (round 2 P3, live at b3bacfb3): the share card in the site's faces (I-099).**
  - **Commits:**
    - 34ef00e is the change: `src/lib/ogFonts.ts` holds the face map and the font loader, `src/app/og/route.tsx` reads every family, the italic and the label weight from it, and `src/fonts/*.ttf` are the site's three woff2 subsets converted with fontTools, because next/og reads only ttf, otf and woff. Sizes: 55,812 + 57,352 + 57,864 = 171,028 bytes, against the 500KB note on `image-response.md:51`.
    - 0f0717a is the Codex r1 fix: the stat values take the display face, the fonts are read when the module loads, and a route wiring test is added.
    - b3bacfb fixes the ledger description (the r2 Low).
  - **Face map, checked against the flag-on page element by element:**
    - Display face: the eyebrow (`header > p`), the title (`h1`), the "Does it hold up?" label (`h2.font-mono`), the stat labels and values (`dl.font-mono`, which sits beside the verdict box, not inside it), the keys and the footer domain.
    - Text face: the verdict lines (`#does-it-hold-up p`), the dek and "by Skylark Creations", all upright, because no italic face is loaded.
    - The manager's italic HYPOTHESIS: the lines once set italic now draw upright Plex Serif. That is the pass's own rule, and they read right in all 11 frames.
  - **Flag off:** `ogFaces(null)` returns the exact strings the route used before, and no `fonts` key is passed. The 11 PNGs are sha256-identical to the cards rendered from 3889e0f, before the change and again after 0f0717a. Codex r1 reproduced the same identity independently.
  - **Live read** (`tmp/fetch-cards-r2.mjs`, 2026-12-02T01:24:02-01:24:11Z): 33 of 33 answer 200 `image/png` 1200x630 with `cf-cache-status: DYNAMIC`. Every sha256 equals the local flag-on render of 0f0717a, so production serves the Plex card and the flag is on there. I read the live Turchin frame by eye.
  - **CI and deploy:** CI ci.yml green on b3bacfb3bb (`check-ci-status --wait`, 3 polls, 79s). `check-deployed-sha-drift --service sinusoidal-history --wait` reads in-sync, live b3bacfb3 = head.
  - **Tests:**
    - `src/lib/ogFonts.test.ts` (4) is red-armed by pointing the display face at its `.woff2`. The red read 2001684018, which is the "wOF2" magic, against 65536 for TrueType.
    - `src/app/og/routeFonts.test.ts` (2) is red-armed by making `fontsOption` return `{}`, which gave a TypeError on `fonts.map`. Both were restored.
    - The batch with cardCurve and holdsUp: 42 of 42.
    - Lint on the touched files and `tsc -p tsconfig.test.json` exit 0.
    - One slip: the first test batch ran directly, not through heavy-run. It was 3 files and 16 seconds. Every later run went through heavy-run (the short lane, or the queue for the typecheck).
  - **Codex** (gpt-6.2-sol, read-only, banner workdir checked each time):
    - r1 on 34ef00e (effort high, 94,375 tokens): REQUEST CHANGES.
      - M1, the stat values set in Plex Serif against the page's display face: CONFIRMED and fixed in 0f0717a.
      - M2, the card's keys in the display face against the page's figure key in Geist: DELIBERATE. Keys are labels in the pass map, and the page key is the one missing a rule; carried below.
      - L1, the source-pattern test passed with the flag disconnected: fixed.
      - L2, the fonts were read on first render, not at module load: fixed.
    - r2 on 0f0717a (effort medium, 43,306 tokens): PASS, with one Low, the I-099 description; fixed in b3bacfb.
  - **Sibling sweep for M1** (any other element whose face differs from its page counterpart): 7 elements compared, against the eyebrow, h1, BoxLabel, verdict p, stats dt/dd, the dek and the footer. One mismatch was found, M1. The dek is DELIBERATE: the page sets it inside the H1, while on the card it is a soft dek line, so it takes the text face.
  - **Ledger:** I-099 minted, with the live read noted and to be closed at the close. I-097 gained this round's probe window.
- **Shipped (P3, live at 149f055): the share card draws the record (I-098).**
  - **Commits:** 6bfa40d is the change: `src/lib/cardCurve.ts` (the card's curve image from `curveGeometry`, x and y scaled apart into the 1088-wide box, no hatch), `src/app/og/route.tsx` (`cycleCard` uses it and carries the key row; `curveDataUri` removed), and `src/lib/cardCurve.test.ts`. 149f055 is the Codex r1 fix: `cardRecordStats` adds the page's "Judged on" stat on the two cut cycles.
  - **CI and deploy:** CI ci.yml green on 149f055914 (`check-ci-status --wait`, GREEN after 2 polls, 65s). `check-deployed-sha-drift --service sinusoidal-history --wait` reads in-sync, live 149f0559 = head.
  - **Live read** (`fetch-cards.mjs`, node fetch of `/og?cycle=<slug>` for all 10, 2026-12-01T16:45Z): every card answers 200 `image/png` 1200x630, with the same byte sizes for a Chrome UA, `Twitterbot/1.0` and `facebookexternalhit/1.1`, and `cf-cache-status: DYNAMIC` (no edge copy to go stale). I read the live Kondratiev and turchin-fathers-sons frames by eye: strip, both keys and "Judged on: Annual figures" on the first, the curve alone on the second. A PowerShell `Invoke-WebRequest` got a Cloudflare challenge page instead, for its own UA only; that read was UNREAD, not RED.
  - **Frames, local, before the push:** all 10 rendered by calling the route's GET, read by eye after each round (`tmp/og-cards/after-*.png`, `r2-*.png`): the strip on the 9 paired cards, none on turchin-fathers-sons, keys on one row (Turchin's ends near x=900 of 1144), stats, hold-up line and footer in place.
  - **Tests:** `src/lib/cardCurve.test.ts`, 5 of 5, in a batch of 43 of 43 with curveFile and holdsUp. It pins the card's polylines to the page figure's, scaled into the card's box, on all 10 cycles, plus the key words, the "Judged on" pair and a ban on verdict and present-position words. Red-armed: `sy = h / (g.height + 10)` failed the drawing test on khaldun, then restored. Lint and `tsc -p tsconfig.test.json` exit 0.
  - **Codex:** 2 rounds, gpt-6.2-sol, read-only, banner workdir checked. r1 on 6bfa40d (effort high, 91,562 tokens) returned REQUEST CHANGES. Its one Medium, the stat naming a different record from the strip on Kondratiev, was fixed in 149f055. Both key lines HOLD. Its two Lows were observations: the route's wiring is covered by frames, not tests. r2 on 149f055 (effort medium, 39,319 tokens) returned PASS: the Medium is resolved and "Judged on" HOLDS.
  - **Round 0:** by inspection. The card adds no new sentence: the two keys are `curveFileWords`, reviewed for the curve file on 11-30, and "Judged on" with its values is the page's own stat. Both went through r1 and r2 as a claims pass anyway.
  - **Manager review items:** (1) "the card says in its image that the curve is not fitted": met, the curveKey under the strip. (2) No hatch: met, and tested. (3) The label vs strip HYPOTHESIS was real on Kondratiev and Turchin, so it is fixed by the "Judged on" stat; on the other 7 the stat and the key name the same series. (4) The distortion HYPOTHESIS was true and handled: the geometry is scaled apart in x and y (the strip's 900x164 shape does not fit 1088x124 unchanged), and no frame of the 10 shows a broken mark.
  - **Ledger:** I-098 minted at P1, closeWhen met live, to be closed at the close. I-097 gained the link-preview leg and today's probe windows to exclude.
- Section 0:
  - Primer: read `docs/cold-starts/2026-11-30.md`. Its first action said "Expect nothing due before 2026-12-02". **That was wrong:** the snapshot reads 3 due today (I-025, I-042, I-073). The 11-30 close listed the 12-02 and 12-16 reads and missed the three dated 12-01.
  - Listener: 🟢 SSE alive. The newest restart marker is 2026-12-01T15:24:40Z (pid 43888), followed by hello and a replay of 0. The loop is armed by `ScheduleWakeup`. All three waker rungs ran; rank 1 fired a wake-shorten for this kickoff and was relaunched.
  - Codex: GREEN, from the kickoff's probe line (15:24:49Z, execute and write proved).
  - CI: GREEN on a47d8adda4 (`check-ci-status --workflow ci.yml`, exit 0). Drift: in-sync, live a47d8add = head (`check-deployed-sha-drift --service sinusoidal-history`).
  - Harness: running 2.1.333 · fleet UNIFORM (28 of 28) · installed 2.1.333 (SAME).
  - Due gates: `3 gate(s) due on/before 2026-12-01` (snapshot `tmp/due-gates-snapshot.json`, taken once; 105 ledger items swept). I-042 and I-073 were run through `--run` and stamped; I-025 is waived (a date and a question, no command).
  - Product-love rotation: no cycle is due (`check-cycle-rotation`: journey-walk, 16 days of a 30-day cadence, exit 0). P3 is the normal P3.
  - Cards: `answered-cards` reads 0 for this lane, plus 4 portfolio-wide riders, none new. Two of them govern how this lane runs heavy jobs today (f1763afc: one slot per ordinary job; d362ad67: the short lane is on).
- Recs yesterday: one, I-096, the curve file. Executed, live at 35f612b (P3 ba27255a, manager review c975362e COMPLETED). It named the share card as the next reach step, and that is today's choice.

## Recommendation

### P1 selection packet

- **Outcome + item:** when a cycle page is shared, the preview the friend sees shows the cycle's drawn period over the record it is judged on, not the curve alone (I-098). The user problem is a HYPOTHESIS, in the sharer's words: "I sent it so they'd see someone checked it against data, and the preview shows a sine wave on its own."
- **Core-experience link:** the would-tell-a-friend moment ends with "look, someone actually checked" (`docs/evangelism-bar.md:20`). The friend meets the share card before they meet the page. Today it shows a curve and the words "Paired data", but no data.
- **Evidence:**
  - OBSERVED · code read, 2026-12-01 · `/og?cycle=<slug>` (`src/app/og/route.tsx:43-46`, `cycleCard` at :304) draws `curveDataUri(cycle)` (:562-589): one period, a peak marker and a midline, at 1088x148. No record is drawn. The card already names the record in its "Paired data" stat (:316-319) and carries the "Does it hold up?" line (:451-488). Limits: this is what the card draws, not what anyone does with it.
  - OBSERVED · code read · the page figure and the curve file get the curve and the record strip from one function, `curveGeometry` (`src/lib/curveGeometry.ts:23`). The record has its own strip and scale and shares only the time axis, which is the I-033 lesson: a record drawn on the curve's axes read as the cycle fitting. The card does not use it: `git grep -c curveGeometry` counts 0 in `src/app/og/route.tsx`, 3 in `src/lib/curveFile.ts` and 3 in `src/components/CycleCurveFigure.tsx` (the positive controls).
  - OBSERVED (carried, read 2026-11-30, older than 24h) · `gsc-read.mjs --start 2026-10-31`, page-only · 6 cycle pages were shown 23 times, with 0 clicks. The choice does not rest on this number. It says almost no one arrives, so an improvement to sharing reaches few people for now. Limits: as in the 11-30 packet (truncated, 2-3 days of lag, no shares visible).
  - MISSING · any share of a cycle page, and any count of card fetches. There are no client analytics, by standing choice. Whether `scripts/crawl-read.mjs` lists the `/og` path with its query, or can tell a link-preview bot apart, is UNREAD.
- **Prior-day retro finding that recurred and bears on this:** my 11-30 red read grepped a literal the code never writes, so it could not go green (corrected in 76ce838). Today's red read below comes with its positive control.
- **Revenue (the kickoff's question).** The 11-30 step produced the free keepable file: 9 per-cycle curve files are live at 35f612b. The next step is reach, not price. The card is what travels with every shared link, and today it under-shows the one thing the site does. The demand read stays the 60-day baseline (about 2027-01-20). A price test would be David's call, and none is proposed.
- **Permission:** a lane-owned product change. No David card names it, and no ledger row is parked or frozen. These bind it:
  - I-061: one period through `sampleDrawnPeriod`, with no present position. `curveGeometry` already does both.
  - The copy rule "no testability claim in snippet or card": the card adds no verdict words. Its existing "Does it hold up?" line is untouched.
  - Portable rule 6: any new word on the card (for example a strip label) gets a Codex claims pass. Rule 3: a Codex code review, because the card is published on every shared cycle link.
  - `docs/SCREENS.md` lists the share image among the NEXT design-pass faces. This change keeps the card's current face and only adds the strip. The restyle stays its own check.
- **Next action (improve):** in `cycleCard`, replace `curveDataUri` with a data-URI SVG built from `curveGeometry`: the curve band, plus the record's strip on the 9 paired cycles. The unpaired cycle (turchin-fathers-sons) keeps the curve alone. The card stays 1200x630. The strip takes its height from the curve band rather than pushing the stats and the hold-up line down. Whether to draw the pre-record hatch on the card is a P3 decision that needs the review's word. The page explains the hatch with a key, and the card has no room for one. My default is no hatch, stated. The first command is the red read, which counts 0 lines today against 3 and 3 for its controls:

  ```
  git -C C:/dev/skylark/sinusoidal-cycles grep -n -c "curveGeometry" -- src/app/og/route.tsx src/lib/curveFile.ts src/components/CycleCurveFigure.tsx
  ```

- **Acceptance (observable, numbered for P3's item-by-item answer):**
  1. The red read prints a count of 1 or more for `src/app/og/route.tsx`, and its two controls still print 3.
  2. On production, `/og?cycle=<slug>` answers 200 `image/png` at 1200x630 for all 10 cycles. On the 9 paired cycles the card draws a record strip under the curve. On turchin-fathers-sons it draws no strip. I read every frame by eye: no clipped text, and the hold-up line is whole.
  3. A test pins the card's curve and strip polylines to `curveGeometry`'s for at least one paired cycle, and it is red-armed (one targeted mutation goes red, then restore).
  4. The card carries no new verdict vocabulary (the `holdsUp.test.ts` ban list), no "now" and no present position. Any new word passes a Codex claims pass with no REFUTED-AS-WRITTEN.
  5. The card's other text is unchanged: theorist, subtitle, stats, hold-up line and footer, compared before and after.
  6. Codex: a code review and a claims pass, with model and effort pinned and the banner workdir checked. Each finding gets a disposition.
  7. CI is green, and the drift row reads in-sync on the shipped sha.
- **Delivery and encounter checks:** delivery is items 2 and 7, read live after the deploy. The card is cached (`s-maxage=86400`), so a platform's existing preview can lag by a day, and some platforms cache longer on their side. Encounter: the readable event would be a link-preview bot (Slackbot, Twitterbot, facebookexternalhit and the like) fetching `/og?cycle=` in the Render request logs. Whether `crawl-read.mjs` can see that is UNREAD; I read it once at P3 and say so. At 23 cycle-page impressions a month, N is about zero for months, so this is reported as unmeasured.
- **USER-FACING: yes.** Paths, expected:
  - `src/app/og/route.tsx` (the card)
  - `src/lib/curveGeometry.ts`, only if the card needs a height option
  - a test beside them
  - `continuity/items.json` (I-098)

  No prose mirror describes the card's drawing. That gets swept at P3, together with `public/llms.txt`.
- **HYGIENE INPUTS:**
  - (a) Due rows not bearing on the choice: 3, from `dated gates due today` (snapshot 2026-12-01).
    - **I-025** (waived read). Its premise is retired: I-061 (2026-10-21) retired the `/state/<year>` pages and deleted the phase classifier, and `PEAK_BAND|TROUGH_BAND` reads 0 matches in `src`. No 2027 edition renders, so a card asking David about the band would ask him to rule on a surface that no longer exists. Proposed disposition: close as superseded by I-061, with no card.
    - **I-042** (run and stamped). Live `/cycles/strauss-howe` still reads "before testing a 84-year claim" (snap line 106, `tmp/i042-strauss.txt`), and it still waits on a spectral re-freeze. Proposed: re-date, with the read quoted.
    - **I-073** (run and stamped). `CITATION.cff:21` and `:34` still carry "selection effect". Proposed: the helper drafts the abstract fix for the close to weigh, since a fix carries its own claims pass. Otherwise re-date with the reason.
  - (b) Owed child rows: none. Read: "rows owed to you in skylark-site's ledger" (0 of 860).
  - (c) CROSSED state reads: 2.
    - "dated gates due today" is 3 of 3 UNREAD at compose. Those are the rows in (a).
    - "board cards carrying David's word" is 4, all portfolio-wide riders with none for this lane (above).
    - Stale-actionable (3 of 11, 7d) printed no threshold clause. missingLinkedCommits swept nothing (0 of 0), which is not a clean read.

<!-- findings:begin -->
**Corrections to the packet (P3, 2026-12-01).**
- The packet said the card "names the record in its Paired data stat". On Kondratiev and Turchin it names the paired series, while the strip draws the cut the verdict counts. That is the manager's hypothesis, measured true, and fixed in 149f055.
- The packet guessed `curveGeometry` might need a height option. It did not: the card scales the geometry's points itself.

**Corrections to the round-2 packet (P3, I-099).**
- The packet put the stat values in Plex Serif. The page's stats `<dl>` (page.tsx:440) sits beside `#does-it-hold-up`, not inside it, so `.font-mono` gives its values the display face (Codex r1 M1). They are in display now.
- Acceptance 1 expected `ibm-plex` in `route.tsx`. The faces live in `src/lib/ogFonts.ts`, which the route imports, so `route.tsx` still reads 0 by design. The red read now counts `ogFonts.ts` 3 (the I-099 readCommand).
- A page residual this surfaced, not fixed today: the cycle page's figure key (`CycleCurveFigure.tsx:241`, `data-key="paired-series"`) gets no pass rule and falls back to Geist with the flag on. It is proposed for a row at the close.
<!-- findings:end -->

### P1 selection packet, round 2

Round 1 (I-098) shipped the record strip on the share card, live at 149f055. Round 2 picks the next face on the same surface. The packet as posted is in `tmp/p1-packet-2026-12-01-r2.md`. Its substance:

- **Outcome + item:** the share card (`/og`, the main card and the 10 cycle cards) is set in IBM Plex Sans Condensed 600 and Plex Serif, behind the design-pass flag (I-099, minted at P3; SCREENS.md "Share image", NEXT since 2026-11-24). The user problem is a HYPOTHESIS: "the preview looked like a generic chart card, and the page I clicked through to looks like a different site."
- **Evidence:**
  - OBSERVED · frame `tmp/og-cards/r2-kondratiev.png`: the title, the values and the two italic-coded lines all render in one upright sans. The code asks for Georgia and system-ui (`route.tsx:124`, `:137`, `:330`, `:343`), and the route passes no `fonts` option.
  - OBSERVED · `image-response.md:52`: only ttf, otf and woff are supported, and the site's Plex files are woff2 (`designPassFonts.ts:11-21`). P3 vendors a woff or ttf latin subset.
  - OBSERVED · the red read: `ibm-plex` is absent from `route.tsx`; its control counts 3.
  - MISSING · shares, preview-bot fetches (I-097, 12-16), and any reader's reaction to the look.
- **Why this one:** the only NEXT face that reaches people who never opened the site. I-073 keeps its 12-08 date and its pinned claims pass. I-086 (due 12-02) reaches only readers who drag the slider.
- **Revenue:** no step this session; the card is reach. The demand read stays at about 2027-01-20.
- **Permission:** lane-owned, inside the live design-pass system (I-087). The card is gated on `NEXT_PUBLIC_DESIGN_PASS_VARIANT === "a"`, so the tested rollback covers it. It changes no words, so no claims pass is owed. It still gets a Codex code review (rule 3).
- **Next action (improve):** load the three faces at module scope and pass `fonts` to `ImageResponse` when the flag reads `a`. Map labels, keys and the title to Sans Condensed 600, and values and prose to Serif 400/600, upright. Flag off, the bytes stay the same.

  ```
  git -C C:/dev/skylark/sinusoidal-cycles grep -n -c "ibm-plex" -- src/app/og/route.tsx src/lib/designPassFonts.ts
  ```

- **Acceptance:**
  1. The red read prints 1 or more for route.tsx, and the control still prints 3.
  2. Production, flag on: all 11 cards answer 200 png 1200x630 to Chrome, Twitterbot and facebookexternalhit, and I read every frame by eye.
  3. Flag off: all 11 PNGs are byte-identical to the round-1 cards.
  4. Every string is unchanged.
  5. A red-armed test pins fonts on with the flag and none without it.
  6. A Codex code review, with each finding dispositioned.
  7. CI is green and the drift row reads in-sync.
  8. The SCREENS.md row moves to DONE.
- **Delivery and encounter:** delivery is items 2 and 7. The card is cached for a day (`s-maxage=86400`). The encounter leg is on I-097, and with N about zero it is reported as unmeasured.
- **USER-FACING: yes.** `src/app/og/route.tsx`, new `src/fonts/*` (3 files), maybe `src/lib/ogFonts.ts` and a test, `docs/SCREENS.md`, `continuity/items.json`. The mirrors name no fonts (grep 0).
- **HYGIENE INPUTS:**
  - (a) None due: "dated gates due today: 0", and the verify leg reads CLEAR 3 of 3.
  - (b) None: 0 of 860 rows owed.
  - (c) 2 CROSSED reads. Cards: 4 riders, 0 new. HEAD CI: UNKNOWN at compose, re-read GREEN on 3889e0f81a, and drift is in-sync.

## State Appendix

- Codex at P1: 0 calls (probe GREEN on the kickoff; declined, because nothing needs review before P3). At P3: 2 calls (r1 on 6bfa40d, r2 on 149f055), both reviews.
- Hygiene helper: dispatched at P3 start. Draft `tmp/hygiene-draft-sinusoidal-cycles-2026-12-01.md`, 3 drafts (I-025 close as superseded, I-042 re-date, I-073 re-date with replacement text), no production lines, engineering-zero 0 findings.
- Round 2: Codex at P1 0 calls (probe GREEN, declined). At P3 2 calls, both reviews (r1 on 34ef00e, r2 on 0f0717a). Hygiene helper dispatched at P3 start: draft `tmp/hygiene-draft-sinusoidal-cycles-2026-12-01-r2.md`, 0 lines. check-wait-justification PASS (0 warn); check-engineering-zero PASS (0 findings; it searched no Sentry project, so this covers Dependabot only). Heavy-run: typecheck waited 0s twice (held 15.7s, then 5.8s); the short lane ran lint and tests with no wait.
- Heavy-gate: typecheck waited 4m35s; the test-and-render batch 12m07s; lint 4m33s. The short lane ran the first test runs and one lint at once; the lint overran its 60s declaration (held 1m40s, MIS-DECLARED).

### Close

- ACTION: COMPLETED · item I-098 · P3 f079a76d. The acceptance in force (the P1 packet plus the review's "not fitted" key) was met live at 149f0559 (manager review 000deb3f, COMPLETED).
- Since the P3 post: the manager review's SUGGESTION is done. The "Judged on" test was red-armed by swapping `judgedOn` for `name`, which failed on kondratiev ("expected 'Annual figures'"). It was restored, and the test went back to 5 of 5, with `src` clean.
- Hygiene draft, 3 lines, all ACCEPTED:
  - I-025 closed as superseded by I-061, with no card.
  - I-042 re-dated to 2026-12-15 (still "a 84-year" on live strauss-howe, waits on a re-freeze).
  - I-073 re-dated to 2026-12-08 (CITATION.cff still says "selection effect"; the drafted replacement text is on the row).
  - READ-MUTATED: none. check-wait-justification: PASS, 0 warn. check-engineering-zero: PASS, 0 findings, 0 unreadable.
- Ledger delta:
  - I-098 minted and closed (live read).
  - I-025 closed.
  - I-042 and I-073 re-dated.
  - I-097 gained the link-preview leg and today's probe windows.
- Due gates: `check-due-gates-dispositioned` reads "verdict: CLEAR — every gate due at Phase 0 was dispositioned", snapshot CURRENT (taken 2026-12-01, 3 rows).
- Pending reads: 2026-12-02 I-086, I-087, I-071 · 2026-12-08 I-073 · 2026-12-15 I-042 · 2026-12-16 I-091, I-094, I-095, I-097 · about 2027-01-20 the 60-day baseline.
- The receipt is unchanged from the P3 post (f079a76d). The encounter stays blind until I-097's leg is built.

### Close, round 2

- ACTION: COMPLETED · item I-099 · P3 3de4c3e3. The acceptance in force (the round-2 packet as approved, 3b5489e7) was met live at b3bacfb3 (manager review c3460211, COMPLETED). Acceptance 1 read 0 for `route.tsx` because the faces live in `src/lib/ogFonts.ts` (3); I-099's readCommand points there.
- Since the P3 post: nothing changed in code. Origin's head is 17c5ffe, the doc-only report commit, so the served code is b3bacfb's.
- Hygiene draft (`tmp/hygiene-draft-sinusoidal-cycles-2026-12-01-r2.md`): 0 lines, so 0 accepted, 0 amended, 0 rejected. READ-MUTATED: none. check-wait-justification: PASS, 0 warn. check-engineering-zero: PASS, 0 findings. That covers Dependabot only; no Sentry project is registered for this lane.
- Ledger delta:
  - I-099 minted and closed. The encounter is blind until I-097's preview-bot leg, read 2026-12-16.
  - I-100 minted, dated 2026-12-04: the page's figure key falls back to Geist under the flag.
  - I-101 minted, dated 2026-12-17: an og:image version query, decided after I-097's read.
  - I-097 gained this round's probe window.
- Process slip, recorded: the first test batch (3 files, 16s) ran outside heavy-run.
- Due gates: `check-due-gates-dispositioned` reads "verdict: CLEAR — every gate due at Phase 0 was dispositioned", snapshot CURRENT (taken 2026-12-01, 3 rows).
- Pending reads:
  - 2026-12-02: I-086, I-087, I-071.
  - 2026-12-04: I-100.
  - 2026-12-08: I-073.
  - 2026-12-15: I-042.
  - 2026-12-16: I-091, I-094, I-095, I-097.
  - 2026-12-17: I-101.
  - About 2027-01-20: the 60-day baseline.
- The receipt is unchanged from the P3 post (3de4c3e3).
