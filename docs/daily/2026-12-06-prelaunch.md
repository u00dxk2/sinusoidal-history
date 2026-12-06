# Daily report — sinusoidal-cycles — 2026-12-06 (Sunday, MT)

## BLUF

**Shipped: the embed instructions page now wears the site's redesign, and code on every redesigned page keeps a monospace face (I-103, closed; live at 1585ca7, the change is b7fee60).** A site owner reading `/embed/docs` gets the same faces as the rest of the site, with each iframe snippet, query key and cycle id in their own system monospace. On production the faces check reads 0 failed runs of 84 at both viewports; before the deploy it could not judge the page. The same rule fixed `/colophon`, which this morning's counter commit had put out of the pass faces on production. A read-only Codex review ran 3 rounds and raised 11 Low findings: 10 fixed, 1 deliberate. CI is green and the deploy is live. Nobody has visited any page since the deploy (PostHog: 0 page views; the counter's last event is this morning's labelled test).

**P1 picked I-103: the embed instructions page (`/embed/docs`) is the one reader page still outside the design pass, and its first step is deciding what face its code is set in.** A site owner who wants the chart on their own page reads `/embed/docs` to copy the iframe. Today that page renders in the pre-pass look while every other page wears the new one, and the production faces check cannot judge it at all (no `[data-dp]` root, read today at 1280x900 and 390x664). Most of the page is `<code>` and `<pre>` snippets. The pass ships no monospace face, and `docs/DESIGN.md:62` drops Geist Mono because "Monospace labels on a product that is not about code are a tell". This page *is* about code, so the lane's proposal for P3 is to exempt real code from the pass map (a system monospace stack, written into `docs/DESIGN.md` and `scripts/check-pass-faces.mjs`) rather than ship a Plex Mono subset for one page. The decision is recorded first, then the page joins the pass.

**The new page-view counter works end to end, proved with a labelled test visit.** One clean, non-automated Chrome window loaded `/cycles/dalio?synthetic=1`. PostHog had the `$pageview` 5 seconds later with `is_synthetic=true`, the query string cut off, and `app_version` matching the live build (db959451b9ec). Before that visit the counter held 8 unlabelled events (6 page views, 2 page leaves, 2026-12-06 14:42Z to 16:40Z). None of them is established as a real reader: they may be David or the build session checking the deploy.

## What changed

