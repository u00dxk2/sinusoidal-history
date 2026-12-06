// @vitest-environment jsdom
//
// "No cookies, nothing stored on your device": the counter with this site's own config, against
// the REAL pinned posthog-js, writes no cookie, no localStorage and no sessionStorage, including
// on a labelled visit (?synthetic=, ?internal=1) and across SPA navigation and unload.
// Its own file, and the full-storage control runs LAST: an SDK instance from an earlier test
// keeps writing storage in the same jsdom window (src/lib/analytics-capture/README.md).
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  eventsFrom, expectNoStorageWrites, flushByUnload, installBrowserRecorder, installStorageRecorder, retirePosthog,
} from "./analytics-capture/test-kit.mjs";
import { PRODUCTION_HOSTNAME, analyticsConfig } from "./analytics";

type Handle = { revokeConsent: () => unknown; releaseStorageShieldForTests?: () => unknown; started: boolean; storage?: string };
let rec: ReturnType<typeof installBrowserRecorder> | null = null;
let srec: ReturnType<typeof installStorageRecorder> | null = null;
let current: unknown = null;
const handles: Handle[] = [];
const clearRec = () => { rec = null; };

const config = analyticsConfig({
  hostname: PRODUCTION_HOSTNAME, nodeEnv: "production", token: "phc_testTokenAAAAAAAAAAAAAAAAAA",
  appVersion: "0123456789ab", webdriver: false,
})!;

async function fresh() {
  vi.resetModules();
  rec = installBrowserRecorder(window);
  const mod = await import("./analytics-capture/browser.mjs");
  current = (await import("posthog-js")).default;
  return {
    rec,
    initAnalytics: (o: Parameters<typeof mod.initAnalytics>[0]) => {
      const h = mod.initAnalytics(o) as unknown as Handle;
      handles.push(h);
      return h;
    },
  };
}

beforeAll(async () => { await import("posthog-js"); vi.resetModules(); }, 120_000);
beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  for (const c of document.cookie.split(";")) { const n = c.split("=")[0].trim(); if (n) document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`; }
  window.history.replaceState(null, "", "/");
  Object.defineProperty(window.navigator, "webdriver", { configurable: true, get: () => false });
});
afterEach(async () => {
  await flushByUnload(window, 30);
  for (const h of handles.splice(0)) { h.revokeConsent(); h.releaseStorageShieldForTests?.(); }
  srec?.uninstall(); srec = null;
  retirePosthog(current); current = null; rec?.uninstall(); rec = null;
});

describe("nothing stored on the reader's device", () => {
  it("page views across a labelled load, SPA navigation and unload write no cookie or storage", async () => {
    window.history.replaceState(null, "", "/cycles/dalio?synthetic=1&internal=1&focus=dalio");
    srec = installStorageRecorder(window);
    const { rec, initAnalytics } = await fresh();
    const h = initAnalytics(config);
    expect([h.started, h.storage]).toEqual([true, "no-client-storage"]);
    const tick = () => new Promise((r) => setTimeout(r, 40));
    await tick();
    window.history.pushState(null, "", "/?range=modern");
    await tick();
    window.history.pushState(null, "", "/methods");
    await tick();
    window.dispatchEvent(new window.Event("pagehide"));
    await flushByUnload(window, 60);
    const events = eventsFrom(await rec!.settle());
    expect(events.filter((e: { event: string }) => e.event === "$pageview").length).toBeGreaterThanOrEqual(3);
    for (const e of events) expect([e.properties.is_synthetic, e.properties.is_internal]).toEqual([true, true]);
    expectNoStorageWrites(srec);
    expect(document.cookie).toBe("");
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });

  it("each page load gets a new anonymous id (nothing carries a reader from one load to the next)", async () => {
    const ids: string[] = [];
    for (let i = 0; i < 2; i++) {
      window.history.replaceState(null, "", "/about");
      const { rec, initAnalytics } = await fresh();
      initAnalytics(config);
      await flushByUnload(window, 60);
      const ev = eventsFrom(await rec!.settle()).find((e: { event: string }) => e.event === "$pageview");
      ids.push(String(ev?.properties.distinct_id));
      for (const h of handles.splice(0)) { h.revokeConsent(); h.releaseStorageShieldForTests?.(); }
      retirePosthog(current); current = null; rec!.uninstall(); clearRec();
    }
    expect(ids[0]).not.toBe("undefined");
    expect(ids[0]).not.toBe(ids[1]);
  });

  // LAST: full mode keeps writing after its test ends.
  it("RED control: the same config with a known US country (full storage) DOES write, so the recorder can see writes", async () => {
    window.history.replaceState(null, "", "/about");
    srec = installStorageRecorder(window);
    const { initAnalytics } = await fresh();
    const h = initAnalytics({ ...config, consent: { country: "US", granted: null, mode: "opt-in-eu", honorGpc: true, honorDnt: true } } as unknown as typeof config);
    expect(h.storage).toBe("full");
    await flushByUnload(window, 60);
    expect(() => expectNoStorageWrites(srec!)).toThrow(/storage kit/);
  });
});
