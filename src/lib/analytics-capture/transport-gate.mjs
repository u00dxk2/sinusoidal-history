// analytics-capture/transport-gate.mjs — the last check before an analytics request leaves.
//
// SYNC: vendored by copy. Source of truth: skylark-site `src/lib/analytics-capture/transport-gate.mjs`,
// CAPTURE_VERSION in scrub.mjs. Copy the WHOLE folder; never edit a copy. Imports: none.
//
// Why it exists: posthog-js keeps sends it has already accepted (its batch queue and its retry
// queue, which does NOT re-check consent before a retry), and its internals are minified in the
// published bundle, so they cannot be emptied by name. This module wraps the three transports
// posthog-js uses — `fetch`, `XMLHttpRequest`, `navigator.sendBeacon` — and, for requests to the
// analytics host ONLY, asks the gate at the moment of sending. A denied request never leaves; it is
// answered locally with 200 `{"status":1}` so the SDK does not retry it.
//
// ORDER MATTERS: posthog-js captures `fetch` when its module loads. browser.mjs and
// minor-gated.mjs import this file BEFORE `posthog-js`, so ES module evaluation order installs the
// wrappers first. Not a defence against: an app that imports posthog-js before this folder (the
// SDK then holds the raw fetch); requests to hosts other than the configured analytics host.

const state = { installed: false, rules: [] };

/** @returns {boolean} true when `url` is an analytics request the gate governs. */
function governed(url) {
  if (state.rules.length === 0) return false;
  let abs;
  try { abs = new URL(String(url), globalThis.location?.href ?? "http://invalid.local/"); } catch { return false; }
  return state.rules.some((r) => r.match(abs));
}

function allowed(url) {
  if (!governed(url)) return true;
  // Every governing rule must allow (a page may carry more than one capture client).
  for (const r of state.rules) {
    let abs;
    try { abs = new URL(String(url), globalThis.location?.href ?? "http://invalid.local/"); } catch { return false; }
    if (!r.match(abs)) continue;
    let ok = false;
    try { ok = r.allow() === true; } catch { ok = false; }
    if (!ok) return false;
  }
  return true;
}

const OK_BODY = '{"status":1}';

function install() {
  const g = globalThis;
  if (state.installed || typeof g.window === "undefined") return;
  state.installed = true;
  const win = g.window;
  const origFetch = win.fetch;
  if (typeof origFetch === "function") {
    const gated = function gatedFetch(input, init) {
      const url = typeof input === "string" ? input : input?.url ?? String(input);
      if (!allowed(url)) {
        return Promise.resolve(typeof Response === "function" ? new Response(OK_BODY, { status: 200, headers: { "content-type": "application/json" } }) : { ok: true, status: 200, text: async () => OK_BODY, json: async () => ({ status: 1 }) });
      }
      // A governed request never follows a redirect: a 307/308 would re-send the body as a second
      // request this wrapper never sees (and never re-asks the gate about).
      if (governed(url)) return origFetch.call(this ?? win, input, { ...(init ?? {}), redirect: "error" });
      return origFetch.call(this ?? win, input, init);
    };
    win.fetch = gated;
    if (g.fetch === origFetch) g.fetch = gated;
  }
  const XHR = win.XMLHttpRequest;
  if (XHR) {
    const P = XHR.prototype;
    const origOpen = P.open;
    const origSend = P.send;
    P.open = function gatedOpen(method, url, ...rest) {
      this.__analyticsGateUrl = url;
      return origOpen.call(this, method, url, ...rest);
    };
    P.send = function gatedSend(body) {
      if (allowed(this.__analyticsGateUrl ?? "")) return origSend.call(this, body);
      setTimeout((xhr) => {
        try {
          Object.defineProperty(xhr, "readyState", { value: 4, configurable: true });
          Object.defineProperty(xhr, "status", { value: 200, configurable: true });
          Object.defineProperty(xhr, "responseText", { value: OK_BODY, configurable: true });
          xhr.onreadystatechange?.();
          xhr.onload?.();
        } catch { /* the request is dropped either way */ }
      }, 0, this);
    };
  }
  const nav = win.navigator;
  if (nav && typeof nav.sendBeacon === "function") {
    const origBeacon = nav.sendBeacon.bind(nav);
    try {
      Object.defineProperty(nav, "sendBeacon", { configurable: true, writable: true, value: (url, data) => (allowed(url) ? origBeacon(url, data) : true) });
    } catch { /* read-only navigator: beacons stay ungated (documented) */ }
  }
}

install();

/**
 * Register a gate for one analytics host. Returns a function that removes it.
 * @param {{ apiHost: string, allow: () => boolean }} rule
 *   apiHost: "/ingest" (same-origin path prefix) or an absolute origin such as "https://us.i.posthog.com".
 *   allow: called at SEND time for every governed request; anything but `true` (a throw included) denies.
 */
export function addTransportGate({ apiHost, allow }) {
  install();
  let match;
  if (typeof apiHost === "string" && apiHost.startsWith("/")) {
    const prefix = apiHost.replace(/\/+$/, "") + "/";
    match = (abs) => abs.origin === globalThis.location?.origin && (abs.pathname + "/").startsWith(prefix);
  } else {
    const origin = new URL(apiHost).origin;
    match = (abs) => abs.origin === origin;
  }
  const rule = { match, allow };
  state.rules.push(rule);
  return () => { state.rules = state.rules.filter((r) => r !== rule); };
}

/** True when the wrappers are installed in this window (a lane's smoke test asserts it). */
export function transportGateInstalled() { return state.installed; }
