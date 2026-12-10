# I-071 walker read, the left edge — pre-registered 2026-12-10 (before the deploy)

**Why a new read:** the 12-09 walker (`2026-12-09-i071-preregistration.md`) failed the label half:
"can't tell what the first year is … 1800 is simply the leftmost label". The start label was
centred 13px right of its year and drawn like every round tick. Since this change, a zoomed
window's start is an edge tick: left-aligned on its year at the chart's left edge, with a 1px
rule, in full ink (`src/lib/overviewAxis.ts`, `src/components/CycleOverview.tsx`).

**What it tests:** after zooming, can a reader tell from the axis alone that the window BEGINS at
the labelled year, and not only that 1800 is the first number shown? (P5 ack d1358724: the pass
names what the walker says about the LEFT EDGE.)

**Walker:** one fresh helper with no part in the build, and never the 12-09 helper. It is not told
the window, the change, the ledger row or the 12-09 result.

**Surface:** production `https://sinusoidalhistory.com/?range=1800-1950&synthetic=1`, opened in a
Playwright browser from `scripts/lib/no-analytics-playwright.mjs`, at 320x568 and 390x664, after
the deploy row for this change reads live. One screenshot of the at-a-glance figure
(`figure[aria-labelledby="cycle-overview-title"]`) at each size. Text outside that figure is
cropped out.

**Question, verbatim:** "This is a zoomed timeline. Look only at the year labels along its bottom
edge. At what year does the timeline begin at its left edge, and how can you tell?"

**Pass:** at BOTH sizes, the walker names 1800 as the year the timeline begins at its left edge,
AND its "how" names something that sets that label apart from the other year labels: the line or
rule beside it, its darker or different styling, or that it is aligned flush with the edge rather
than centred like the others. **Fail:** any other year; "can't tell"; or a "how" that rests only on
order or position as the other labels would also satisfy it ("it is the leftmost label", "it is the
first number", "it sits at the left edge"). (Amended before the deploy on Codex r3 #4: as first
written, "it sits at the left edge" would have passed the 12-09 build's centred label too.)

**Recorded, not judged:** the same question and the same two sizes on
`?range=1815-1965&synthetic=1`, a start year that is not a round tick (reachable since drag ends
snap to 5 years). 150 years wide on purpose: a shorter URL window is widened about its centre
(Codex r3 #5: `1815-1950` is served as 1808–1958).

**If it fails, before any revert:** read the live page itself: the edge label's computed left
against the figure's left, and its class (`data-axis-edge`). That tells whether the product
failed or the question did (manager review 7d507913).

**Also read, on the same deploy:**
- `node scripts/check-brush-widened.mjs https://sinusoidalhistory.com 390x664 --preset-return` → PASS.
- `node scripts/check-entry-folds.mjs https://sinusoidalhistory.com --width 320 --height 568` →
  13 of 13.
