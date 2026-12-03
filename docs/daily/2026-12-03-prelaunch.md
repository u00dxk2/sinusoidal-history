# Daily report — sinusoidal-cycles — 2026-12-03 (Thursday, MT)

## BLUF

**Shipped: the poster is set in the site's own faces (I-102, live at 9128b315; the change is dd599aa).** With the design-pass flag on, as it is in production, /poster and the PNG its button saves now use Plex Sans Condensed 600 for names, labels and numbers, and Plex Serif 400 for the prose, all upright. Before, it used Fraunces, Geist and Geist Mono, with a faked italic and tracked uppercase. No word changed. The title's second line is set slightly smaller, because in the wider serif "once" wrapped onto a line of its own. On production, `check-pass-faces --paths /poster` went from CANNOT JUDGE (no root) to 0 off-face of 144 runs at both viewports, and the 13 entry pages still answer on a 320x568 first screen. Nobody is measured seeing it (no client analytics). New: I-104, every row description on the poster is cut mid-word, before and after this change.

**P1 picked the poster (I-102, pulled forward from 12-09).** /poster is the one reader-facing page with text that the design pass never reached. The pass faces have been on in production since 11-18, yet by its source the poster still asks for Fraunces, Geist and Geist Mono, with a synthesised italic on "each drawn once" and on the maker line. It is also the likeliest paid object (a print). P3 would give the poster a `[data-dp]` root behind the flag and add rules for its own markup, with no word changed. The check would then cover /poster, and the downloaded PNG would be read by eye, since that file is the object a reader keeps.

One premise in the row is wrong as written: the poster's SVG carries no text (Poster.tsx:249-259 has a line and a polyline only), so it does **not** need its own SVG runner. All of its text is HTML, which `check-pass-faces` already reads once a `[data-dp]` root exists. The red read today: CANNOT JUDGE on both legs (no root). The packet is under Recommendation and waits for the manager review. Nothing user-facing is committed.

## What changed

