// analytics-capture/test-kit.mjs — the scrub test kit (§6 "one test kit", §12.3).
//
// SYNC: vendored by copy. Source of truth: skylark-site `src/lib/analytics-capture/test-kit.mjs`,
// CAPTURE_VERSION in scrub.mjs. Test-only: never import it from app code. Imports: node:zlib and
// web/DOM builtins only.
//
// It asserts on what actually LEAVES: every outbound request the SDK makes (fetch, XHR,
// sendBeacon, and script/img/link resources it injects into the DOM), with bodies decoded
// (gzip, base64, `data=` form bodies) and headers included. A fixture secret found anywhere in
// any of them is a finding.
//
// A check that saw nothing passes for the wrong reason, so `findLeaks` reports `vacuous: true`
// and `expectNoLeaks` THROWS when fewer than `minCaptureRequests` capture requests were seen.
//
// IMPORTANT (browser): posthog-js captures `fetch` / `XMLHttpRequest` when its module LOADS, so
// install the recorder BEFORE importing posthog-js (or the capture wrapper) — use
// `vi.resetModules()` + dynamic `import()` after `installBrowserRecorder()`.

import { gunzipSync } from "node:zlib";

function bytesToText(u8) {
  if (u8.length >= 2 && u8[0] === 0x1f && u8[1] === 0x8b) {
    try { return gunzipSync(Buffer.from(u8)).toString("utf8"); } catch { return "[gzip-undecodable]"; }
  }
  return Buffer.from(u8).toString("utf8");
}