- **Shipped (P3, live at 1585ca7; the change is b7fee60): the embed instructions page joins the redesign, and real code keeps a monospace face (I-103, closed).**
  - **Manager review (bus msgId 17bba2cd): APPROVE**, with the exemption scoped to code text only. Its HYPOTHESIS that one rule would cover both the `.font-mono` spans and bare `<code>` was checked: the existing `[data-dp] .font-mono` rule set the eight code spans in the condensed display face. The new rule `[data-dp] :is(code, pre)` and `[data-dp] :is(code, pre).font-mono`, at specificity (0,2,1), covers both. The `preview:` label keeps `.font-mono` in markup, and the pass maps it to the display face as furniture, so the flag-off page needed no markup change. The suggested Copy button was not built.
  - **Decision:** text inside `<code>` or `<pre>` is set in the reader's system monospace (`ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace`), upright at 400. No Plex Mono subset is shipped. Recorded in `docs/DESIGN.md` (Type).
  - **Corrective, found on the way:** `/colophon` was failing the faces check on production this morning. The page-view counter's privacy text (db95945) added two `<code>` elements, and under the flag they drew in Geist Mono. The same rule fixes it. `/methods`' five code elements (`cos(Δφ)` included) move from the condensed display face to the system monospace.
  - **Checker:** `scripts/check-pass-faces.mjs` judges a run inside `code` or `pre` by the code rule: a system font, 400, upright, decided by the element. It does not check that the font is a monospace, and it says so.
  - **Before → after on production:** `/embed/docs` read CANNOT JUDGE (no `[data-dp]` root) and `/colophon` FAIL (2 runs in Geist Mono at both viewports). At live 1585ca7: `check-pass-faces https://sinusoidalhistory.com --paths /embed/docs --expect-root prose` reads 0 failed runs of 84 (32 in code, Consolas on the reading machine) at 1280x900 and 390x664, and the default prose pages (/cycles, /methods, /about, /colophon, 404) read 0 failed runs of 1,374. Exit 0 both.
  - **Local flag-on build (`docs/claims/run-i103.mjs`, one heavy-gate admission):** rendered text identical to production on `/embed/docs`, `/colophon` and `/methods`. Entry folds 13 of 13 at 320x568 and 390x664. No horizontal overflow at 1280 or 390. Two legs failed on load under a stalled memory sampler (a `/cycles` load timeout, and a 360x560 home chart that had not drawn) and passed when re-run alone on the same build: `/cycles` 0 failed, folds 13 of 13 at 360x560. Two red-arms: code forced into a shipped web face at 400 exits 1, with 32 web-font rejections per leg recorded in the JSON; prose forced into a system monospace exits 1.
  - **Codex (gpt-6.2-sol, medium, `--sandbox read-only`, banner workdir `C:\dev\skylark\sinusoidal-cycles` checked each round; prompts and verdicts in `tmp/codex-i103/`):**
    - r1 on b7fee60: 5 Low. 4 CONFIRMED and fixed in 018fe17: the read command now passes `--expect-root prose`; the red-arm isolates the web-font branch; the code rule's claim narrowed to "system font"; the Methods row corrected. 1 DELIBERATE: `DESIGN.md:66/97` sit in a file headed "Record of 2026-11-17, kept as written".
    - r2 on 018fe17: 4 Low, all CONFIRMED and fixed in 49b8e63. The result lines still claimed more than the rules check, the second round to find that class, so the shape changed: the lines state counts, and the rules live in the file header. The red-arm reads its JSON; the flag-off leg is stated as by construction.
    - r3 on 49b8e63: 2 Low, the third instance of the same wording class. Both claims were cut in 1585ca7 (the FAIL line is a count; the red-arm says what its JSON records). No verify round after a same-class stop.
  - **Delivery:** CI `ci.yml` green on 1585ca7 (`check-ci-status --sha … --wait`, 201 s). `check-deployed-sha-drift --service sinusoidal-history`: live 1585ca7 is the branch head.
  - **Encounter:** no-arrival, 0 of 0. PostHog 454749, app `sinusoidal-cycles`, `$pageview` since 2026-12-06 20:30Z: 0 rows on any page. Positive control: today's 7 page views end with the labelled test at 17:32:58Z (`is_synthetic=true`), so the counter records; nobody has arrived since the deploy.
  - **Outcome:** open. The row is closed on its proof; whether an embedding site owner finds the page easier to use is unread.
- Fast-forwarded `main` 868617d → db95945 (the counter, e154582, and its Codex round-1 fixes, db95945, built in another worktree). `npm install` added `posthog-js@1.457.11`, which the counter commits require.
- Analytics state: a cookie-free PostHog page-view counter has been live since the 2026-12-06 deploy (project 454749, app `sinusoidal-cycles`; `src/lib/analytics.ts`). One labelled positive control was read back today. Real-reader counts are UNREAD until an event can be told apart from our own visits. Read it with `posthog-hogql-read.mjs --key-env POSTHOG_READ_API_KEY`; `POSTHOG_API_KEY` returned HTTP 403 on the same POST.

- Fast-forwarded `main` 868617d → db95945 (the counter, e154582, and its Codex round-1 fixes, db95945, built in another worktree).
- Analytics state: a cookie-free PostHog page-view counter has been live since the 2026-12-06 deploy (project 454749, app `sinusoidal-cycles`; `src/lib/analytics.ts`). One labelled positive control was read back today. Real-reader counts are UNREAD until an event can be told apart from our own visits.

## Recommendation

### P1 selection packet

