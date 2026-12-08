# Daily report — sinusoidal-cycles — 2026-12-08 (Tuesday, MT)

## BLUF

**Shipped: `/embed/docs` describes each snippet by what a reader will see (I-106, closed; live at 1b18e8f).** The overlay card lost the build jargon and a false sentence about the legend. Two other cards lost claims that went further than the code; the Substack claim couldn't be verified. Production: embed check 42/42 PASS, CI green, deploy in sync. No one has arrived since the deploy (0 page views).
- The first unlabelled page views since the 12-06 counter deploy have arrived: 3 on `/`, 0 anywhere else, none on `/embed/docs`. They can't be told apart from the founder or a bot.
- I-107's encounter read: no `/embed/docs` view yet. That is a fact about who arrives, not about the Copy buttons.
- I-105's read: Zenodo's v1.2.0 description still says "selection effect" (43 views, 0 downloads). A v1.2.1 release is David's call, so it goes to him as a card.

## What changed

**Shipped (P3): `/embed/docs` describes each snippet by what a reader sees (I-106, closed). Live at 1b18e8f; the change is d1eedd2, ca96e49 and 1b18e8f.**
- The Classic overlay card no longer says "Phase 1 single-SVG view", and it no longer claims the legend moves above the chart at phone width (no code does that). It now says: one shared chart from 1900 on, with a show/hide button for each of the ten cycles and nine series; Khaldun's period ends before 1900, so it gets a note instead of a curve; no verdicts, and when to pick it over the verdict panel. "For a column wider than 640px" stays, and "in a phone-width column the frame scrolls" stays because it was measured: content 1528px in the 1070px frame at a 358px column.
- Same array, same test. The verdict-panel card dropped "Ideal for inline Substack embeds": it couldn't be verified, and a third-party note says Substack strips iframes. The facets card names the verdict panel above the charts. `public/llms.txt`'s embed line drops the same Substack claim.
- Proof:
  - CI ci.yml green on 1b18e8f.
  - check-deployed-sha-drift: in-sync, live 1b18e8fa = head.
  - The readCommand snapshot after the deploy has no "Phase 1" or "SVG".
  - check-embed-snippets on production: 42/42 PASS.
  - Live llms.txt line 20 serves the new text.
- Review: round 0 by a helper; Codex claims pass, 2 read-only rounds (gpt-6.2-sol, medium, workdir verified). Round 1 found 4 overclaims plus a comment nit, all fixed in ca96e49. Round 2 found 1, and the facets sentence now claims less (1b18e8f).
- Encounter: PostHog 454749, `$pageview` since 2026-12-08 17:00Z (the deploy): 0 rows. Positive control: the same instrument recorded 3 unlabelled views earlier today (03:07–12:02Z). no-arrival 0 of 0.

<!-- findings:begin -->
- The manager review's HYPOTHESIS that "the frame scrolls" was unsupported was measured and is WRONG at phone width: production overlay content is 1528px in its 1070px frame at a 358px column (check-embed-snippets, 12-08). The clause stays, narrowed to "phone-width column".
- The I-105 record id: 21998618 is the Zenodo CONCEPT id and resolves to the latest version, record 22036252 (v1.2.0, 2026-08-21). Both name the same version, and no v1.2.1 exists.
- I-108's closeWhen asks for a dated lane note naming the client-error instrument. The skylark-site record does not meet it (`browser.mjs:330` `capture_exceptions: false`), so the P1 "close citing it" proposal is withdrawn. The close writes the note or amends the closeWhen.
<!-- findings:end -->

## Recommendation

### P1 selection packet

