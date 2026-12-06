// Runs in the browser before the app hydrates (Next.js instrumentation-client). Starts the
// cookie-free page-view counter (src/lib/analytics.ts) on the production site only. Everywhere
// else, and for a browser that reports itself automated or sends Do Not Track / Global Privacy
// Control, analyticsConfig returns null and the capture module (and posthog-js with it) is never
// loaded. The module is imported dynamically so it is also the first thing to load posthog-js:
// its transport gate and storage shield must be in place before posthog-js reads `fetch` and
// probes storage.
import { analyticsConfig } from "@/lib/analytics";

const nav = window.navigator as Navigator & { globalPrivacyControl?: boolean };

const config = analyticsConfig({
  origin: window.location.origin,
  nodeEnv: process.env.NODE_ENV,
  // A public, write-only capture token for PostHog project 454749, inlined at build time.
  token: process.env.NEXT_PUBLIC_POSTHOG_TOKEN_454749,
  appVersion: process.env.NEXT_PUBLIC_APP_VERSION,
  webdriver: nav.webdriver === true,
  doNotTrack: nav.doNotTrack === "1",
  globalPrivacyControl: nav.globalPrivacyControl === true,
});

if (config) {
  import("@/lib/analytics-capture/browser.mjs")
    .then(({ initAnalytics }) => {
      initAnalytics(config);
    })
    .catch(() => {
      // The counter is optional: a failed chunk load must never break the page.
    });
}
