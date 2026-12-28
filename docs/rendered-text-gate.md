<!-- Moved whole from AGENTS.md on 2026-11-04 (MT, housekeeping night, docs/housekeeping/2026-11-04-inventory.md). AGENTS.md keeps a one-line pointer here. Read this before a refactor or a dependency bump. -->

# Prove the words did not move: the rendered-text gate

Before a refactor or a dependency bump, snapshot what a reader sees; after it, diff:

```bash
node scripts/check-rendered-text.mjs snap .next/server/app before.txt   # or a URL
node scripts/check-rendered-text.mjs diff before.txt .next/server/app   # exit 0 same, 3 changed
```

A source is a URL, an `.html` file, a directory of them (`.next/server/app` after a build), or a
saved snapshot. It compares VISIBLE text only: whitespace runs collapse, as HTML's do, so a
one-space change is invisible — and CSS is not compared at all, because a framework bump rewrites
the emitted CSS bytes without changing a style (per-build `@font-face` `url()` tokens, KP-004).
Layout belongs to frames, not to this. `--selftest` carries the red arms and CI runs it through
`src/lib/check-rendered-text.test.ts`.

**It is BLIND to anything the browser renders, and on the home page that is the whole
chart** (measured 2026-09-21). The snapshot reads server-rendered HTML; `Viz` and
everything under it — the ten facets, the editor's note, the brush, the verdict
panel ("State of the cycles" until I-061) — arrive client-side, so `/` snaps to 25 lines and a re-order of those
blocks reads GREEN with nothing compared. The positive control that proves it: a word
changed inside `ConvergenceNote`, and later reverted, did not register either. **For a
change inside `Viz`, the proof is the rendered `main` innerText line multiset** — load
both sides in Playwright, split `innerText`, sort, compare (123 lines, 82 distinct on
2026-09-21, identical against production). Use this gate for server-rendered prose,
where it is still the right instrument.

**`diff` is an ORDER gate, and on a re-ordering it goes RED and is RIGHT to** (learned the slow way
2026-09-20, on the `/cycles` re-order). It compares visible text line-index by line-index, so moving
a paragraph reports RED at the first moved line even though not one word changed. Two failure modes
follow, and the second is the dangerous one: reading that RED as "the page broke", or learning to
wave it through — after which a genuine prose deletion inside a future re-order rides out on the
habit. **What proves a re-order safe is the line MULTISET**: `snap` both sides, sort, compare. On
09-20 that was 216 lines and 166 distinct on both sides, identical, and the adversarial review
reproduced it independently. Note the same command run BUILT-vs-PRODUCTION after a deploy asks a
different question — "does production serve what I built" — and there GREEN is the expected answer.

# The JSX whitespace hazard, version by version

Moved whole from AGENTS.md on 2026-12-03 (MT, refactor night). AGENTS.md keeps the rule
(write the space as `{" "}` at every junction) and the 16.2.4 measurement; this is the
re-probe history behind it.

**Re-measured on the 16.3.5 bump (2026-09-17): the hazard did not reproduce in the two cases probed.** A throwaway route written in exactly the hazardous shape — `the {year} reading` and `<em>estimation</em> conventionally`, both spanning source lines, neither using `{" "}` — prerendered as `the <!-- -->2026<!-- --> reading` and `<em>estimation</em> conventionally`, spaces intact. Two probes are not a proof that the compiler was fixed in general. So the AGENTS.md hazard paragraph describes 16.2.4, which is where it was live-verified; it is kept because this repo's prose still carries the explicit `{" "}` the sweep added, and because the rule is version-scoped, not retired. **Keep writing `{" "}`** — it renders one space either way (HTML collapses whitespace), it is what every existing junction uses, and it is the only form that is correct on both versions. If a future bump is reverted, the hazard comes back with it. Re-run the probe rather than trusting either version's reputation. (Not re-probed on 16.4.1 (installed 2026-11-04).) **Re-probed on 16.4.5 on 2026-11-18 (I-085)**, in a flag-on local build (`npm ls next` → 16.4.5). A throwaway route that was never committed prerendered as follows: `the {year} reading` → `the <!-- -->2026<!-- --> reading` (space kept), and `an <em>estimation</em> conventionally` → `an <em>estimation</em> conventionally` (space kept). The symmetric case, `anchored to the` at a line end followed by `<code>` on the next line, rendered as `anchored to the<code>`, with the space LOST. That last one is ordinary JSX semantics, not this compiler: JSX drops whitespace that contains a line break at a text node's edge. So on 16.4.5 the same-line hazard did not reproduce in two probes, and the line-break case loses its space as JSX always has. Either way, the AGENTS.md rule is unchanged: keep writing `{" "}`.

**Re-probed on 16.5.3 on 2026-12-28**, in a flag-on local build after `npm ci` (the probe printed 16.5.3 from `node_modules/next/package.json`). The same three cases gave the same results as on 16.4.5: `the <!-- -->2026<!-- --> reading` (space kept), `an <em>estimation</em> conventionally` (space kept), and `anchored to the<code>value</code>` across a line break (space LOST, as JSX always loses it). The rule is unchanged: keep writing `{" "}`. Run `npm ci` before a re-probe: this checkout still held 16.4.5 two days after the bump, and the first run of the probe silently measured that.
