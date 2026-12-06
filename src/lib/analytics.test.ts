// The page-view counter's config: production-only, the value schemas, the route list, and the
// CSP rule. The browser-level proofs (no storage, no leaked query values) are in
// analytics-capture.test.ts and analytics-storage.test.ts, which load the real posthog-js.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import cyclesJson from "@/data/cycles.json";
import nextConfig from "../../next.config";
import { FOCUS_VALUES, PATH_TEMPLATES, PRODUCTION_ORIGIN, analyticsConfig, siteAreaFor } from "./analytics";
import { cycleRoutePath } from "./cycleRoutes";
import { cycles } from "@/data/cycles";
import { valuePasses } from "./analytics-capture/scrub.mjs";

const TOKEN = "phc_testTokenAAAAAAAAAAAAAAAAAA";
const PROD = { origin: PRODUCTION_ORIGIN, nodeEnv: "production", token: TOKEN, appVersion: "0123456789ab", webdriver: false, doNotTrack: false, globalPrivacyControl: false };

describe("production only", () => {
  it("runs on the production host, in a production build, with a token", () => {
    const c = analyticsConfig(PROD);
    expect(c?.env).toBe("production");
    expect(c?.projectId).toBe(454749);
    expect(c?.apiHost).toBe("https://us.i.posthog.com");
  });

  it.each([
    ["a dev build", { nodeEnv: "development" }],
    ["a test run", { nodeEnv: "test" }],
    ["localhost", { origin: "http://localhost:3000" }],
    ["127.0.0.1", { origin: "http://127.0.0.1:3000" }],
    ["plain http on the production host", { origin: "http://sinusoidalhistory.com" }],
    ["another port on the production host", { origin: "https://sinusoidalhistory.com:8443" }],
    ["the onrender alias", { origin: "https://sinusoidal-history.onrender.com" }],
    ["the www alias", { origin: "https://www.sinusoidalhistory.com" }],
    ["a look-alike host", { origin: "https://sinusoidalhistory.com.example.net" }],
    ["an automated browser", { webdriver: true }],
    ["Do Not Track", { doNotTrack: true }],
    ["Global Privacy Control", { globalPrivacyControl: true }],
    ["no token baked in", { token: undefined }],
    ["an empty token", { token: "" }],
    ["a malformed token", { token: "not-a-token" }],
  ])("returns null for %s", (_name, over) => {
    expect(analyticsConfig({ ...PROD, ...over })).toBeNull();
  });

  it("stamps an unknown build as 'unknown', never a free-text value", () => {
    expect(analyticsConfig({ ...PROD, appVersion: "" })?.appVersion).toBe("unknown");
    expect(analyticsConfig({ ...PROD, appVersion: "main; drop" })?.appVersion).toBe("unknown");
  });
});

describe("cookie-free profile", () => {
  const c = analyticsConfig(PROD)!;
  it("asks for no client storage whatever the country, and honours DNT and GPC", () => {
    expect(c.consent).toEqual({ country: null, granted: null, mode: "no-client-storage", honorGpc: true, honorDnt: true });
    expect(c.persistence).toBe("memory");
  });
  it("registers no event properties and no person properties", () => {
    expect("properties" in c).toBe(false);
    expect("personProperties" in c).toBe(false);
  });
});

describe("value schemas", () => {
  const q = analyticsConfig(PROD)!.queryAllowlist;
  it("focus is exactly the cycle ids in cycles.json", () => {
    const ids = (cyclesJson as unknown as Array<{ id: string }>).map((x) => x.id);
    expect([...FOCUS_VALUES].sort()).toEqual([...ids].sort());
  });
  it.each(["all", "industrial", "modern", "1750-2050", "900-1600"])("range keeps %s", (v) => {
    expect(valuePasses(q.range, v)).toBe(true);
  });
  it.each(["", "now", "1750-2050x", "17500-20500", "1750-2050-1", "a@b", "<script>"])("range drops %j", (v) => {
    expect(valuePasses(q.range, v)).toBe(false);
  });
  it("focus drops anything off its list; only focus and range are allowed", () => {
    expect(valuePasses(q.focus, "dalio")).toBe(true);
    expect(valuePasses(q.focus, "Dalio")).toBe(false);
    expect(Object.keys(q).sort()).toEqual(["focus", "range"]);
  });
  it("every cycle page has its own literal template (counted per cycle)", () => {
    for (const c of cycles) expect(PATH_TEMPLATES).toContain(cycleRoutePath(c));
  });
});

describe("routes", () => {
  it("every page route under src/app has a template", () => {
    const appDir = path.resolve(__dirname, "../app");
    const pages: string[] = [];
    const walk = (dir: string, route: string) => {
      for (const ent of readdirSync(dir, { withFileTypes: true })) {
        if (!ent.isDirectory()) {
          if (ent.name === "page.tsx") pages.push(route || "/");
          continue;
        }
        const seg = ent.name;
        const next = seg.startsWith("(") ? route : seg.startsWith("[") ? `${route}/:${seg.slice(1, -1)}` : `${route}/${seg}`;
        walk(path.join(dir, seg), next);
      }
    };
    walk(appDir, "");
    expect(pages.length).toBeGreaterThan(5);
    for (const p of pages) expect(["/", ...PATH_TEMPLATES]).toContain(p);
  });
  it("site areas", () => {
    expect(siteAreaFor("/")).toBe("app");
    expect(siteAreaFor("/cycles/:id")).toBe("app");
    expect(siteAreaFor("/methods")).toBe("marketing");
    expect(siteAreaFor("/embed")).toBe("embed");
  });
});

describe("Content-Security-Policy", () => {
  // No page sets connect-src or default-src today (only /embed's frame-ancestors). If one ever
  // does, it must let the counter reach PostHog, or the counter goes silently dark.
  it("any CSP that limits connections allows https://us.i.posthog.com", async () => {
    const rules = (await nextConfig.headers?.()) ?? [];
    const csps = rules.flatMap((r) => r.headers).filter((h) => h.key.toLowerCase() === "content-security-policy").map((h) => h.value);
    expect(csps.length).toBeGreaterThan(0);
    for (const csp of csps) {
      // Every connect-src / default-src directive, not only the first.
      for (const m of csp.matchAll(/(?:^|;)\s*(?:connect-src|default-src)\b([^;]*)/gi)) {
        expect(m[1]).toContain("https://us.i.posthog.com");
      }
    }
  });
  it("the instrumentation entry sends nowhere but us.i.posthog.com", () => {
    const src = readFileSync(path.resolve(__dirname, "analytics.ts"), "utf8");
    expect(src.match(/https:\/\/[a-z.]*posthog\.com/g)).toEqual(["https://us.i.posthog.com"]);
  });
});