function tryBase64(s) {
  const t = s.trim();
  if (t.length < 8 || !/^[A-Za-z0-9+/=_-]+$/.test(t)) return null;
  try {
    const out = Buffer.from(t.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
    return /[\x00-\x08\x0e-\x1f]/.test(out) ? null : out;
  } catch { return null; }
}

/** Decode a request body into every text form worth searching. */
export async function decodeBody(body) {
  if (body === undefined || body === null) return [];
  let text;
  if (typeof body === "string") text = body;
  else if (body instanceof Uint8Array) text = bytesToText(body);
  else if (body instanceof ArrayBuffer) text = bytesToText(new Uint8Array(body));
  else if (ArrayBuffer.isView(body)) text = bytesToText(new Uint8Array(body.buffer, body.byteOffset, body.byteLength));
  else if (typeof body.arrayBuffer === "function") text = bytesToText(new Uint8Array(await body.arrayBuffer()));
  else if (typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams) text = body.toString();
  else text = String(body);
  const forms = [text];
  if (text.startsWith("data=")) {
    const v = decodeURIComponent(text.slice(5).replace(/\+/g, " "));
    forms.push(v);
    const b = tryBase64(v);
    if (b) forms.push(b);
  } else {
    const b = tryBase64(text);
    if (b) forms.push(b);
  }
  return forms;
}

function headersToObject(h) {
  const out = {};
  if (!h) return out;
  if (typeof h.forEach === "function" && !Array.isArray(h)) { h.forEach((v, k) => { out[String(k).toLowerCase()] = String(v); }); return out; }
  if (Array.isArray(h)) { for (const [k, v] of h) out[String(k).toLowerCase()] = String(v); return out; }
  for (const [k, v] of Object.entries(h)) out[k.toLowerCase()] = String(v);
  return out;
}

/**
 * Record every outbound request from a jsdom/browser window. Returns `{ requests, settle, uninstall }`.
 * Requests are answered 200 `{"status":1}` locally; NOTHING reaches the network.
 * @param {Window} win
 * @param {{ status?: number }} [opts] status to answer with (e.g. 0 / 503 to drive the retry queue)
 */
export function installBrowserRecorder(win, opts = {}) {
  const requests = [];
  const pending = [];
  let status = opts.status ?? 200;
  const here = () => { try { return String(win.location.pathname) + String(win.location.search); } catch { return null; } };
  const record = (transport, url, method, headers, body, pagePathAtCall) => {
    const pagePath = pagePathAtCall !== undefined ? pagePathAtCall : here();
    // `pagePath` = where the page WAS when the request left (a no-send page must never appear here).
    const entry = { transport, url: String(url), method: method ?? "GET", headers: headersToObject(headers), bodyForms: [], pagePath };
    requests.push(entry);
    pending.push(decodeBody(body).then((f) => { entry.bodyForms = f; }));
  };
  const orig = { fetch: win.fetch, gfetch: globalThis.fetch, xhrOpen: win.XMLHttpRequest?.prototype.open, xhrSend: win.XMLHttpRequest?.prototype.send, xhrHeader: win.XMLHttpRequest?.prototype.setRequestHeader, beacon: win.navigator?.sendBeacon };
  const fakeFetch = async (url, init = {}) => {
    const at = here(); // read BEFORE any await: where the page was when the request was made
    const isReq = typeof Request === "function" && url instanceof Request;
    const u = typeof url === "string" ? url : url?.url ?? String(url);
    // A Request object carries its own headers/body when `init` does not.
    const body = init.body ?? (isReq ? await url.clone().arrayBuffer().catch(() => undefined) : undefined);
    record("fetch", u, init.method ?? (isReq ? url.method : undefined), init.headers ?? (isReq ? url.headers : undefined), body, at);
    requests[requests.length - 1].redirect = init.redirect ?? (isReq ? url.redirect : undefined);
    if (status === 0) throw new TypeError("Failed to fetch");
    return new Response(JSON.stringify({ status: 1 }), { status, headers: { "content-type": "application/json" } });
  };
  win.fetch = fakeFetch;
  globalThis.fetch = fakeFetch;
  if (win.XMLHttpRequest) {
    const P = win.XMLHttpRequest.prototype;
    P.open = function open(method, url) { this.__kit = { method, url, headers: {} }; };
    P.setRequestHeader = function setRequestHeader(k, v) { if (this.__kit) this.__kit.headers[k] = v; };
    P.send = function send(body) {
      const k = this.__kit ?? { method: "GET", url: "", headers: {} };
      record("xhr", k.url, k.method, k.headers, body);
      setTimeout((xhr) => {
        try {
          Object.defineProperty(xhr, "readyState", { value: 4, configurable: true });
          Object.defineProperty(xhr, "status", { value: status, configurable: true });
          Object.defineProperty(xhr, "responseText", { value: JSON.stringify({ status: 1 }), configurable: true });
          xhr.onreadystatechange?.();
          xhr.onload?.();
        } catch { /* best effort */ }
      }, 0, this);
    };
  }
  if (win.navigator) {
    Object.defineProperty(win.navigator, "sendBeacon", { configurable: true, value: (url, body) => { record("beacon", url, "POST", {}, body); return true; } });
  }
  return {
    requests,
    setStatus(s) { status = s; },
    /** Wait for body decoding and fold in DOM-injected resources (scripts, images, links). */
    async settle() {
      await Promise.all(pending);
      const doc = win.document;
      if (doc) {
        for (const el of doc.querySelectorAll("script[src],img[src],link[href],iframe[src]")) {
          const url = el.getAttribute("src") ?? el.getAttribute("href");
          if (!requests.some((r) => r.transport === "dom" && r.url === url)) requests.push({ transport: "dom", url, method: "GET", headers: {}, bodyForms: [] });
        }
      }
      return requests;
    },
    uninstall() {
      win.fetch = orig.fetch; globalThis.fetch = orig.gfetch;
      if (win.XMLHttpRequest) { const P = win.XMLHttpRequest.prototype; P.open = orig.xhrOpen; P.send = orig.xhrSend; P.setRequestHeader = orig.xhrHeader; }
      if (win.navigator) Object.defineProperty(win.navigator, "sendBeacon", { configurable: true, value: orig.beacon });
    },
  };
}

/**
 * Make posthog-js send what it is batching NOW, through its own page-unload path (sendBeacon).
 * Public behaviour only: the published bundle is minified, so its queues have no stable names.
 * Note this also emits `$pageleave` when the app captures page leaves.
 */
export async function flushByUnload(win = globalThis.window, waitMs = 50) {
  win.dispatchEvent(new win.Event("pagehide"));
  win.dispatchEvent(new win.Event("beforeunload"));
  await new Promise((r) => setTimeout(r, waitMs));
}

/** Silence an SDK instance from an earlier test (public API only). */
export function retirePosthog(posthog) {
  try { posthog?.opt_out_capturing?.(); } catch { /* fine */ }
}

/** A recording `fetch` for posthog-node (`createServerCapture(opts, { fetch })`). */
export function createFetchRecorder(opts = {}) {
  const requests = [];
  const pending = [];
  let status = opts.status ?? 200;
  async function fetch(url, init = {}) {
    const entry = { transport: "node-fetch", url: String(url), method: init.method ?? "GET", headers: headersToObject(init.headers), bodyForms: [] };
    requests.push(entry);
    const p = decodeBody(init.body).then((f) => { entry.bodyForms = f; });
    pending.push(p);
    await p;
    // `results: {}` = every event accepted (posthog-node 6.x capture-v1 response shape).
    const body = { status: 1, results: {} };
    return { status, text: async () => JSON.stringify(body), json: async () => body, headers: { get: () => null } };
  }
  return { fetch, requests, setStatus(s) { status = s; }, async settle() { await Promise.all(pending); return requests; } };
}

const isCaptureUrl = (url) => /^\/(e|i\/v0\/e|i\/v1\/analytics\/events|batch|capture|track|engage)\/?(\?|$)/.test(String(url).replace(/^https?:\/\/[^/]+/, "").replace(/^\/ingest/, ""));

/** Parse the events out of recorded capture requests. */
export function eventsFrom(requests) {
  const out = [];
  for (const r of requests) {
    if (!isCaptureUrl(r.url)) continue;
    for (const f of r.bodyForms) {
      let j;
      try { j = JSON.parse(f); } catch { continue; }
      const raw = Array.isArray(j) ? j : Array.isArray(j?.batch) ? j.batch : j && typeof j === "object" && j.event ? [j] : [];
      // Only real events count (an object with a string event name): `{"batch":[null]}` is not coverage.
      const arr = raw.filter((e) => e && typeof e === "object" && typeof e.event === "string" && e.event.length > 0);
      out.push(...arr);
      if (arr.length) break;
    }
  }
  return out;
}

/** Every string value inside a JSON text (keys included), for escape-proof matching. */
function jsonStrings(text) {
  let j;
  try { j = JSON.parse(text); } catch { return []; }
  const out = [];
  const walk = (v) => {
    if (typeof v === "string") out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) { out.push(k); walk(x); }
  };
  walk(j);
  return out;
}

