# Colophon · A note from the maker

> Plain-markdown mirror of https://sinusoidalhistory.com/colophon. The canonical rendered version is the React page at `/colophon`; this file shadows the prose for LLM and agent consumption. CORS-enabled.

# From the maker

*Mark R and I were on a phone call Friday - both of us walking, both on our own loops. He pitched what he called "the sinusoidal pattern of history": could you plot Khaldun's 5 stages, Huntington's 60-year cycles, and the rest as actual sine waves on one axis, and see where they net out? (He also raised counterfactuals and alternate-history maps as related territory.) I told him I'd take a swing.*

The spec emerged across the next few Claude Code sessions. What I wanted: theorists drawing curves on one shared canvas, each paired with a real long-run data series, with a calibration panel that lets you stress-test the fit instead of nodding politely. Initial release shipped with seven; an eighth (Schlesinger Jr.'s ~30-year liberal/conservative cycle) was added after Mark suggested it on a walk.

A few notes, since people ask.

## On the AI part

I built this with Claude Code (Opus 4.7) in rough phases across a few days. The model writes D3 plumbing fast and doesn't typo. It is reliably worse than me at noticing when a chart is dishonest. Every commit went through me. Every cycle's reference peak is a choice I made and can defend. The footer line — *cycles are contested, this is a comparison tool, not prophecy* — is what I actually believe. The model is fast scaffolding, not authorship.

## On the math

Each cycle is a single sinusoid built from one period per theory (for some theories the theorist's own figure, for others the midpoint of a stated range or a value this site derived) and one peak year, in some cases chosen by this site. That's deliberately naïve. The cycles aren't real with more fidelity than that, and the simple math keeps the calibration drawer doing the most consequential work - move the peak year, watch the correlation move.

## On the data

Nine of the ten cycles are paired with a real long-run series: DW-NOMINATE polarization, WID top-1% wealth share, conflict deaths (log-transformed so the World Wars don't flatten everything else), total factor productivity, the V-Dem liberal-democracy index, U.S. share of world GDP, Stimson Policy Mood (paired with Schlesinger Jr.), the leading economy's share of world GDP (Modelski), and a HATCH technology-diffusion composite (Perez). The pairings are defensible but not the only choices. The first seven I read myself before wiring in; the two August 2026 additions were built by the AI pipeline against written specs, with provenance files documenting every transform — read those before trusting them. See [methods](https://sinusoidalhistory.com/methods) for provenance.

## On the convergence problem

Nine of the ten peak years here fall between 1945 and 2020. That isn't convergence. Some are dates the theorists themselves gave; others are this site's choices, such as the midpoint of a range a theorist named or one year picked from a window. The site says it on the home page, on [/about](https://sinusoidalhistory.com/about), and here. Carry the caveat with you or the rest of the project doesn't work.

## On privacy

The site counts page views with PostHog: each page you open, and when you leave it. The counter sets no cookies and stores nothing in your browser. Each page load gets a random ID held only in memory; reload or close the tab and it is gone, so the counter has no ID that links one visit to the next. (The chart remembers one thing in your browser, whether you have seen its drag hint, and that never leaves your browser.)

Each page view records the page (a cycle page by its name, such as `/cycles/dalio`, plus the chart's focus and year range from the address when they are valid), where you came from (only the site's address if it was another site; the page and those same settings if it was a page here), what your browser reports about itself (browser, operating system, language, time zone, screen and window size), and, when you move on, how long you stayed and how far you scrolled. Every other part of the address is dropped before it leaves your browser, except a campaign tag in the format this site's own links use; an ad click ID becomes a yes/no flag. PostHog also receives your IP address, as any server you connect to does, and can use it to estimate a country and city.

Nothing is sent from charts embedded on other sites, from browsers that report themselves as automated, or when your browser sends Do Not Track or Global Privacy Control. The code is in the public repository below (`src/lib/analytics.ts`).

---

*Thanks Mark. Send the next idea.*

Source: [u00dxk2/sinusoidal-history](https://github.com/u00dxk2/sinusoidal-history). The build journal lives in [docs/how-this-was-made.md](https://github.com/u00dxk2/sinusoidal-history/blob/main/docs/how-this-was-made.md). Bug or a fit you can't defend? Tell me.

David Kooi · Skylark Creations · April 2026

*Last updated: 2026-12-06*