- **Outcome + item:** I-103, `/embed/docs` joins the design pass, after a recorded decision on its code face. The user problem in a site owner's words (HYPOTHESIS, no owner has written in): "I want this chart on my page; show me exactly what to paste, and make it look like the site I'm embedding."
- **Evidence:**
  - OBSERVED · `check-pass-faces.mjs https://sinusoidalhistory.com --paths /embed/docs` (the row's readCommand, run today from PowerShell): CANNOT JUDGE at both viewports, "no [data-dp] root". The open state is unchanged since 12-02.
  - OBSERVED · `src/app/embed/docs/page.tsx`: 19 `<code>`, `<pre>` or `font-mono` occurrences. The page is mostly copy-paste snippets.
  - OBSERVED · `docs/DESIGN.md:58-62`: the pass ships Plex Sans Condensed and Plex Serif only; Geist Mono was dropped because monospace on a non-code product is a tell. `/embed/docs` is the one page where the text is code.
  - OBSERVED · PostHog project 454749, `app = 'sinusoidal-cycles'`, last 3 days, read today through `posthog-hogql-read.mjs --key-env POSTHOG_READ_API_KEY`: 8 events before the control, 0 of them on `/embed/docs`. Positive control: 1 `$pageview` on `/cycles/dalio`, `is_synthetic=true`, ingested 5 s after load.
  - OBSERVED · the kickoff said the counter had "3 events and 0 controls"; the live read today says 8 and now 1 control. The live read is the newer one.
  - MISSING · any embedding site, any `/embed` load (the counter never sends from `/embed`, by design), any site owner's words about the docs page.
- **Permission:** lane-owned. The row's description says the code face "is a lane design decision, not David's". No board card is open on it. No freeze covers `/embed/docs`. `/embed` itself is out of scope (it renders inside other sites).
- **Next action:** improve. First command (from PowerShell; Git Bash rewrites the path argument):

```
node C:/dev/skylark/sinusoidal-cycles/scripts/check-pass-faces.mjs https://sinusoidalhistory.com --paths /embed/docs
```

  Then record the code-face decision in `docs/DESIGN.md`, teach `check-pass-faces` the same rule, put `data-dp="prose"` on the page behind the existing flag, and read it on a local flag-on build before pushing.
- **Acceptance condition:** the row's closeWhen. A recorded code-face decision in `docs/DESIGN.md` and in `check-pass-faces`; with the flag on in production, `/embed/docs` carries `data-dp="prose"`; `check-pass-faces --paths /embed/docs` reads 0 off-face runs at both viewports; the flag-off page is unchanged.
- **Delivery and encounter checks:** delivery is the production faces read above after the deploy reads live. Encounter is a `$pageview` on `/embed/docs` with `is_synthetic=false` in project 454749. At today's traffic (0 of 8 events on that page), it is readable at N=1 and may not appear for weeks. An embed load is invisible by design.
- **USER-FACING: yes.** Paths: `src/app/embed/docs/page.tsx`; the pass stylesheet or `src/lib/designPassFonts.ts` if a face rule moves; `docs/DESIGN.md`; `scripts/check-pass-faces.mjs`; `docs/SCREENS.md` (the "Embed docs" row).
- **HYGIENE INPUTS:**
  - (a) due rows not bearing on the choice: none. Read: `check-due-gates-dispositioned.mjs --snapshot`, "0 gate(s) due on/before 2026-12-06".
  - (b) owed child rows: none. Read: the kickoff's skylark-site ledger line, 0 of 865.
  - (c) state reads marked CROSSED: none crossed a count threshold. Two non-zero reads to dispose of: board cards carrying David's word, 4 (all skylark-site portfolio riders; none names a sinusoidal-cycles row); key numbers, "no list yet", `docs/key-metrics.json` does not exist.

## State Appendix

- **Hygiene helper:** dispatched at P3 start (Sonnet, background). Draft at `tmp/hygiene-draft-sinusoidal-cycles-2026-12-06.md`. Engineering zero for this lane: 0 findings, 0 unreadable. Wait-justification: PASS over 113 rows, with no expired waits. Nothing production-shaped.
- **Receipt:** USER-VISIBLE: /embed/docs (the page a site owner reads to copy the embed code) now uses the redesign's faces, with every snippet, query key and cycle id in the reader's system monospace, and /colophon's and /methods' code is set the same way — b7fee60 [proof: check-pass-faces on production, before: CANNOT JUDGE on /embed/docs (no [data-dp] root) and FAIL on /colophon (2 code runs in Geist Mono), after at live 1585ca7: 0 failed runs of 84 on /embed/docs and 0 of 1,374 on the five prose paths at 1280x900 and 390x664; check-deployed-sha-drift in-sync] [coverage: PostHog $pageview, project 454749, app sinusoidal-cycles · last good read 2026-12-06 (labelled positive control 17:32:58Z) · founder+test excluded no] [exposure: no-arrival 0 of 0]

- **Section 0.** Primer: `docs/cold-starts/2026-12-05.md` read (no 12-06 primer). Listener: SSE alive (hello 16:57:18Z) and the loop is armed by tool call. Codex: GREEN per the kickoff's machine-level probe. CI: GREEN on db959451 (`check-ci-status --workflow ci.yml`). Deploy drift: `sinusoidal-history` in sync, live db959451 = head. Harness: running 2.1.337 · fleet UNIFORM (27 of 28 panes read) · installed 2.1.337 (SAME); the tool exits 3 because the tracked record still says 2.1.277.
- **Yesterday's recommendations:** I-073 executed (closed, on `main` at 381efe2). I-105 carries to its own date, 12-08.
- **Cycle rotation:** `check-cycle-rotation --lane sinusoidal-cycles` exit 2, UNDETERMINED: "no real-user-evidence artifact on record; the registry does not declare which lanes owe one". Not read as "nothing due".
- **Prior-retro finding that bears on the choice:** "Round 0 at P1, before any words" (still on discipline). I-103 changes faces, not claims, so no claims list is owed for it. If P3 changes any sentence on the page, the claims list comes first.
- **Revenue:** what would make a stranger pay is most plausibly a publisher or teacher who wants the chart on their own site, which is the `/embed/docs` reader. No payment path exists, and this session does not build one. The first step is to make the page that reader uses look like the product they are embedding.
- **Positive control, the method:** a fresh temporary Chrome profile (`tmp/pc-chrome-profile-20261206`, gitignored), launched with no automation, so `navigator.webdriver` is false. That process was then stopped by PID after its command line was checked. The control is labelled synthetic, so every real-reader read filters it out.

### Close

ACTION: COMPLETED · item I-103 · P3 52e2608d

- **Manager review of P3 (bus msgId 5ca4de24): COMPLETED.** One carry: the "Classic overlay" description on `/embed/docs` still begins "Phase 1 single-SVG view" (`src/app/embed/docs/page.tsx:54`). It is now I-106, dated 2026-12-10: the round-0 claims list first, then an owner's-words rewrite. The optional Copy button was not built; it stays the review's suggestion.
- **State since the P3 post:** CI `ci.yml` green on bbe93e5, the docs and ledger commit (`check-ci-status --sha bbe93e5b18337f88c2096fd73b791fd5b1d5c859 --wait`, RESULT: PASS). The receipt in the State Appendix stands unchanged: its exposure is still no-arrival 0 of 0, and no outcome read exists.
- **Ledger delta:** I-103 closed at P3 (bbe93e5), with its proof in the row's notes. I-106 minted, nextEvaluation 2026-12-10. I-103's readCommand now passes `--expect-root prose` (018fe17, 49b8e63).
- **Hygiene draft:** 0 lines, so 0 accepted, 0 amended and 0 rejected. READ-MUTATED: none, 0 reads guarded. check-wait-justification: PASS, 35 of 113 rows carry a wait, 0 warn. check-engineering-zero: PASS, 0 findings and 0 unreadable for this lane.
- **Due gates:** `check-due-gates-dispositioned`: verdict CLEAR, snapshot CURRENT (taken 2026-12-06), 0 gates due at Phase 0.
- **Pending reads:** 12-08 I-105 (GitHub traffic, then the Zenodo release recommendation). 12-09 I-071 (decide or close), I-086 and I-087. 12-10 I-106. The I-103 encounter is a non-synthetic `$pageview` on `/embed/docs` in PostHog 454749, with no date: it fills when one arrives.
- **Today panel:** written for 2026-12-06 (`update-daily-brief`, commit b611a9a in skylark-site).