- **Outcome + item:** I-106. The "Classic overlay" description on `/embed/docs` says what the view shows and when to pick it, in place of "Phase 1 single-SVG view". The user problem in a site owner's words (HYPOTHESIS, no owner has written in): "Which of these four do I want, and what will my readers actually see?"
- **Evidence:**
  - OBSERVED · `src/app/embed/docs/page.tsx:55`: the description opens "Phase 1 single-SVG view with every cycle and data series." "Phase 1" and "single-SVG" are build history.
  - OBSERVED · PostHog 454749, app `sinusoidal-cycles`, every event since 2026-12-06 17:00Z, read today with `posthog-hogql-read.mjs --key-env POSTHOG_READ_API_KEY`: 4 rows. One is the labelled positive control (`/cycles/dalio`, 12-06 17:32:58Z, synthetic). The other three are unlabelled `$pageview`s on `/`: 12-08 03:07Z, 06:54Z and 12:02Z, all direct, Chrome / Windows / desktop / US. None reached a second page, and SPA navigation is captured (`src/lib/analytics-capture/browser.mjs:319`). Limits: N=3, no person id by design, so the founder and test traffic are NOT excluded and a JS-running bot can't be ruled out.
  - OBSERVED · same read: 0 `$pageleave` events across all 4 page loads, the labelled control included, though `browser.mjs:320` sets `capture_pageleave: true`. HYPOTHESIS: the page-leave event isn't reaching PostHog. This doesn't bear on the choice; it goes on the hygiene list.
  - OBSERVED · I-107 readCommand (stamped today, exit 0): 1 row, `/`, syn false, n 3. 0 rows on `/embed/docs`.
  - OBSERVED · round-0 claims list (helper, read-only, file:line; I re-checked the two claims below against source). The overlay draws all 10 cycles and all 9 series on one shared chart, 1900–2050, with no verdict panel (`src/components/EmbedView.tsx:160-169`). The description's second sentence is also wrong. `CycleOverlay.tsx` has no width breakpoint, and its legends wrap at every width (`:418`, `:484`), so "in a phone-width column the legend stacks above the chart" is NOT SUPPORTED. 640px is the checker's threshold, not a CSS one. And `scripts/check-embed-snippets.mjs:242` requires a visible `<p>` matching `/wider than 640px/` in the overlay's block, so the rewrite keeps that phrase or changes the checker in the same commit.
  - MISSING · any site owner's words; any embedding site (an `/embed` load is invisible to the counter by design).
  - Why not the home page: the three `/` arrivals didn't click through, and the home first screen does link to `/cycles` (`src/components/DesignPassMasthead.tsx:60`). At N=3, with the founder not excluded, that is not yet a user failure. It becomes a readable candidate at 10 unlabelled `/` landings with no second page.
- **Permission:** lane-owned copy on a lane-owned page. No card is open, no freeze applies, and the snippet markup is untouched. Outward sentence → round-0 claims list first, then a cross-family claims pass on the new words (portable rule 6).
- **Next action:** improve. Round 0 is done (above). First command:

