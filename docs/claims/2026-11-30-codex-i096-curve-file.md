# Codex rounds on I-096, the per-cycle curve file (2026-11-30)

Two rounds, both `codex exec --sandbox read-only`, `-c model_reasoning_effort=high`, foreground pipe,
prompt built as a file and read back. Banner read from the progress file before any finding:
`workdir: C:\dev\skylark\sinusoidal-cycles`, `model: gpt-6.2-sol`, `sandbox: read-only`,
`reasoning effort: high`, on both rounds.

Round 0 (before r1): a Sonnet helper listed what the file draws and says, one line per fact, from
source (`curveFile.ts`, `curveGeometry.ts`, `cycleMath.ts`, `seriesOverlay.ts`, `seriesCredit.ts`,
`series.json`). It found no verdict, test or present-position words. It flagged three things for the
claims pass: the credit names the paired series where a judged cut is drawn (Kondratiev, Turchin);
Khaldun's line is log-transformed; Perez's line is a composite the site derived. Only its key says
so. Round 0 ran after the file's words were drafted. They reused the page's own words, so the list
checked them rather than seeding them.

## r1 on ae42eee: request changes

| Finding | Tag | Disposition |
|---|---|---|
| Medium. The page and the file have separate cache entries, so around 1 January Perez's and Turchin's curves can end one year apart until both regenerate. | STATIC | CONFIRMED. Not fixed: declared as a limit in the route comment (35bc3a2). The gap is one year of curve on two cycles, for about a day. |
| Low. The PNG path decoded an error page as an image. | STATIC | CONFIRMED (inherited from the spectral button). Fixed in 35bc3a2: `svgToPngBlob` throws on a non-OK answer. |
| Low. The runner could diff a stale build snapshot if a fresh one failed. | STATIC | CONFIRMED. Fixed in 35bc3a2: the old file is deleted first, and a fresh snapshot with exit 0 is required. |
| The route comment said "re-rendered once a day". | STATIC | CONFIRMED. Fixed in 35bc3a2: it now states the real rule (the first request after 86400 s triggers a regeneration, and that request gets the old file). |
| Claims: "years missing from the record" is refuted off the page. Turchin's file has five points before its 1913 cut. | STATIC | CONFIRMED. The file now reads "years before the record drawn here begins" (35bc3a2). The PAGE keeps its key (manager ruling on I-038). |
| Claims: off the page, the curve over the record can read as a fit. Modelski's 1945 peak sits on the record's maximum. | STATIC | CONFIRMED as a misreading risk. The curve key now reads "<P>-year sinusoid drawn by this site, not fitted to the record" (35bc3a2). |
| Claims: the reference-peak subtitle and key HOLD as the drawing's settings. They are refuted only if quoted as the theorist's own date. | STATIC | DELIBERATE. The words are the page's own caption. Some peak years are the theorists' dates and others are the site's choices, and the file claims neither. |
| Claims: the title, the record key, the axis, the credit and licence, the address and the link labels all HOLD. | STATIC | No change. |
| What the test misses: HTTP status, MIME type, prerendering, the saved names, the PNG size and the frames. | STATIC | Covered by `docs/claims/run-curve-file.mjs` (build and live). The test's 2050 year-ban edge is noted, not fixed. |

## r2 on 35bc3a2: pass on static review

| Finding | Tag | Disposition |
|---|---|---|
| "not fitted to the record" HOLDS on all nine files. Each curve uses the stored period and peak, and the record feeds a separate strip. | STATIC | No change. |
| "years before the record drawn here begins" HOLDS on all nine. The hatch ends at each file's first plotted year: Khaldun 1800, Kondratiev 1948, Huntington 1879, Schlesinger 1952, Perez 1865, Turchin 1913, Dalio and Modelski 1870, Strauss–Howe 1789. | STATIC | No change. |
| The r1 fixes hold. The runner has no regression. The route comment is correct. There is no present-position mark. | STATIC | No change. |
| Low (it predates this change). The PNG failure line promised "the SVG link still works", but both links use the same URL. | STATIC | CONFIRMED. Fixed in 35f612b: the line reads "PNG export failed." A sibling sweep for "the SVG link still works" over the repo (node_modules, .next and tmp excluded) found 0 other copies. |

35f612b changes one failure-only string after r2. It removes a claim and adds none, so no third round was run.
