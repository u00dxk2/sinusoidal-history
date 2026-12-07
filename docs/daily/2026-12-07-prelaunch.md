# Daily report — sinusoidal-cycles — 2026-12-07 (Monday, MT)

## BLUF

**Shipped: each iframe snippet on `/embed/docs` has a Copy button (I-107, closed; live at cd5cc39, the change is 5e7d5aa).**
- A site owner on a phone taps Copy and gets the exact snippet, and the page says "Copied.".
- If the browser blocks the clipboard, the snippet is selected and the page says so.
- On production, the check passed every leg: each snippet copied byte-identical by keyboard and by tap, 0px overflow at 320 and 390, faces and snippet checks green. CI is green and the deploy is live.
- Two read-only Codex rounds found 13 issues: 12 fixed, 1 deliberate.
- Nobody has visited any page since the 12-06 deploy (PostHog: 0 page views).

**P1 picked I-107: a Copy button on each of the four iframe snippets on `/embed/docs`.** A site owner on a phone who wants the chart on their own page today has to long-press across a sideways-scrolling code block to select it. Round 0 ran at P1, before any words: a helper listed 11 claims the button's labels could make. The main ones: the copied bytes are the shown bytes, "Copied" appears only after the write resolves, a failure is visible, and each button's name says which snippet it copies. Nothing is built or pushed yet; P3 waits on the manager review. Section 0 passes: CI green and the live deploy level with head at a7d242c. No dated gate is due today, and nothing waits on David.

## What changed

- **Shipped (P3, live at cd5cc39; the change is 5e7d5aa with review fixes 687b7f5 and cd5cc39): a Copy button under each of the four snippets on `/embed/docs` (I-107, closed).**
  - **What a site owner sees:** a Copy button under each iframe snippet.
    - A tap copies the snippet and shows "Copied.".
    - If the browser blocks the clipboard, the snippet is selected and the line says so.
    - Each button's accessible name says which snippet it copies.
  - **Manager review (6fdc2566): APPROVE.**
    - Its suggestion to select the snippet when the write fails was built.
    - Its 390px width concern was measured: 0px overflow at 320 and 390.
  - **Live read** (`node docs/claims/run-i107.mjs --origin https://sinusoidalhistory.com`) at cd5cc39: RESULT PASS, 8 legs.
    - Faces: 0 failed. `check-embed-snippets`: PASS. Drift: in-sync.
    - Each of the 4 snippets, by Tab+Enter and by tap, makes a new `writeText` call. The string is byte-identical to its `<pre>` (178, 187, 213, 189 chars).
    - The OS clipboard reads back the exact CRLF form (Windows).
    - A forced failure selects the snippet. A stale "selected" is withdrawn.
    - Red-arm: the same runner on production before the deploy exited 1.
  - **Codex (gpt-6.2-sol, xhigh, `--sandbox read-only`, banner workdir `C:\dev\skylark\sinusoidal-cycles` checked each round; prompts and outputs in `tmp/codex-i107/`):**
    - r1 on 5e7d5aa: 4 product and 5 runner findings. Fixed in 687b7f5, except the label face, which is deliberate: it inherits the page face like the h3s, is never monospace, and the faces check passes.
    - r2 on 687b7f5: 6 FIXED, plus 4 more. Those 4 were fixed in cd5cc39: a selection change before subscribe; Tab and tap on every button; drift must read in-sync; the stale leg asserts the selection moved.
    - The runner class (a leg passing on an absence) appeared twice, so the legs now assert positive state, and no third round ran.
  - **CI:** `ci.yml` green on cd5cc39e (`check-ci-status --sha … --wait`, 19 s).
  - **Encounter:** no-arrival, 0 of 0.
    - PostHog 454749, app `sinusoidal-cycles`, `$pageview` since 2026-12-06 20:30Z: 0 rows on any page.
    - Positive control: the labelled view at 2026-12-06 17:32:58Z.
    - The checks' own browser loads never send (navigator.webdriver, and `/ingest` is blocked).
- Minted I-107 (closed the same day).
- Round-0 claims list: `docs/claims/i107-round0-claims.md`.
- Hygiene helper: draft `tmp/hygiene-draft-sinusoidal-cycles-2026-12-07.md`.
  - 0 lines. Wait-justification PASS over 115 rows. Engineering-zero PASS.
  - The Sentry half of engineering-zero rests on no Sentry project being registered for this lane.

- Minted I-107 (open, P2) in `continuity/items.json` for the Copy button. Its closeWhen is the production clipboard read below.
- Round-0 claims list banked at `docs/claims/i107-round0-claims.md` (Sonnet helper, 11 STATIC claims, 9 open questions).

## Recommendation

### P1 selection packet

- **Outcome + item:** I-107, a Copy button per `/embed/docs` snippet. The user problem in a site owner's words (HYPOTHESIS, no owner has written in): "I just want to paste this into my page from my phone, and I can't select the whole block."
- **Evidence:**
  - OBSERVED · `src/app/embed/docs/page.tsx:141`: each snippet is a `<pre class="overflow-x-auto whitespace-pre">` with no copy control.
  - OBSERVED · `src/components/ReusePacket.tsx:107-148`: a `CopyAttribution` pattern exists, but it fails silently and sets its label in `font-mono` (furniture under the pass, DESIGN.md:56-63).
  - OBSERVED · PostHog 454749, app `sinusoidal-cycles`, last 2 days (read today with `posthog-hogql-read.mjs --key-env POSTHOG_READ_API_KEY`): 9 rows, 0 on `/embed/docs`. The last unlabelled event is 2026-12-06T16:40:27Z, before the deploy. The positive control is the labelled view at 17:32:58Z. Nobody has arrived since.
  - OBSERVED · suggested by the 12-06 P1 manager review (17bba2cd) and carried in retro ed435566 Q10.
  - MISSING · any site owner's words; any embedding site (an `/embed` load is invisible to the counter by design).
