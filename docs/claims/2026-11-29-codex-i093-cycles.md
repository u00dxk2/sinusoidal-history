# Codex review — I-093 /cycles (2026-11-29)

Recipe: `~/.claude/skills/_shared/codex-review.md` § 4, a foreground `codex exec` pipe, `--sandbox read-only`, `-c model_reasoning_effort=high`, `-C C:\dev\skylark\sinusoidal-cycles`. Prompt files: `tmp/sinusoidal-cycles-codex-r<N>.md` (gitignored), read back before launch.

## r1 on d22b68a (base 1319c7e)

Banner (progress file): `workdir: C:\dev\skylark\sinusoidal-cycles` · `model: gpt-6.2-sol` · `sandbox: read-only` · `reasoning effort: high` · session `01a22891-275c-7773-b370-ac7fa8fb17d3`. Tokens 122,365. Exit 0.

Verdict, verbatim: "Changes requested. The Plex migration preserves the copy and accessible names, and the breakpoint utilities apply as intended. The saved 360×560 frame misses the binding verdict requirement, the supplied geometry establishes a shorter-screen regression at 390px, and the tighter gap intrudes on the header link's tap area."

Each finding was measured on production by injection before any change (`docs/claims/probe-cycles-fold.mjs` run 4: verdict bottom, link-edge hit test, 390x490). "served" is production today, in the old faces.

| # | Finding (Codex's tag) | Measured | Disposition |
|---|---|---|---|
| 1 | MEDIUM · SUPPLIED: at 360x560 the first verdict line is below the fold, against the review's "great version" sentence | first `[data-entry-verdict]` bottom at 360x560: served 587 (CUT 27px), d22b68a 586 (CUT 26px), revised 590 (CUT 30px); every candidate measured, including all four trims together, still cuts it (best CUT 26px with the name fix) | **REFUTED as a regression; carried as a new goal.** It is today's state as well, and the fold contract (`check-entry-folds`) has been the description since 2026-09-25. The review's acceptance items (frame read, the 360-639 band, heavy-run) are met; its "great version" sentence names the verdict line and is not met at 360x560 or 320x568. At 390x664 the verdict is on screen (136px spare, revised). Carried on I-093's note. |
| 2 | MEDIUM · SUPPLIED: 390 lost 21px, so a shorter 390-wide screen would cut the description | 390x490: served 7px spare, d22b68a CUT 14px, revised 10px spare | **CONFIRMED, fixed in 3accaa5.** The 21px is Plex Serif's sixth description line at 390; d22b68a had narrowed the spacing to below 390 with the name fix. The spacing now applies below sm, as the P1 packet had it. |
| 3 | LOW · inferred: below 390 the header link's 13px tap padding reaches into the first entry's stretched link | elementFromPoint 1, 3 and 5px above the header link's padded bottom: served header/header/header; d22b68a **/cycles/schlesinger-jr**/**/cycles/schlesinger-jr**/header; revised header/header/header | **CONFIRMED (hit-test), fixed in 3accaa5**: the header's bottom margin is 12px, not 8px. Sibling sweep: `after:inset-0` in `src/` has 1 hit, this one, so no other padded link sits above a stretched-link block. |

Coverage gaps Codex listed (kept, not fixed): the fold gate stops at the description; the band probe saw only four widths as frames; `frames=0` means four PNGs were written, not judged; the text diff is server HTML in order; the face check excludes closed states, shared chrome and generated text. The flag-off build gets the same tighter margins below sm and is unmeasured.

## r2 on 3accaa5 (base d22b68a)

Banner (progress file): `workdir: C:\dev\skylark\sinusoidal-cycles` · `model: gpt-6.2-sol` · `sandbox: read-only` · `reasoning effort: high` · session `01a228a0-a2ad-7f52-a6fd-0d59a9d190ce`. Tokens 73,517. Exit 0.

Verdict, verbatim: "changes requested. `3accaa5` delivers both fixes at the supplied sample points and preserves the `sm:` layout. The new short-screen cutoff and the font-size-dependent tap overlap still violate the requested protection across the phone band." It found no word or accessible-name change.

| # | Finding (Codex's tag) | Disposition |
|---|---|---|
| 1 | LOW · SUPPLIED: at 360x588 the first verdict fits on production (bottom 587) and crosses the fold with the revised spacing (590) | **DELIBERATE.** The 4px of header margin is the price of the tap fix (r1 finding 3). The difference is a 2-3px band of screen heights at 360 wide, on the verdict line, which no fold contract covers; the description, the fold target, keeps 38px spare at 360x560. |
| 2 | LOW · STATIC: with a 12px browser default font size the rem-based gap falls to 9px while the link's 13px padding is fixed, so a tap 2px above the padded edge can reach the first cycle's link | **DELIBERATE, declared limit.** This is the second appearance of the r1 finding 3 class, and the lane's stop-patching rule says change the shape or claim less, not grow the fix. The claim is now: at the browser's default font size, taps on the header link's padded edge reach the header link (measured, 3 points). Below a 16px default it is not claimed. A reader who changes the default usually raises it, which widens the gap. |
| 3 | LOW · STATIC: `probe-cycles-fold.mjs` printed a missing verdict as `null` with the whole viewport spare | **CONFIRMED, fixed** in the commit after 3accaa5: a missing verdict counts as a problem and the leg reads UNREAD. |

No r3: every r2 finding is LOW, and the one owed change is to a probe, not the page (retro 11-28 Q10: give an instrument one round, not three).
