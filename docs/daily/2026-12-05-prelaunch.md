# Daily report — sinusoidal-cycles — 2026-12-05 (Saturday, MT)

## BLUF

**Shipped: the repo's citation abstract and the build journal stop carrying the withdrawn selection-effect claim (I-073, closed; on `main` at 347cf54, the change is 6740b3c).** GitHub's "Cite this repository" box reads `CITATION.cff` from `main`. Its abstract no longer says the site makes "theorist motivation, and selection effect visible by construction". It now says what the site shows: at most one period per cycle, cut at today, and, for the nine paired cycles, how much the fit depends on the reference peak year. The manager review widened the work to the build journal linked from /colophon, which now has a dated correction for its "Selection effect is the whole editorial point" line. Your April text is unchanged. A read-only Codex claims pass ran 2 rounds and found 2 sentences false as worded; both were narrowed, and round 2 held. CI is green, and GitHub serves the new text. Zenodo's archived v1.2.0 description keeps the old abstract until a release is cut (43 views, 0 downloads). Nobody is measured seeing the change.

**P1 picked I-073: the repo's citation abstract still claims something the site withdrew (pulled forward from 12-08).** `CITATION.cff` line 20-21 says the site "makes the role of calibration, theorist motivation, and selection effect visible by construction", and line 34 keeps "selection effect" as a keyword. The site removed the selection-effect explanation from every page on 10-31 (I-072), because the stored rationales say where each anchor came from, not why. GitHub's "Cite this repository" box reads this file from `main` today, so the overclaim is live there now; Zenodo reads it at the next tagged release. The abstract also predates I-061: it says each cycle is overlaid "as unit-amplitude sinusoids" on the 1600–2050 axis, where the site now draws at most one period, cut at today. The plan: rewrite the abstract from the site's own current sentences (`public/about.md:11`, `:21`, `public/llms.txt:3`), drop the keyword, and run a read-only Codex claims pass on the changed lines before committing. No release is cut and no version changes.

## What changed

- **Shipped (P3, on `main` at 347cf54): the citation abstract and the build journal stop carrying the withdrawn selection-effect claim (I-073, closed).**
  - **Manager review (65f69c65): REDIRECT, widened by one surface.** `docs/how-this-was-made.md:91` still said "Selection effect is the whole editorial point of the project" and pointed to an /about heading that no longer exists. The journal is linked from the live colophon (`colophon/page.tsx:146`, `public/colophon.md:33`) and `public/llms.txt:75`. I confirmed all three by grep before editing.
  - **Commits:** 6740b3c is the change. `CITATION.cff`: new abstract, "selection effect" keyword dropped. Journal: one dated bullet in the corrections header, David's April text unchanged. 347cf54 has the Codex r1 fixes. Pushed ae3949e..347cf54.
  - **Codex claims pass** (gpt-6.2-sol, `--sandbox read-only`, banner workdir `C:\dev\skylark\sinusoidal-cycles` checked both rounds; prompts and verdicts in `tmp/codex-i073/`):
    - r1 (high, 6740b3c): 20 HOLDS, 2 REFUTED-AS-WRITTEN, 1 UNVERIFIABLE-HERE.
      - "each curve's fit to data depends on the reference peak year": CONFIRMED refuted, because Turchin's fathers-and-sons cycle has no paired series. Narrowed to "for each of the nine paired cycles".
      - "the `url:` field below": CONFIRMED, it sits above. Fixed.
      - "Zenodo does not import the `url:` field": the lane observed it on the live v1.2.0 record (`zenodo.org/api/records/22036252`, read today). Its only related identifier is the GitHub tag URL, and the site address reaches it only through the description.
      - Among the HOLDS, Codex reproduced the calibration panel claim: moving Schlesinger's peak from 1970 to 1975 changed Pearson r from 0.123 to −0.476 (`CycleFacet.tsx:694-705`, `:764-804`).
    - r2 (medium, 347cf54, the two revised sentences only): both HOLD. The diff changes nothing else in meaning.
  - **Gates:** CI ci.yml green on 347cf549 (`check-ci-status --wait`, 1 success, 0 failures). The readCommand `git grep -n -i "selection effect" -- CITATION.cff` returns 0 lines (exit 1). The CFF file was checked as YAML only, because `cffconvert` is not installed: `version` 1.2.0 and `date-released` 2026-08-20 are unchanged, 7 keywords.
  - **Delivery:** `gh api repos/u00dxk2/sinusoidal-history/contents/<path>?ref=main`, read after the push, decodes both files. CITATION.cff has no "selection effect" and does have "nine paired cycles". The journal has the "Added 2026-12-05" bullet; its remaining "selection effect" matches are David's kept text and the bullet's quote of it. Render does not deploy this: neither file is served by the site, and GitHub reads them from `main`.
  - **Not delivered: Zenodo.** The v1.2.0 record's description still has the old abstract, with "selection effect" present. Its numbers, read today: 43 views all time, 26 on this version, 0 downloads. It changes only at the next tagged release. Whether to cut one is a later call (manager review), not today's.
  - **Encounter:** GitHub repo traffic `traffic/views`, read after the push: no 2026-12-05 bucket yet. The last 14 days had 2 views from 2 uniques, which this instrument cannot separate from the owner. No arrival recorded since the push.