- **Shipped (P3, live at 9128b315): the poster in the pass faces (I-102, closed).**
  - **Commits:** dd599aa is the change (`src/components/Poster.tsx`, `src/app/globals.css`, `docs/SCREENS.md`, and the runner `docs/design-pass-2026-11-17/run-poster.mjs`). 9128b31 holds the Codex r1 fixes (the runner's root gate, and the loading line in `src/app/poster/page.tsx`).
  - **What changed on the page, under the flag:** the whole page, control bar included, carries `data-dp="poster"` (manager item 2: the bar is in the pass). Names, labels, numbers and axis years are in the display face at 600, and the standfirst, descriptions, the title's second line and the maker line are in the text face at 400. Everything is upright: the h1's inline italic is dropped under the flag (manager item 1). Tracked uppercase shows the words as written. The title's second line is 0.88em. The first flag-on build showed "once" wrapping alone onto a third line in the PNG, so it was re-measured after the fix.
  - **Before, on production:** `check-pass-faces --paths /poster` read CANNOT JUDGE at both viewports (no `[data-dp]` root).
  - **After, on the flag-on build** (`run-poster.mjs` through heavy-run, run twice; the second run is the one that counts, after the title fix):
    - textContent identical (3516 chars at both viewports);
    - `check-pass-faces` 0 off-face of 144 runs at each viewport (Plex Sans Condensed SemiBold 1003 glyphs, Plex Serif 3348);
    - the saved PNG is 2400x3174 (it was 2400x3372 with the wrapped title), read by eye, Plex embedded;
    - folds 13 of 13 at 320, 360 and 390, the same spares as live (perez and modelski 0px at 320).
    - The generic `[data-dp] h1` and `.font-mono` rules (manager item 3) were in place for all of these reads.
  - **After, on production** (`run-poster.mjs --origin https://sinusoidalhistory.com`): root "poster" at both viewports, `check-pass-faces --expect-root poster` 0 off-face of 144 at each, the PNG 2400x3174 (741,310 bytes, the same as the build's), read by eye, and folds 13 of 13 at all three sizes. CI ci.yml green on 9128b31. `check-deployed-sha-drift --service sinusoidal-history --wait`: in-sync, live 9128b315 = head.
  - **Red read:** production before the change, `check-pass-faces https://sinusoidalhistory.com --paths /poster`, printed "RESULT: CANNOT JUDGE — 2 leg(s) had no [data-dp] root (exit 2)".
  - **Flag off:** judged by inspection, not built. Every new selector starts `[data-dp="poster"]`, the root and the fallback's root are absent without the flag, and the inline italic is kept when the flag is unset. Codex r1 read the same and agreed.
  - **Codex** (gpt-6.2-sol, read-only, banner workdir checked each round):
    - r1 on dd599aa (high): REQUEST CHANGES.
      - MEDIUM, the live run never gated on finding the poster or its root: CONFIRMED, fixed in 9128b31 (a `measured` gate in both modes, and `--expect-root poster`).
      - MEDIUM, a stale server whose assets are in `.next`, or a redirect to another host ending at /poster, could be measured: PLAUSIBLE, recorded in the runner's header. The build run refuses to start if anything answers on its port, and the live run is paired with the drift read.
      - LOW, whitespace-collapsed text compare: CONFIRMED as a limit, recorded; the diff edits no text node.
      - LOW, "Loading poster…" in Geist outside the root: CONFIRMED, fixed in 9128b31.
    - r2 on 9128b31 (medium): both fixes verified. One LOW, CONFIRMED and recorded: if hydration were still pending after `networkidle`, check-pass-faces would read the fallback root and FAIL with "no text probed". It fails closed (a red, never a false green), and it did not occur in three runs.
  - **SCREENS.md:** the Poster row is DONE, and its old premise (the SVG needs its own runner) is corrected. Counts: DONE 12, NEXT 2.
  - **Ledger:** I-102 closed with the live reads. I-104 minted for the cut descriptions (12-10).
  - Hygiene helper: dispatched at P3 start. Its draft `tmp/hygiene-draft-sinusoidal-cycles-2026-12-03.md` has 0 lines. check-wait-justification PASS (35 of 111) and engineering zero PASS (0 findings; Sentry: none registered for this lane).
  - Receipt: USER-VISIBLE: the poster page and the PNG its Download button saves are set in the site's own Plex faces, upright, instead of Fraunces, Geist and Geist Mono with a faked italic and tracked uppercase — dd599aa [proof: production check-pass-faces --paths /poster CANNOT JUDGE (no root) before → 0 off-face of 144 runs at 1280 and 390 after, and the saved PNG read in Plex; live 9128b315 = head, check-deployed-sha-drift in-sync] [coverage: Search Console page-only · last good read 2026-12-02 · founder+test excluded no] [exposure: blind — no client analytics or download count by standing choice; Search Console shows impressions, never a view or a download · bug row I-087]

<!-- findings:begin -->
- The packet's premise from I-102 and SCREENS.md:32, "the chart is client-rendered SVG, so it needs its own runner", was wrong. The strip SVG draws no text, and the existing check read every word once the page had a root.
- Every row description on the poster is cut mid-word at 1280 (10 of 10), on production before this change and after it. This is now I-104.
<!-- findings:end -->

- P1 (earlier today): the selection below.
- Section 0:
  - Primer: `docs/cold-starts/2026-12-02.md` (no 12-03 file). Its first action, the snapshot, ran: `0 gate(s) due on/before 2026-12-03` (111 ledger items swept, `tmp/due-gates-snapshot.json`, taken once).
  - Listener: 🟢 SSE alive (restart at 2026-12-03T14:32:40Z, pid 32168, hello, replay 0). The loop is armed by `ScheduleWakeup`. All three waker rungs ran; rank 1 fired a wake-shorten for this kickoff and was relaunched.
  - Codex: GREEN, from the kickoff's probe line (14:33:51Z, execute and write proved).
  - CI: GREEN on b9151a65aa (`check-ci-status --workflow ci.yml`, exit 0). Drift: in-sync, live b9151a65 = head (`check-deployed-sha-drift --service sinusoidal-history`). A first call with `--service sinusoidal-cycles` matched no service; the Render name is `sinusoidal-history` (render.yaml:3, daily-config.md:78).
  - Harness: running 2.1.335 · fleet UNIFORM (28 of 28) · installed 2.1.335 (SAME). The tracked record moved 2.1.277 → 2.1.335 (CHANGED, a note only).
  - Product-love rotation: no cycle picks this lane (`check-cycle-rotation`, exit 0).
  - Cards: `answered-cards` reads 0 lane cards and 2 portfolio-wide riders (n8n "cancelled already", 1 new; ElevenLabs downgrade). Neither binds this lane.
  - Working tree: clean at start.
- Recs yesterday: one, I-100, the cycle-page figure in the pass faces. Executed, live at 188416b4. Its go-big leg (/embed/docs and /poster) was carried as I-103 (12-14) and I-102 (12-09); I-102 is today's choice.
- Prior-day retro findings (3 on discipline): one bears on today. Q5 says a push with no CI run should read githubstatus first. It applies at P3's push and is noted there.

## Recommendation

### P1 selection packet

- **Outcome + item:** I-102, /poster into the design pass. The user problem is a HYPOTHESIS: "the poster I'd print or share looks like it came from a different site than the pages that sent me there."
- **Evidence:**
  - OBSERVED · `check-pass-faces https://sinusoidalhistory.com --paths /poster`, production, 2026-12-03, 1280x900 and 390x664: CANNOT JUDGE on both legs, "no [data-dp] root". It is the row's own open state.
  - OBSERVED, from the source · `src/components/Poster.tsx` and `src/app/poster/page.tsx`: no `data-dp` anywhere. The page sits outside the `(app)` group, and every `[data-dp]` rule in `globals.css:213-404` therefore misses it. The faces it asks for: `.font-display` (h1, row names), `.font-display-italic` with `font-style: italic` (the h1's second line, the maker line, the standfirst, "Drawn from"), `.font-mono` (eyebrow numbers, the domain, period, peak, confidence, the axis years, the footer caveat), Geist sans (the row descriptions, the eyebrow, the controls), and tracked uppercase in several places.
  - OBSERVED, from the source · the strip SVG (`Poster.tsx:249-259`) draws a baseline and a polyline, with no `<text>`. So the "SVG needs its own runner" premise in I-102's readCommand and SCREENS.md:32 is wrong. `check-pass-faces` reads every HTML text run under a root.
  - OBSERVED, from the source · the pass fonts reach /poster: `dpFontVariables` is applied in the root layout (`src/app/layout.tsx:6`), not the `(app)` layout.
  - HYPOTHESIS · the Download PNG button (`html-to-image` `toPng`, Poster.tsx:48-67) embeds the page's web fonts. If it does not, the file a reader keeps would fall back to a system face even with the page right. That is the leg most likely to fail, and it can only be judged by downloading the PNG and looking.
  - OBSERVED · Search Console, 11-02 to 12-02 (yesterday's read, under 24h): 80 impressions, 2 clicks, both on `/`. No /poster row was named in it.
  - MISSING · any reader's reaction, any poster download count or print request (no client analytics, by standing choice).
- **Permission:** lane-owned, inside the live design-pass system (I-087), gated on the build-time flag with its tested rollback (docs/SCREENS.md). No word changes, so no claims pass is owed. A Codex code review (portable rule 3; it touches a public surface's look, not its claims).
- **Next action (improve):** give the poster's sheet a `data-dp="poster"` root when `designVariant()` is set, and add `[data-dp="poster"]` rules: text face for the standfirst and row descriptions, display face at 600 for the names, labels and numbers, everything upright, and the tracked uppercase lowered to the source's own case as on the home chart. Then point `check-pass-faces` at /poster (a root other than "prose" is allowed, as the cycle pages are). Red read, already taken:

  ```
  node C:/dev/skylark/sinusoidal-cycles/scripts/check-pass-faces.mjs https://sinusoidalhistory.com --paths /poster
  ```

- **Acceptance:**
  1. `check-pass-faces --paths /poster` reads 0 off-face at both viewports: CANNOT JUDGE today, PASS on a local flag-on build, then on production.
  2. The poster's text is unchanged: the whole textContent of the sheet is identical before and after (a before/after snap of the sheet; the rendered-text gate does not see this client page).
  3. Flag off, no change: the root is absent, and every new selector starts `[data-dp="poster"]`.
  4. The sheet stays 1200px wide, and no row description newly truncates (the description is `truncate`; the text face is wider than Geist). Rows that were cut before are listed, and the count after is not higher.
  5. The downloaded PNG at 2x, read by eye, carries the Plex faces. If html-to-image drops them, that is fixed before ship or the leg is held with a reason.
  6. Folds: /poster is not an entry page, and the 13 entry pages are untouched (no shared CSS outside the new root). `check-entry-folds` 320x568 13 of 13, /cycles/perez and /cycles/modelski still 0px.
  7. Codex review with dispositions, CI green, drift in-sync, I-102 closed with the live read, and SCREENS.md:32 rewritten (the SVG-runner premise dropped).
- **Delivery and encounter:** production reads after the deploy (`check-pass-faces --paths /poster`, drift). Encounter is unmeasured: no client analytics. A poster download leaves no trace we can read. The event that would show it is a /poster click in Search Console page-only rows, and none is on record.
- **Revenue:** a print of the poster is the most plausible thing a stranger would pay for. Today's step toward it: make the poster the thing a print would be (the site's own faces, upright, in the PNG too). No paid step, no price and no checkout this session; the demand read is at the 60-day baseline (about 2027-01-20). Revenue: none (RevenueCat snapshot, takenAt 2026-12-02T11:17Z); Stripe UNREAD.
- **USER-FACING: yes.** `src/components/Poster.tsx` (the root attribute only), `src/app/globals.css`, `scripts/check-pass-faces.mjs` (if /poster needs a root allowance), `docs/SCREENS.md`, `continuity/items.json`.
- **Hold:** /cycles/perez and /cycles/modelski are at 0px spare at 320x568. Nothing here touches a cycle page.
- **HYGIENE INPUTS:**
  - (a) none: `dated gates due today` reads 0 due on or before 2026-12-03 (snapshot, 111 swept).
  - (b) none: 0 of 865 owed rows name this lane (skylark-site ledger).
  - (c) none crossed. Every kickoff state read printed no CROSSED threshold: HEAD CI GREEN, report PENDING (this file), queued rows 0, stale-actionable 0 of 13, missingLinkedCommits nothing swept, cards 0 lane cards (2 riders, read).

## State Appendix

- Due-gate snapshot: `tmp/due-gates-snapshot.json`, 0 due, taken 2026-12-03.
- Next dated reads (from the snapshot's ledger, not this list): 12-08 I-073; 12-09 I-071, I-086, I-087, I-102; 12-14 I-103; 12-15 I-042.
- I-071 is on its sixth re-date. Its deciding input is a UX decision this lane owns. It is decided or closed with a reason on 12-09, not re-dated again.

### Close

ACTION: COMPLETED · item I-102 · P3 4fa34690

- **Manager review (bus 3c1255d4): COMPLETED, no defects.** The review read the live page's computed styles itself. All three P1-review risks hold: the inline italic is gone under the flag, the control bar is in the pass, and the generic `[data-dp]` rules land as intended.
- **State since P3:** none changed. Production is still at 9128b315 for the change. The report commit e1dd51f is docs-only.
- **Hygiene draft:** 0 lines (0 accepted · 0 amended · 0 rejected). It had no READ-MUTATED lines. `check-wait-justification` PASS (35 of 111). `check-engineering-zero --project sinusoidal-cycles` PASS: 0 findings, 0 unreadable. Its Sentry half covers no project registered to this lane.
- **Ledger delta today:**
  - I-102 closed (P3).
  - I-104 minted, next evaluation 2026-12-10: every poster row description is cut mid-word, 10 of 10.
  - I-087 note: the poster's encounter is blind until a /poster row appears in a Search Console page-only read. That is the first-event trigger.
- **Due gates:** `check-due-gates-dispositioned` (no flag) printed "verdict: CLEAR — every gate due at Phase 0 was dispositioned", with the snapshot CURRENT (taken 2026-12-03, 0 due).
- **Receipt:** unchanged from P3 (4fa34690). The exposure stays blind and the outcome stays open.
- **Pending reads (ledger dates):**
  - 12-08 I-073
  - 12-09 I-071, I-086, I-087
  - 12-10 I-104
  - 12-14 I-103
  - 12-15 I-042
  - 12-16 I-091, I-094, I-095, I-097
  - 12-17 I-101