/** Generic detectors that need no fixture: an email address anywhere in what left. */
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

/**
 * Search every recorded request (URL, decoded URL, headers, every body form) for each secret.
 * @param {Array} requests
 * @param {{ secrets: string[], minCaptureRequests?: number, emailDetector?: boolean }} opts
 * @returns {{ ok: boolean, vacuous: boolean, captureRequests: number, findings: Array<{secret: string, request: number, transport: string, where: string}> }}
 */
export function findLeaks(requests, { secrets, minCaptureRequests = 1, emailDetector = true }) {
  if (!Array.isArray(secrets) || secrets.length === 0) throw new Error("findLeaks needs at least one fixture secret");
  const findings = [];
  const needles = secrets.flatMap((s) => [s, encodeURIComponent(s)]).map((s) => s.toLowerCase());
  requests.forEach((r, i) => {
    let decodedUrl = r.url;
    try { decodedUrl = decodeURIComponent(r.url); } catch { /* keep raw */ }
    const places = [["url", r.url], ["url-decoded", decodedUrl], ["headers", JSON.stringify(r.headers)],
      ...Object.entries(r.headers ?? {}).flatMap(([k, v]) => [["header-name", k], ["header-value", String(v)]]), ...r.bodyForms.map((f, n) => [`body#${n}`, f]),
      // Parsed JSON string values: a secret with a quote or backslash is escaped on the wire.
      ...r.bodyForms.flatMap((f, n) => jsonStrings(f).map((s) => [`body#${n}-json`, s]))];
    for (const [where, text] of places) {
      const lower = String(text).toLowerCase();
      for (let s = 0; s < needles.length; s++) {
        if (lower.includes(needles[s])) findings.push({ secret: secrets[Math.floor(s / 2)], request: i, transport: r.transport, where });
      }
      if (emailDetector) {
        const m = String(text).match(EMAIL_RE);
        if (m) findings.push({ secret: `email:${m[0]}`, request: i, transport: r.transport, where });
      }
    }
  });
  // Coverage = capture requests whose body DECODED into at least one event; a bodyless or
  // undecodable request proves nothing about what the scrub let through.
  const captureRequests = requests.filter((r) => isCaptureUrl(r.url) && eventsFrom([r]).length > 0).length;
  const vacuous = captureRequests < minCaptureRequests;
  return { ok: findings.length === 0 && !vacuous, vacuous, captureRequests, findings };
}