```
node C:/dev/skylark/sinusoidal-cycles/scripts/check-rendered-text.mjs snap https://sinusoidalhistory.com/embed/docs C:/dev/skylark/sinusoidal-cycles/tmp/i106-embed-docs.txt
```

  That is the before-snapshot (the row's readCommand). Then the whole description at `page.tsx:55` is rewritten, both sentences, built only from the claims list: one chart with every cycle and series, no verdicts, and when to pick it over the other three. The supported "wider than 640px" advice stays. A Codex claims pass runs on the new words.
- **Acceptance condition:** the I-106 closeWhen. On production, the description says what the overlay view shows and when to pick it, written from the round-0 list. "Phase 1" and "SVG" are gone from the served page (the readCommand's snapshot has no hit). The unsupported legend sentence is gone. `check-embed-snippets` reads PASS (it pins "wider than 640px"). CI green, drift in sync.
- **Delivery and encounter checks:** delivery is the readCommand snapshot after the deploy reads live. Encounter is the same event as I-107: a `$pageview` on `/embed/docs` with `is_synthetic=false`, readable at N=1, 0 so far.
- **USER-FACING: yes.** Paths: `src/app/embed/docs/page.tsx` (one description string). If the sentence's contract is pinned anywhere, its test too.
- **HYGIENE INPUTS:**
  - (a) due rows not bearing on the choice, 2 of 2 due (`check-due-gates-dispositioned.mjs --snapshot`, "2 gate(s) due on/before 2026-12-08", 116 rows):
    - I-105, read today (exit 0). GitHub traffic/views 14 days: 3 views, 3 uniques; the 12-07 bucket has 1, not separable from the owner. Zenodo record 21998618: v1.2.0, description still contains "selection effect" ("…makes the role of calibration, theorist motivation, and selection effect visible by construction"); 43 views, 0 downloads (26 views on this version). Open state holds. Recommendation: file a card asking David to cut v1.2.1 so the citable record carries the corrected description.
    - I-107, read today (exit 0): no `/embed/docs` encounter. Stays monitoring, re-dated with its trigger unchanged.
  - (b) owed child rows: none. Read: the kickoff's skylark-site ledger line, 0 of 865.
  - (c) state reads marked CROSSED: none. Non-zero reads to dispose of:
    - board cards carrying David's word, 6: skylark-site portfolio riders, `answered-cards` says 0 new, none naming a lane row;
    - key numbers, "no list yet";
    - kickoff HEAD CI UNKNOWN (a run in progress at compose), re-read below.
  - Also for the close:
    - I-108 (due 12-14). skylark-site `src/data/command-center.ts:497-502` records `sentryNotApplicable` since 2026-09-16 ("no error-tracking SDK in the repo … the site is deliberately uninstrumented"). Both halves still hold for error tracking: no Sentry SDK and no project. But "uninstrumented" is no longer true of the site as a whole, because a page-view counter has been live since 12-06. Proposal: close I-108 citing that record, and ask the orchestrator to narrow that reason's wording in its own file to "no error tracking", since it isn't this lane's to edit.
    - The `$pageleave` zero above.

## State Appendix

- **Section 0.**
  - Primer: `docs/cold-starts/2026-12-07.md` (no 12-08 primer).
  - Listener: SSE alive. The session hook relaunched it, hello at 15:25:18Z. The loop is armed by tool call, and the waker ladder has 3 rungs (rank 1 fired once on purpose to wake the pane for this kickoff and was relaunched).
  - Codex: GREEN per the kickoff's machine-level probe (15:30:51Z).
  - CI: UNKNOWN on 9cc9e34 (`check-ci-status --repo-dir … --workflow ci.yml`: 1 run in progress). Not green, and not called green here.
  - Deploy drift: `sinusoidal-history` reads clean (the tool's PASS). Live is 68d56496, the parent of HEAD; HEAD 9cc9e34 is a docs-only close commit with no check-runs read yet, so the tool classes it not-drift-eligible. (`--service sinusoidal-cycles` matches no service; the Render name is `sinusoidal-history`.)
  - Harness: running 2.1.339 · fleet UNIFORM (29 of 29 panes) · installed 2.1.339 (SAME).
- **Cycle rotation:** exit 0, "no product-love cycle picks this lane today".
- **Yesterday's recommendations:**
  - I-107 encounter read: executed (above, no encounter).
  - I-105: executed (read above; the card is the close's).
  - I-108: carried to 12-14, with the close proposal above.
  - I-071, I-086, I-087 (12-09) and I-106 (12-10): carrying; I-106 pulled forward to today.
- **Prior-retro finding that bears on the choice:** "Round 0 at P1, before any words" (still on discipline). It did not recur: the claims list is dispatched at P1, before any wording.
- **Revenue:** the stranger most plausibly paying is a publisher or teacher who embeds the chart, the `/embed/docs` reader. No payment path exists, and this session builds none. Today's step makes picking the right embed cheaper for that reader.
- **Uncommitted at arrival:** `continuity/continuity-disposition-events.jsonl`, 10 lines. They are 12-07's `continuity-edit` audit events (I-107 mint, close, reopen and field sets; the I-108 mint), matching the ledger as committed. Committed with this report.
- **Hold:** `held/search-day-build` (030d293) stays; ask before deleting it.

### Close

- **ACTION:** COMPLETED · item I-106 · P3 8e41edef. The acceptance (the I-106 closeWhen) was met on production at 1b18e8f:
  - the readCommand snapshot has no "Phase 1" or "SVG";
  - check-embed-snippets reads 42/42 PASS;
  - CI is green and drift reads in-sync.
  - The manager review of P3 (bus msgId 68bb6f43) marked it COMPLETED.
- **Changed since the P3 post:**
  - I-108 closed on a dated lane note, `docs/error-tracking.md`: no error tracker, deliberately. The reason is David's "one cookie-free counter"; for real readers no instrument covers client errors, and CI plus the production walks catch deterministic breaks.
  - Card 40c22bfc (bus msgId efcd5dc1) asks David whether to cut Zenodo v1.2.1, recommending yes.
  - I-109 minted: the `$pageleave` zero, as a pending read with a trigger.
- **Ledger delta:**
  - closed I-106 (P3) and I-108;
  - I-105 re-dated 12-08 → 12-15, its readCommand re-pointed to the Zenodo concept id (the leg that decides the row);
  - I-107 re-dated 12-08 → 12-11, trigger unchanged;
  - I-109 minted, due 12-15.
- **Hygiene draft:** 2 lines, 2 accepted (I-107 as drafted; I-105 with its date kept at 12-15, the card filed and the record id settled to the concept id 21998618), 0 amended, 0 rejected.
  - READ-MUTATED, quoted: "READ-MUTATED I-107 src/app/embed/docs/page.tsx — NOT named in the readCommand". It was this lane's own I-106 edit (status 9ec94544).
  - check-wait-justification: PASS, 0 warn. check-engineering-zero --project sinusoidal-cycles: PASS, 0 findings, 0 unreadable.
- **Due gates:** `check-due-gates-dispositioned.mjs` reads "verdict: CLEAR — every gate due at Phase 0 was dispositioned", snapshot CURRENT (taken 2026-12-08).
- **Pending reads:**
  - 12-09: I-071, I-086, I-087.
  - 12-11: I-107, the encounter on `/embed/docs`.
  - 12-15: I-105 (or on David's answer), I-109 (a labelled load-and-leave), I-042.
- **Receipt:** unchanged from P3. USER-VISIBLE for I-106 at 1b18e8f, exposure no-arrival 0 of 0.
- **After the Hygiene pass (David answered card 40c22bfc "Yes, cut v1.2.1." at 17:33:33Z, 11 s after it posted):**
  - CITATION.cff → 1.2.1. Its abstract was narrowed on two Codex claims passes (gpt-6.2-sol, medium, read-only, workdir verified). Pass 1 refuted 2 abstract sentences ("at most one period" unscoped; "the curve's fit") and 3 notes lines. Pass 2 refuted the chart sentence again, so it now claims the default view only, and the CSV sentence now names where the retirement mark lives.
  - Commits 4baf609, e63e37f, fb9a20c; CI green on fb9a20c.
  - A DRAFT GitHub release v1.2.1 targets fb9a20c. It is not published and has no tag yet. Publish is David's click: card c8b186b6.
  - Published: David approved publishing directly in chat. The release went out at 2026-12-08T17:59:20Z (tag v1.2.1 on fb9a20c). Zenodo concept 21998618 then resolved to record 24983184, version v1.2.1, with no "selection effect" in its description. I-105 is closed.
  - Finding: the phrase "at most one period" appears site-wide unscoped (e.g. `src/app/(app)/about/page.tsx:56`, `public/llms.txt:3`). It holds where it sits beside the chart it describes. Only the permanent archive text was narrowed today.
