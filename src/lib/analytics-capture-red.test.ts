// @vitest-environment jsdom
//
// RED control for analytics-capture.test.ts: the same walk with a deliberately leaky config (a
// free-text query key allow-listed) must leak, and the scrub kit must say so, so the green there is
// not passing for the wrong reason. Its own file: run after the green fixture in the same jsdom
// window it decoded no capture request (vacuous), measured 2026-12-06.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  findLeaks, flushByUnload, installBrowserRecorder, retirePosthog, runBrowserFixture,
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
  return { rec, initAnalytics };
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

describe("the scrub kit is not passing for the wrong reason", () => {
  it("RED control: a config that allow-lists a free-text key leaks it, and the kit says so", async () => {
    const { rec, initAnalytics } = await fresh();
    const leaky = { ...config, queryAllowlist: { ...config.queryAllowlist, note: { type: "string", pattern: /^[A-Za-z0-9]+$/, maxLength: 40 } } };
    const h = (await runBrowserFixture(SITE_FIXTURE, { initAnalytics, config: leaky, posthog: undefined })) as Handle;
    expect([h.started, h.reason]).toEqual([true, "started"]);
    await flushByUnload(window, 60);
    const reqs = await rec!.settle();
    const r = findLeaks(reqs, { secrets: SITE_FIXTURE.secrets, minCaptureRequests: 1 });
    expect(r.vacuous).toBe(false);
    expect(r.findings.map((f: { secret: string }) => f.secret)).toContain("sinPrivNote4");
  });
});
