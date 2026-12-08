# Error tracking: deliberately none (recorded 2026-12-08, MT)

**This site has no error tracker, on purpose.** There is no Sentry project for it and no error SDK in the repo. The one analytics module it ships does not report errors either: `capture_exceptions: false` (`src/lib/analytics-capture/browser.mjs:330`).

## Why

- What the site sends from a reader's browser is limited to David's "one cookie-free counter" (see `docs/evangelism-bar.md`, The proving metric). That is page views and page leaves, with no storage and no persistent id. The privacy text on `/colophon#privacy` states exactly that. An error tracker would send more (stack traces, URLs, browser details), and that would need its own ruling and a change to the privacy text in the same commit.
- The Command Center has recorded the same fact since 2026-09-16: skylark-site `src/data/command-center.ts:497-502`, `sentryNotApplicable`.

## What covers client errors instead

**For real readers: nothing.** A script error in a reader's browser is invisible to every instrument this lane has. That is the accepted cost.

**For deterministic breaks**, the kind that hits everyone who loads a page:
- CI runs lint, typecheck, unit tests and a production build on every push, and Render deploys only after it passes (`.github/workflows/ci.yml`, `autoDeployTrigger: checksPass`).
- The production walks run on a ship, against the live site, and load each page they cover in a real browser. A page that fails to hydrate or render fails them. Examples: `scripts/check-embed-snippets.mjs` (every embed hydrates and renders its footer), `scripts/check-pass-faces.mjs`, `scripts/check-entry-folds.mjs`, and the runners in `docs/design-pass-2026-11-17/`. They cover only the paths they load, and only when someone runs them.

## What would change this

A reader reporting a broken page, or a ruling to send more than the counter. Either one re-opens the question as a new ledger row. This note closes I-108 (2026-12-08).
