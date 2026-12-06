// Shared by the analytics browser tests (analytics-capture*.test.ts): this site's config with a
// test token, and a walk whose secrets must never leave the browser. Test-only data.
import { PRODUCTION_ORIGIN, analyticsConfig } from "./analytics";

export const config = analyticsConfig({
  origin: PRODUCTION_ORIGIN, nodeEnv: "production", token: "phc_testTokenAAAAAAAAAAAAAAAAAA",
  appVersion: "0123456789ab", webdriver: false, doNotTrack: false, globalPrivacyControl: false,
})!;

// This site's walk: a cycle page reached from a forum thread, with every kind of query value a
// reader or a link could carry, then the chart, an embed (no-send) and a prose page.
export const SITE_FIXTURE = {
  name: "sinusoidal-cycles: query values and referrer paths",
  secrets: [
    "sinRefTok55Q", "sinRefSess77", // the referring page's path and query
    "sinUtmSecret", "sinClickId9", "sinPrivNote4", "reader@example.com", // unregistered query values
    "sinBadFocus1", "sinBadRange2", // allow-listed keys with values that fail their schema
    "sinEmbedTok3", // anything on /embed
    "peak.dalio", "arrive", "calibrate", // app-state keys and values that are not on the allow-list
    "state-only", // `view` is not on the allow-list outside /embed either
  ],
  referrer: "https://forum.example.org/thread/sinRefTok55Q?session=sinRefSess77",
  steps: [
    { load: "/cycles/dalio?focus=dalio&range=1750-2050&peak.dalio=1987&arrive=1&utm_source=sinUtmSecret&gclid=sinClickId9&note=sinPrivNote4&email=reader%40example.com" },
    { push: "/?focus=sinBadFocus1&range=sinBadRange2&tab=calibrate" },
    { push: "/about?view=state-only" },
    { push: "/embed?view=facets&cycles=sinEmbedTok3" },
    { push: "/about" },
    { unload: true },
  ],
};