USER-VISIBLE: GitHub's "Cite this repository" abstract for Sinusoidal History no longer claims the site makes a selection effect visible; it says what the site shows, and the build journal linked from /colophon carries a dated correction — 6740b3c [proof: CITATION.cff:20-21 "theorist motivation, and selection effect visible by construction" + keyword → gone (git grep 0 lines); gh api contents on main after push ae3949e..347cf54 decodes the new abstract and the journal bullet; CI ci.yml green on 347cf549] [coverage: GitHub traffic/views · last good read 2026-12-05 · founder+test excluded no] [exposure: no-arrival 0 of 0]

## Recommendation

### P1 selection packet

- **Outcome + item:** I-073, the citation abstract says only what the site shows. The user problem in the reader's words (HYPOTHESIS, from `docs/evangelism-bar.md:14`): "I can't tell whether any of it holds up or is just a good story." The bar's own line (`:24`): "any sentence that overclaims" breaks the moment. A citation abstract that names a cause the site no longer claims is that sentence, on the surface a researcher reads first.
- **Evidence:**
  - OBSERVED · `git grep -n -i "selection effect" -- CITATION.cff` (the row's readCommand), read today: 2 lines, `:21` (abstract) and `:34` (keyword). Unchanged since the 12-01 read.
  - OBSERVED · Grep of `public/` and `src/` for "selection effect", today: no served sentence uses it. The only hits outside `CITATION.cff` are code comments and the guard `src/components/convergenceShape.test.ts:17`, which bans the phrase from site prose. So the citation file is the one outward surface still carrying it.
  - OBSERVED · `CITATION.cff:13-16`: "overlays ten named long-wave cycles … on a shared 1600–2050 time axis as unit-amplitude sinusoids". The site since I-061 (10-21) says "each drawn as at most one period around its reference peak, cut at today" (`public/llms.txt:3`, `public/about.md:11`). Not a false claim as written, but it leaves out the drawing rule. It is in the same paragraph, so it goes through the same claims pass.
  - OBSERVED · `docs/housekeeping/2026-11-04-claims-pass.md:14`, finding 4: "theorist motivation" in the same sentence was held to this row.
  - OBSERVED · GitHub traffic, `gh api repos/u00dxk2/sinusoidal-history/traffic/views`, read today: 2 views, 2 uniques, 2026-11-21 to 2026-12-04 (one on 11-25, one on 12-04). Not split by person, so they may be the owner's own visits. That is the whole population that could see the Cite box in that window.
  - MISSING · Zenodo record views and downloads (not read), and any reader's reaction to the abstract.
- **Permission:** lane-owned. The row's 12-01 close note (P5 ack ef868088) names this lane to apply the drafted text and run the Codex claims pass before committing. The 11-06 note "CITATION is not edited before a release" is older, and the 12-01 plan supersedes it: GitHub serves `main`, so waiting for a release leaves the claim live. No board card is open on it.
- **Next action (improve):** rewrite `CITATION.cff` lines 12-25 (the abstract) and drop line 34. The draft states what the site shows: one period per cycle cut at today, nine of ten paired with a data series, and that the reference-peak choice drives the fit ("the peak-year choice is the most consequential parameter on the site", `public/about.md:21`). Then a Codex claims pass (foreground `codex exec`, `--sandbox read-only`, `-m gpt-6.2-sol`, banner workdir checked) on every sentence of the new abstract, against `public/about.md`, `public/llms.txt` and `src/data/cycles.json`. First command, the row's read, already taken today:

  ```
  git -C C:/dev/skylark/sinusoidal-cycles grep -n -i "selection effect" -- CITATION.cff
  ```

- **Acceptance:**
  1. The row's readCommand returns 0 lines (git grep exit 1).
  2. "theorist motivation" is gone or backed by a sentence the site serves.
  3. The Codex claims pass returns no REFUTED-AS-WRITTEN on any abstract sentence, and each finding is dispositioned against source.
  4. The file still parses as CFF 1.2.0 (`cffconvert --validate` if it is installed; otherwise a YAML parse, and the limit is stated). `version` and `date-released` are unchanged: this is not a release.
  5. After the push, GitHub's citation box serves the new abstract: `gh api repos/u00dxk2/sinusoidal-history/contents/CITATION.cff` on `main` decodes to the new text. CI green.
- **Delivery and encounter:** delivery is the GitHub read in acceptance 5, the same session. Encounter: a repo view after the push in `traffic/views` (readable at N=1, but not separable from the owner's own visits). The Zenodo record changes only at the next tagged release; none is planned, and the report will say so.
- **Revenue:** the most plausible paid thing is still a printed poster. This change does not move it. It protects the one asset a paying stranger would rely on, that the site does not claim more than it shows. No price or checkout step this session.
- **USER-FACING: yes.** `CITATION.cff` (served by GitHub's Cite box from `main`; Zenodo at the next release), `continuity/items.json` (I-073's close).
- **Hold:** /cycles/perez and /cycles/modelski are at 0px spare at 320x568. Nothing here touches a page or CSS.
- **Listener:** 🟢 SSE alive (hello 2026-12-05T15:36:50Z) + idle wake armed by `ScheduleWakeup` (Stop hook owns the cadence).
- **HYGIENE INPUTS:**
  - (a) none: `dated gates due today` reads 0 due on or before 2026-12-05 (`check-due-gates-dispositioned --snapshot`, 112 swept).
  - (b) none: 0 of 865 owed rows name this lane (skylark-site ledger).
  - (c) none crossed: HEAD CI GREEN, report PENDING (this file), queued rows 0, stale-actionable 0 of 12, missingLinkedCommits nothing swept, cards 0 lane cards (2 portfolio riders, read, neither names this lane).
  - Carried from the primer, for the orchestrator: `held/search-day-build` (tip 030d293) is kept, and deleting it waits for a go. Recovery if it is deleted: `git branch held/search-day-build 030d293`. e3d1a46 still has had no fourth Codex round; no row asks for one.

## State Appendix

- **Section 0:** primer read (`docs/cold-starts/2026-12-04.md`, no 12-05 file). Codex: GREEN (kickoff probe line, 2026-12-05T15:35:53Z). CI: `check-ci-status --workflow ci.yml` GREEN on ae3949e9. Drift: `check-deployed-sha-drift --service sinusoidal-history` in-sync, live ae3949e9 = head. Harness: running 2.1.337 · fleet UNIFORM (28 of 28) · installed 2.1.337 (SAME).
- **Yesterday's recommendations:** I-104 executed (closed, live e3d1a46, per the 12-04 BLUF). The held branch carries as above.
- **Product-love rotation:** `check-cycle-rotation --lane sinusoidal-cycles`: no cycle picks this lane today (exit 0).
- **Prior-retro recurrence:** none bears on this choice. The CARRIED finding (Codex r3 spent on a test-only flag) is the reason this claims pass is scoped to the abstract's sentences only.

### Close

ACTION: COMPLETED · item I-073 · P3 efd01151

- **Manager review 348535e2: COMPLETED,** plus one defect I had not named. The abstract's last sentence spoke to the tooling ("Zenodo does not import the `url:` field above…"), and it is what a reader sees in GitHub's Cite panel. Fixed at the close in 381efe2: the abstract now ends "Live at https://sinusoidalhistory.com.", and the Zenodo reason is a YAML comment. That only removes words, so it adds no new claim and no claims round was run. A YAML parse confirmed `version` 1.2.0 and `date-released` 2026-08-20 are unchanged, and that "Zenodo" and "url:" no longer appear in the abstract. Pushed 334cfb8..381efe2.
- **Ledger delta:**
  - I-073 closed at P3 (334cfb8), with the receipt in its notes.
  - I-105 minted: the Zenodo release question, deferred with a date. It is due 2026-12-08. Its readCommand re-reads GitHub `traffic/views` for an encounter and the Zenodo record for "selection effect". Its trigger for recommending v1.2.1 (the tooling sentence fixed first, per the review) is now met. A release publishes under David's name, so a recommendation goes to him as a card.
- **Hygiene draft:** 0 lines (no inputs). `check-wait-justification` PASS (35 of 112 rows carry a wait; 0 warn). `check-engineering-zero --project sinusoidal-cycles` PASS (0 findings, 0 unreadable; no Sentry project registered for this lane). READ-MUTATED: none.
- **Due gates:** `check-due-gates-dispositioned` (no flag): "snapshot CURRENT (taken 2026-12-05)", verdict CLEAR, 0 due.
- **Pending reads:** 12-08 I-105, an encounter read of GitHub traffic/views plus the Zenodo release decision. Still open: nobody is measured seeing the change.
- **Receipt:** P3's line still holds. 381efe2 removes the tooling sentence from the same abstract, and no bracket changed.
