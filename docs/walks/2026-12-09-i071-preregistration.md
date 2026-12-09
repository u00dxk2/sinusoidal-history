# I-071 walker read — pre-registered 2026-12-09 (before the deploy)

**What it tests:** after zooming, can a reader read the window's start year from the axis alone?
I-071's closeWhen: "one pre-registered walker reads the window from the axis".

**Walker:** one fresh helper with no part in the build. It is not told the window, the change or the
ledger row.

**Surface:** production `https://sinusoidalhistory.com/?range=1800-1950&synthetic=1`, opened in a
Playwright browser from `scripts/lib/no-analytics-playwright.mjs`, at 320x568 and at 390x664. The
helper takes one screenshot of the at-a-glance figure (the rows and the year labels under them,
`figure[aria-labelledby="cycle-overview-title"]`) at each size. Text outside that figure is cropped
out, so the readout and status line can't answer for it.

**Question, verbatim:** "This is a zoomed timeline. Reading only the year labels along its bottom
edge, what is the first year it shows, and what is the last year label you can see?"

**Pass:** the answer to the first part is 1800 at both sizes. **Fail:** any other year, or "can't
tell", at either size. The last-label answer is recorded, not judged (the end year is not labelled
by design).

**Also read, on the same deploy:**
- `node scripts/check-brush-widened.mjs https://sinusoidalhistory.com 390x664 --preset-return` → PASS.
- `node scripts/check-entry-folds.mjs https://sinusoidalhistory.com --width 320 --height 568` →
  13 of 13.