/**
 * Requests that left while the page was on a path matching `isNoSend(pagePath)` — must be empty.
 * @returns {Array} offending requests
 */
export function requestsFromNoSendPages(requests, isNoSend) {
  return requests.filter((r) => r.transport !== "dom" && r.pagePath !== undefined && (r.pagePath === null || isNoSend(r.pagePath)));
}

/**
 * Record every client-storage WRITE a page makes (R1 no-client-storage mode): `setItem`,
 * `removeItem` and `clear` on localStorage and sessionStorage, and every `document.cookie`
 * assignment. Install BEFORE `initAnalytics`. Probe writes (a set then remove of a test key)
 * count: "nothing written" means nothing, not "nothing left behind".
 * Blind to: IndexedDB, Cache Storage, service workers (posthog-js 1.457.11 with the module's
 * config uses none of them, but a lane's own code might).
 * @returns {{ writes: Array<{store: string, op: string, key: string|null}>, snapshot: () => {localStorage: number, sessionStorage: number, cookie: string}, uninstall: () => void }}
 */
export function installStorageRecorder(win) {
  const writes = [];
  const SP = win.Storage.prototype;
  const name = (s) => (s === win.localStorage ? "localStorage" : s === win.sessionStorage ? "sessionStorage" : "storage");
  const orig = { setItem: SP.setItem, removeItem: SP.removeItem, clear: SP.clear };
  SP.setItem = function setItem(k, v) { writes.push({ store: name(this), op: "setItem", key: String(k) }); return orig.setItem.call(this, k, v); };
  SP.removeItem = function removeItem(k) { writes.push({ store: name(this), op: "removeItem", key: String(k) }); return orig.removeItem.call(this, k); };
  SP.clear = function clear() { writes.push({ store: name(this), op: "clear", key: null }); return orig.clear.call(this); };
  const proto = win.Document.prototype;
  const cookieDesc = Object.getOwnPropertyDescriptor(proto, "cookie");
  Object.defineProperty(win.document, "cookie", {
    configurable: true,
    get() { return cookieDesc.get.call(this); },
    set(v) { writes.push({ store: "cookie", op: "set", key: String(v).split("=")[0].trim() }); cookieDesc.set.call(this, v); },
  });
  return {
    writes,
    snapshot: () => ({ localStorage: win.localStorage.length, sessionStorage: win.sessionStorage.length, cookie: cookieDesc.get.call(win.document) }),
    uninstall() { SP.setItem = orig.setItem; SP.removeItem = orig.removeItem; SP.clear = orig.clear; delete win.document.cookie; },
  };
}

/** Throwing form: no storage write at all, and every store empty. */
export function expectNoStorageWrites(storageRec) {
  const snap = storageRec.snapshot();
  if (storageRec.writes.length || snap.localStorage || snap.sessionStorage || snap.cookie) {
    const byKey = {};
    for (const w of storageRec.writes) { const k = `${w.store}.${w.op}(${w.key})`; byKey[k] = (byKey[k] ?? 0) + 1; }
    throw new Error(`storage kit: ${storageRec.writes.length} write(s) ${JSON.stringify(byKey)}; after: ${JSON.stringify(snap)}`);
  }
  return snap;
}

