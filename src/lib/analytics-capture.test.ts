// @vitest-environment jsdom
//
// The page-view counter against the REAL pinned posthog-js, with this site's own config
// (analyticsConfig) and routes: what leaves the browser. The shared test kit records every
// request and answers it locally; nothing reaches the network.
//  - the scrub: no query value outside the allow-list, no referrer path, no /embed page view;
//  - an automated browser and a non-production env send nothing.
// Storage proofs live in analytics-storage.test.ts (own file: SDK instances keep writing).
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  eventsFrom, expectNoLeaks, flushByUnload, installBrowserRecorder, requestsFromNoSendPages,
  retirePosthog, runBrowserFixture,
} from "./analytics-capture/test-kit.mjs";
import { SITE_FIXTURE, config } from "./analyticsSiteFixture";

type Handle = { revokeConsent: () => unknown; releaseStorageShieldForTests?: () => unknown; started: boolean; reason: string };
let rec: ReturnType<typeof installBrowserRecorder> | null = null;
let current: unknown = null;
const handles: Handle[] = [];

async function fresh() {
  vi.resetModules();
  rec = installBrowserRecorder(window);
  const mod0 = await import("./analytics-capture/browser.mjs");
  const initAnalytics = (o: Parameters<typeof mod0.initAnalytics>[0], d?: Parameters<typeof mod0.initAnalytics>[1]) => {
    const h = mod0.initAnalytics(o, d) as unknown as Handle;
    handles.push(h);
    return h;
  };
  current = (await import("posthog-js")).default;
  return { rec, initAnalytics, scrub: await import("./analytics-capture/scrub.mjs") };
}

beforeAll(async () => { await import("posthog-js"); vi.resetModules(); }, 120_000);
beforeEach(() => {
  window.history.replaceState(null, "", "/");
  Object.defineProperty(window.navigator, "webdriver", { configurable: true, get: () => false });
});
afterEach(async () => {
  await flushByUnload(window, 30);
  for (const h of handles.splice(0)) { h.revokeConsent(); h.releaseStorageShieldForTests?.(); }
  retirePosthog(current); current = null; rec?.uninstall(); rec = null;
});

describe("scrub kit with this site's config", () => {
  it("sends page views with templated paths and only schema-valid focus/range values", async () => {
    const { rec, initAnalytics, scrub } = await fresh();
    const h = (await runBrowserFixture(SITE_FIXTURE, { initAnalytics, config, posthog: undefined })) as Handle;
    expect([h.started, h.reason]).toEqual([true, "started"]);
    await flushByUnload(window, 60);
    const reqs = await rec!.settle();
    expectNoLeaks(reqs, { secrets: SITE_FIXTURE.secrets, minCaptureRequests: 1 });
    // Nothing left the browser while it was on /embed.
    const ctx = scrub.buildScrubContext({ ...config, ownHosts: [window.location.host] });
    // The recorder stores pathname + search; the matcher takes a pathname.
    const onNoSend = (p: string) => scrub.isNoSendPath(ctx, p.split("?")[0]);
    expect(onNoSend("/embed?view=facets")).toBe(true); // control: the predicate sees an /embed page
    expect(reqs.some((r: { pagePath?: string }) => typeof r.pagePath === "string")).toBe(true);
    expect(requestsFromNoSendPages(reqs, onNoSend)).toEqual([]);
    const events = eventsFrom(reqs);
    const views = events.filter((e: { event: string }) => e.event === "$pageview");
    const urls = views.map((e: { properties: Record<string, unknown> }) => String(e.properties.$current_url));
    // Not vacuous: the allowed values DO arrive, on the templated path.
    expect(urls.some((u: string) => u.endsWith("/cycles/dalio?focus=dalio&range=1750-2050"))).toBe(true);
    expect(urls.some((u: string) => u.endsWith("/about"))).toBe(true);
    expect(urls.some((u: string) => u.includes("/embed"))).toBe(false);
    for (const e of events) {
      expect(e.properties.app).toBe("sinusoidal-cycles");
      expect(e.properties.$process_person_profile).toBe(false);
      expect(["$pageview", "$pageleave"]).toContain(e.event);
    }
    // The referrer is cut to its origin.
    const refs = views.map((e: { properties: Record<string, unknown> }) => e.properties.$referrer).filter(Boolean);
    expect(refs.every((r: unknown) => r === "https://forum.example.org/" || String(r).startsWith(window.location.origin))).toBe(true);
  });

});

describe("refusals send nothing", () => {
  it("an automated browser (navigator.webdriver) never starts", async () => {
    Object.defineProperty(window.navigator, "webdriver", { configurable: true, get: () => true });
    const { rec, initAnalytics } = await fresh();
    const h = initAnalytics(config);
    expect([h.started, h.reason]).toEqual([false, "webdriver"]);
    await flushByUnload(window, 60);
    expect((await rec!.settle()).length).toBe(0);
  });

  it("a non-production env never starts", async () => {
    const { rec, initAnalytics } = await fresh();
    const h = initAnalytics({ ...config, env: "development" });
    expect([h.started, h.reason]).toEqual([false, "not-production"]);
    await flushByUnload(window, 60);
    expect((await rec!.settle()).length).toBe(0);
  });

  it("Do Not Track refuses (the config honours it)", async () => {
    Object.defineProperty(window.navigator, "doNotTrack", { configurable: true, get: () => "1" });
    try {
      const { rec, initAnalytics } = await fresh();
      const h = initAnalytics(config);
      expect([h.started, h.reason]).toEqual([false, "no-consent: dnt"]);
      await flushByUnload(window, 60);
      expect((await rec!.settle()).length).toBe(0);
    } finally {
      Object.defineProperty(window.navigator, "doNotTrack", { configurable: true, get: () => null });
    }
  });
});
