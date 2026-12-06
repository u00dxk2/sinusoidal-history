// The site's one cookie-free page-view counter (PostHog, 2026-12-06).
//
// What it sends: one `$pageview` per page (and SPA navigation) plus PostHog's own `$pageleave`,
// through the shared capture module vendored in ./analytics-capture/ (never edit that folder; it
// is re-copied from its source). Nothing else: no click capture, no identify, no person profile.
//
// What it stores on the reader's device: nothing. The module runs its `no-client-storage` mode
// (memory only, a new anonymous id on every page load, no cookie, no localStorage, no
// sessionStorage), and `src/lib/analytics.test.ts` proves it with the module's storage recorder.
//
// When it runs: only in a production build, only on the production host, only with a capture
// token baked in at build time, never under an automated browser (`navigator.webdriver`), and
// never when the browser sends Do Not Track or Global Privacy Control. Anywhere else
// `analyticsConfig` returns null and posthog-js is not even loaded (src/instrumentation-client.ts).
//
// URLs are cut down before they leave: every path is sent as its template (`/cycles/:id`), only
// three query keys survive (`focus`, `range`, `view`) and only with a value that passes the
// schema below; anything else is dropped. External referrers are cut to their origin.
//
// `/embed` sends nothing: an embedded chart's page view would carry the embedding site's origin as
// its referrer, and that ping has not been ruled on.

/** The PostHog project this site's token belongs to. The token's env var names it too. */
export const POSTHOG_PROJECT_ID = 454749;

/** The only host the counter runs on. Previews, localhost and the redirecting aliases send nothing. */
export const PRODUCTION_HOSTNAME = "sinusoidalhistory.com";

/** Every page route, as a template. Unlisted paths are sent as `/:unmatched`. */
export const PATH_TEMPLATES = [
  "/about",
  "/methods",
  "/colophon",
  "/cycles",
  "/cycles/:id",
  "/embed",
  "/embed/docs",
  "/poster",
];

/** Routes where the counter never starts and never sends. */
export const NO_SEND_PATHS = ["/embed"];

/** Cycle ids, the only values `focus` may carry. analytics.test.ts pins this to cycles.json. */
export const FOCUS_VALUES = [
  "khaldun",
  "kondratiev",
  "huntington",
  "schlesinger_jr",
  "perez",
  "turchin",
  "dalio",
  "strauss_howe",
  "modelski",
  "turchin_fathers_sons",
];

/** Query keys kept on sent URLs, each with a value schema; a failing value is dropped. */
export const QUERY_ALLOWLIST = {
  focus: { enum: FOCUS_VALUES },
  // A preset name, or a "YYYY-YYYY" window (parseRange in urlState.ts reads the same shapes).
  range: { type: "string", pattern: /^(?:all|industrial|modern|\d{3,4}-\d{3,4})$/, maxLength: 10 },
  // The embed's view names (EmbedView.tsx). Inert while /embed is a no-send path.
  view: { enum: ["facets", "overlay", "state-only"] },
};

export type AnalyticsInputs = {
  hostname: string;
  nodeEnv: string | undefined;
  token: string | undefined;
  appVersion: string | undefined;
  webdriver: boolean;
};

/** The chart and the cycle pages are the product; the prose pages about the site are marketing. */
export function siteAreaFor(template: string): "app" | "marketing" | "embed" {
  if (template === "/embed") return "embed";
  if (["/about", "/methods", "/colophon", "/embed/docs"].includes(template)) return "marketing";
  return "app";
}

const TOKEN_RE =/^phc_[A-Za-z0-9]{20,64}$/;

/**
 * The capture config for this page load, or null when the counter must not run here. Pure, so
 * the production-only rule is tested without a browser.
 */
export function analyticsConfig(i: AnalyticsInputs) {
  if (i.nodeEnv !== "production") return null;
  if (i.hostname !== PRODUCTION_HOSTNAME) return null;
  if (i.webdriver) return null;
  if (!i.token || !TOKEN_RE.test(i.token)) return null;
  return {
    app: "sinusoidal-cycles",
    token: i.token,
    projectId: POSTHOG_PROJECT_ID,
    env: "production",
    apiHost: "https://us.i.posthog.com",
    appVersion: i.appVersion && /^[0-9a-f]{7,40}$/.test(i.appVersion) ? i.appVersion : "unknown",
    platform: "web" as const,
    siteArea: siteAreaFor,
    pathTemplates: PATH_TEMPLATES,
    noSendPaths: NO_SEND_PATHS,
    queryAllowlist: QUERY_ALLOWLIST,
    campaigns: {},
    // The pages are static: no server sees the visit before the page loads, so neither label can
    // be decided there. The module still sets them from the fleet's markers (?synthetic=, ...).
    labels: { isInternal: false, isSynthetic: false },
    // No server-side country exists on this host: `no-client-storage` for every visitor (R1).
    consent: { country: null, granted: null, mode: "no-client-storage" as const, honorGpc: true, honorDnt: true },
    persistence: "memory" as const,
  };
}