- **Permission:** lane-owned UI on a lane-owned page. No card is open, no freeze applies, and `/embed` is untouched.
- **Next action:** improve. First command:

```
git -C C:/dev/skylark/sinusoidal-cycles grep -n clipboard -- src/app/embed/docs src/components
```

  Then a client component beside each `<pre>`, built from the round-0 list. The words go to a Codex claims pass as a fact list, and the diff gets a Codex review.
- **Acceptance condition:** the I-107 closeWhen. On production at 390x664:
  - each snippet has a keyboard-reachable Copy control whose accessible name says which snippet it copies;
  - a tap in a headed run puts that snippet's exact code string on the clipboard (read back);
  - a failed write shows text;
  - `check-pass-faces --paths /embed/docs --expect-root prose` reads 0 failed;
  - `check-embed-snippets` reads PASS if the markup moved;
  - drift reads in-sync.
- **Delivery and encounter checks:** delivery is the headed clipboard read after the deploy reads live. Encounter is a `$pageview` on `/embed/docs` with `is_synthetic=false`, readable at N=1, with 0 so far. No copy event is added.
- **USER-FACING: yes.** Paths: `src/app/embed/docs/page.tsx`; a copy component under `src/components/`; its test; `docs/SCREENS.md` (Embed docs row).
- **HYGIENE INPUTS:**
  - (a) due rows not bearing on the choice: none. Read: `check-due-gates-dispositioned.mjs --snapshot`, "0 gate(s) due on/before 2026-12-07" (114 rows).
  - (b) owed child rows: none. Read: the kickoff's skylark-site ledger line, 0 of 865.
  - (c) state reads marked CROSSED: none. Non-zero reads to dispose of:
    - board cards carrying David's word, 6: skylark-site portfolio riders, 0 new, none naming a lane row;
    - key numbers, "no list yet";
    - kickoff HEAD CI UNKNOWN (timeout), re-read GREEN.

## State Appendix

- **Section 0.**
  - Primer: `docs/cold-starts/2026-12-06.md` (no 12-07 primer).
  - Listener: SSE alive. The session hook relaunched it, hello at 15:19:22Z. The loop is armed by tool call, and the waker ladder has 3 rungs.
  - Codex: GREEN per the kickoff's machine-level probe.
  - CI: GREEN on a7d242c (`check-ci-status --repo`, 1 success, 0 failures).
  - Deploy drift: `sinusoidal-history` in sync, live a7d242c2 = head.
  - Harness: running 2.1.337 · fleet UNIFORM (27 of 28 panes) · installed 2.1.337 (SAME). The tool exits 3 on the stale 2.1.277 record.
- **Cycle rotation:** exit 0, "no product-love cycle picks this lane today".
- **Yesterday's recommendations:**
  - I-103: executed (closed, live 1585ca7).
  - The dated rows carry to their dates: I-105 12-08; I-071, I-086, I-087 12-09; I-106 12-10.
- **Prior-retro finding that bears on the choice:** "Round 0 at P1, before any words" (still on discipline). It did not recur: the button adds labels, and round 0 ran at P1.
- **Revenue:** the stranger most plausibly paying is a publisher or teacher who puts the chart on their own site, which is the `/embed/docs` reader. No payment path exists, and this session builds none. Today's step lowers the cost of their first embed.
- **Hold:** `held/search-day-build` (030d293) stays; ask before deleting it.

### Close

- **ACTION:** COMPLETED · item I-107 · P3 c6ff8b47.
  - The acceptance (I-107 closeWhen) is met on production at cd5cc39: `run-i107.mjs --origin https://sinusoidalhistory.com` reads PASS, 8 legs.
  - Manager review bfc3a2cf: COMPLETED, no defects.
- **Changed since the P3 post:** I-107 moved from closed to **monitoring** on the review.
  - The encounter read is owed. Its trigger is the first non-synthetic `$pageview` on `/embed/docs` in PostHog 454749, read at P1 on 2026-12-08 with the row's readCommand and positive control.
  - A still-zero read there means no site owner has reached the embed page. It is a fact about the audience, not the button.
- **Ledger delta:** I-107 minted, then set to monitoring with nextEvaluation 2026-12-08, readCommand and onTrigger. No other row changed.
- **Hygiene draft:** 0 lines (0 accepted · 0 amended · 0 rejected). READ-MUTATED: none.
  - check-wait-justification: "RESULT: PASS — 35 of 115 row(s) carry `waitJustification`; 0 warn / 0 info".
  - check-engineering-zero: "RESULT: PASS — lane sinusoidal-cycles: 0 findings, 0 unreadable". The Sentry half rests on no Sentry project being registered.
- **Due gates:** `check-due-gates-dispositioned.mjs` reads "verdict: CLEAR — every gate due at Phase 0 was dispositioned", snapshot CURRENT (taken 2026-12-07, 0 rows).
- **Pending reads:** 12-08 I-105 and the I-107 encounter; 12-09 I-071, I-086, I-087; 12-10 I-106.
- **Receipt:** unchanged from P3 c6ff8b47 (exposure still no-arrival 0 of 0).
