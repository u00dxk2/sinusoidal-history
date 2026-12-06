// Every repo script that drives a browser gets Playwright from scripts/lib/no-analytics-playwright.mjs,
// which aborts PostHog and /ingest requests, so a check or walk run can never be counted as a reader.
// (The counter also refuses to start under navigator.webdriver; this is the second layer.)
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BLOCKED_REQUEST_RE } from "../../scripts/lib/no-analytics-playwright.mjs";

const root = path.resolve(__dirname, "../..");
const SCRIPT_DIRS = ["scripts", "docs/claims", "docs/design-pass-2026-11-17"];
const DIRECT = /(?:from\s+|import\s*\(\s*)["'](?:playwright|playwright-core|@playwright\/test)["']|node_modules\/playwright/;

function scriptFiles(): string[] {
  const out: string[] = [];
  for (const d of SCRIPT_DIRS) {
    for (const f of readdirSync(path.join(root, d))) if (/\.(?:mjs|js|ts)$/.test(f)) out.push(path.join(d, f));
  }
  return out;
}

describe("browser scripts import the analytics-blocking Playwright", () => {
  it("no script imports playwright directly", () => {
    const files = scriptFiles();
    expect(files.length).toBeGreaterThan(20);
    const offenders = files.filter((f) => DIRECT.test(readFileSync(path.join(root, f), "utf8")));
    expect(offenders).toEqual([]);
  });

  it("the detector catches a direct import (positive control)", () => {
    expect(DIRECT.test('import { chromium } from "playwright";')).toBe(true);
    expect(DIRECT.test('const { chromium } = await import("playwright");')).toBe(true);
    expect(DIRECT.test('import { chromium } from "./lib/no-analytics-playwright.mjs";')).toBe(false);
  });

  it("the block pattern covers PostHog hosts and same-origin /ingest, and nothing else", () => {
    for (const u of [
      "https://us.i.posthog.com/e/?ip=0",
      "https://us-assets.i.posthog.com/static/array.js",
      "https://eu.posthog.com/decide/",
      "https://posthog.com/",
      "https://sinusoidalhistory.com/ingest/e/",
      "http://localhost:3000/ingest",
    ]) expect(BLOCKED_REQUEST_RE.test(u), u).toBe(true);
    for (const u of [
      "https://sinusoidalhistory.com/",
      "https://sinusoidalhistory.com/cycles/dalio?x=posthog.com",
      "https://sinusoidalhistory.com/ingestion-notes",
      "https://notposthog.com.example.net/",
    ]) expect(BLOCKED_REQUEST_RE.test(u), u).toBe(false);
  });
});