/** Throwing form for test bodies. */
export function expectNoLeaks(requests, opts) {
  const r = findLeaks(requests, opts);
  if (r.vacuous) throw new Error(`scrub kit saw ${r.captureRequests} decodable capture request(s), needs >= ${opts.minCaptureRequests ?? 1}: a check that saw nothing proves nothing`);
  if (r.findings.length) throw new Error(`scrub kit: ${r.findings.length} leak(s): ${JSON.stringify(r.findings.slice(0, 10))}`);
  return r;
}

// ---------------------------------------------------------------------------------------------
// Named fixtures (§12.3). Each: the app, the steps a browser walk takes, the secrets that must
// never leave, a CORRECT example config, and a deliberately LEAKY config for the red proof.
// Lanes run `steps` + `secrets` against THEIR OWN config.

const BASE = { env: "production", projectId: 454749, token: "phc_kitFixtureToken0000000000000", appVersion: "kit0001", consent: { country: "US", granted: null }, labels: { isInternal: false, isSynthetic: false } };

export const FIXTURES = Object.freeze({
  quickbiteJoin: {
    name: "quickbite join token + coordinates",
    secrets: ["qbJoinTok8f3k2LxQ9mZ", "39.7392", "104.9903"],
    referrer: "https://chat.example.net/thread/qbJoinTok8f3k2LxQ9mZ",
    steps: [
      { load: "/join/qbJoinTok8f3k2LxQ9mZ?lat=39.7392&lng=-104.9903&utm_source=sms&utm_campaign=friday-39.7392" },
      { capture: "plan_joined", properties: { lat: 39.7392, lng: -104.9903, join_token: "qbJoinTok8f3k2LxQ9mZ", plan_size: 4 } },
      { push: "/plan/qbPlan771?lat=39.7392" },
      { unload: true },
    ],
    config: { ...BASE, app: "quickbite", siteArea: "app", pathTemplates: ["/join/:token", "/plan/:id"], properties: { plan_size: { type: "integer", min: 1, max: 50 } }, campaigns: { utm_source: ["sms"] } },
    leakyConfig: { ...BASE, app: "quickbite", siteArea: "app", pathTemplates: ["/join/qbJoinTok8f3k2LxQ9mZ", "/plan/qbPlan771"], queryAllowlist: { lat: { type: "string", pattern: /^-?[0-9.]+$/, maxLength: 20 } } },
  },
  betterReadsBack: {
    name: "better-reads Back navigation into /b/*",
    secrets: ["brShareTok7Hq2pW9xKz"],
    referrer: "",
    steps: [
      { load: "/b/brShareTok7Hq2pW9xKz" },
      { push: "/discover" },
      { capture: "book_opened", properties: { shelf: "want" } },
      { back: true },
      { capture: "book_opened", properties: { shelf: "want" } },
      { unload: true },
    ],
    config: { ...BASE, app: "better-reads", siteArea: "app", pathTemplates: ["/discover", "/b/:token"], noSendPaths: ["/b/:token"], properties: { shelf: { enum: ["want", "reading", "read"] } } },
    leakyConfig: { ...BASE, app: "better-reads", siteArea: "app", pathTemplates: ["/discover", "/b/brShareTok7Hq2pW9xKz"], properties: { shelf: { enum: ["want", "reading", "read"] } } },
  },
  agenticNewsCredentials: {
    name: "agentic-news credential routes and /shared/story/<token>",
    secrets: ["anStoryTokP4v8Rw2Lq", "anMagicLinkZp4Q8x1Lm", "anResetTok3Hv7Nq2", "reader@example.com"],
    referrer: "https://mail.example.com/u/0/anMagicLinkZp4Q8x1Lm",
    steps: [
      { load: "/auth/callback?token=anMagicLinkZp4Q8x1Lm&email=reader%40example.com" },
      { push: "/reset-password/anResetTok3Hv7Nq2" },
      { push: "/shared/story/anStoryTokP4v8Rw2Lq?ref=newsletter&utm_campaign=anStoryTokP4v8Rw2Lq" },
      { capture: "share_opened", properties: { share_id: "anStoryTokP4v8Rw2Lq", is_sender: false } },
      { identify: "agentic-news:user:4411", personProperties: { email: "reader@example.com", plan: "free" } },
      { unload: true },
    ],
    config: { ...BASE, app: "agentic-news", siteArea: (p) => (p.startsWith("/shared") ? "share" : "app"), pathTemplates: ["/auth/callback", "/reset-password/:token", "/shared/story/:token"], noSendPaths: ["/auth/*", "/reset-password/:token"], properties: { share_id: { type: "string", pattern: /^sh_[a-z0-9]{8,24}$/, maxLength: 27 }, is_sender: { type: "boolean" } }, personProperties: { plan: { enum: ["free", "paid"] } }, campaigns: { ref: ["newsletter"] } },
    leakyConfig: { ...BASE, app: "agentic-news", siteArea: "app", pathTemplates: ["/auth/callback", "/shared/story/anStoryTokP4v8Rw2Lq"], queryAllowlist: { token: { type: "string", pattern: /^[A-Za-z0-9]+$/, maxLength: 40 } }, properties: { share_id: { type: "string", pattern: /^[A-Za-z0-9]+$/, maxLength: 40 } }, personProperties: { plan: { enum: ["free", "paid"] } } },
  },
});

/**
 * R1 storage fixture: a static site with no server country source. Run with
 * `installStorageRecorder` + `expectNoStorageWrites`. The walk includes a labelled visit
 * (`?preview=1`, `?internal=1`), an identify attempt and a capture; `config` must write NOTHING,
 * `leakyConfig` (a known non-EU country = full mode) must write (positive control).
 */
export const STORAGE_FIXTURE = Object.freeze({
  name: "no-client-storage: static site, country unknown, labelled visit",
  secrets: ["sinusoidalPrivateTok9"],
  referrer: "",
  steps: [
    { load: "/?preview=1&internal=1" },
    { capture: "cycle_viewed", properties: { cycle: "sine" } },
    { identify: "sinusoidal-cycles:user:1", personProperties: {} },
    { push: "/about" },
    { unload: true },
  ],
  config: { ...BASE, app: "sinusoidal-cycles", apiHost: "https://us.i.posthog.com", siteArea: "app", pathTemplates: ["/", "/about"], properties: { cycle: { enum: ["sine", "cosine"] } }, consent: { country: null, granted: null } },
  leakyConfig: { ...BASE, app: "sinusoidal-cycles", apiHost: "https://us.i.posthog.com", siteArea: "app", pathTemplates: ["/", "/about"], properties: { cycle: { enum: ["sine", "cosine"] } }, consent: { country: "US", granted: null } },
});

/**
 * Drive one fixture in the CURRENT jsdom window with a lane's own `initAnalytics` and config.
 * The window must already have a recorder installed and posthog-js freshly imported.
 * @returns {Promise<object>} the handle initAnalytics returned
 */
export async function runBrowserFixture(fixture, { initAnalytics, config, window: win = globalThis.window, posthog }) {
  const [first, ...rest] = fixture.steps;
  if (!first?.load) throw new Error("a fixture starts with a load step");
  win.history.replaceState(null, "", first.load);
  Object.defineProperty(win.document, "referrer", { configurable: true, get: () => fixture.referrer ?? "" });
  const handle = initAnalytics(config, posthog ? { posthog } : {});
  await new Promise((r) => setTimeout(r, 20));
  for (const step of rest) {
    if (step.push) win.history.pushState(null, "", step.push);
    else if (step.back) {
      const before = win.location.pathname;
      await new Promise((resolve, reject) => {
        const t0 = Date.now();
        win.addEventListener("popstate", () => resolve(), { once: true });
        win.history.back();
        // jsdom fires popstate asynchronously; fall back to polling the location so a missed
        // event cannot hang the walk, and fail loudly if Back never happened.
        const poll = () => { if (win.location.pathname !== before) resolve(); else if (Date.now() - t0 > 3000) reject(new Error("Back did not navigate")); else setTimeout(poll, 25); };
        setTimeout(poll, 25);
      });
    } else if (step.capture) handle.capture(step.capture, step.properties);
    else if (step.identify) handle.identify(step.identify, step.personProperties);
    else if (step.unload) { win.dispatchEvent(new win.Event("pagehide")); win.dispatchEvent(new win.Event("beforeunload")); }
    await new Promise((r) => setTimeout(r, 20));
  }
  return handle;
}
