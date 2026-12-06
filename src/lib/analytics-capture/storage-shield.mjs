// analytics-capture/storage-shield.mjs — keeps posthog-js off the device in no-client-storage mode.
//
// SYNC: vendored by copy. Source of truth: skylark-site `src/lib/analytics-capture/storage-shield.mjs`,
// CAPTURE_VERSION in scrub.mjs. Copy the WHOLE folder; never edit a copy. Imports: none.
//
// Why it exists (orchestrator ruling R1, standard §13.4): posthog-js 1.457.11 touches client
// storage even with `persistence:'memory'` + `disable_persistence:true` (measured in jsdom,
// skylark-site src/lib/__tests__/analytics-capture-browser.test.ts):
//  - at MODULE LOAD it probes localStorage (`__mplssupport__` set + remove) and caches the answer;
//  - during `init` the toolbar probes localStorage (`test` set + remove) and the SDK removes its
//    own `ph_*` keys (flags, surveys, session-registered properties);
//  - the toolbar writes `_postHogToolbarParams` when a URL hash carries `__posthog=` for the token.
// No SDK option turns these off. ORDER MATTERS like transport-gate.mjs: browser.mjs imports this
// file BEFORE posthog-js so the load-time probe is already shielded.
//
// What it does:
//  - ALWAYS (any mode, from module load): the `__mplssupport__` probe key goes to an in-memory
//    overlay. The probe still succeeds (it reads back its own value), so full mode keeps using
//    real localStorage for everything else.
//  - after `enableNoClientStorage()`: every SDK-owned key (`ph_*`, `__ph*`, `_postHogToolbarParams`)
//    on localStorage and sessionStorage goes to the overlay (reads come from the overlay only, so a
//    `ph_*` value an earlier full-mode visit left is never read); the generic `test` key only while
//    `during(fn)` runs (posthog.init); `document.cookie` assignments naming `ph_*` / `__ph*` are dropped.
// Not shielded: keys the app itself uses; IndexedDB / Cache Storage (the module's SDK config uses
// neither); code that captured `Storage.prototype` methods before this module loaded.

const SDK_KEY_RE = /^(?:ph_|__ph|_postHogToolbarParams$)/;
const PROBE_KEY = "__mplssupport__";
// `dmn_chk_*`: posthog-js's cross-subdomain probe cookie (written before it removes a legacy
// consent cookie; seen in the 1.457.11 bundle's cookie-domain check).
const SDK_COOKIE_RE = /^\s*(?:ph_|__ph|dmn_chk_)/;
const REMOVED = Symbol("removed");

const state = { installed: false, released: false, noStorage: false, initDepth: 0 };
const overlays = new WeakMap();
const overlayOf = (s) => { let m = overlays.get(s); if (!m) { m = new Map(); overlays.set(s, m); } return m; };

function shielded(k) {
  if (state.released) return false;
  const key = String(k);
  if (key === PROBE_KEY) return true;
  if (!state.noStorage) return false;
  return SDK_KEY_RE.test(key) || (state.initDepth > 0 && key === "test");
}

function installCookieShield(win) {
  const doc = win.document;
  if (!doc) return;
  let desc;
  for (let o = doc; o && !desc; o = Object.getPrototypeOf(o)) desc = Object.getOwnPropertyDescriptor(o, "cookie");
  if (!desc?.get || !desc?.set) return;
  try {
    Object.defineProperty(doc, "cookie", {
      configurable: true,
      get() { return desc.get.call(this); },
      set(v) { if (!state.released && state.noStorage && SDK_COOKIE_RE.test(String(v))) return; desc.set.call(this, v); },
    });
  } catch { /* non-configurable document.cookie: unshielded (memory persistence writes no cookie) */ }
}

function install() {
  const g = globalThis;
  if (state.installed || typeof g.window === "undefined") return;
  state.installed = true;
  const win = g.window;
  const SP = win.Storage?.prototype;
  if (SP) {
    const orig = { setItem: SP.setItem, getItem: SP.getItem, removeItem: SP.removeItem };
    SP.setItem = function setItem(k, v) { if (shielded(k)) { overlayOf(this).set(String(k), String(v)); return undefined; } return orig.setItem.call(this, k, v); };
    // Reads fall THROUGH to real storage unless this page wrote or removed the key: reading what
    // is already on the device stores nothing, and it keeps a visitor's saved opt-out
    // (`__ph_opt_in_out_<token>`, written by an earlier full-mode revoke) in force.
    SP.getItem = function getItem(k) {
      if (shielded(k)) { const m = overlayOf(this); if (m.has(String(k))) { const v = m.get(String(k)); return v === REMOVED ? null : v; } }
      return orig.getItem.call(this, k);
    };
    SP.removeItem = function removeItem(k) { if (shielded(k)) { overlayOf(this).set(String(k), REMOVED); return undefined; } return orig.removeItem.call(this, k); };
  }
  installCookieShield(win);
}

install();

/** Switch this page to no-client-storage (one-way for the page's life). */
export function enableNoClientStorage() { install(); state.noStorage = true; }

/** Run `fn` (posthog.init) with the generic `test` probe key shielded too. */
export function duringInit(fn) {
  state.initDepth += 1;
  try { return fn(); } finally { state.initDepth -= 1; }
}

/** True when the shield is installed in this window (a lane's smoke test asserts it). */
export function storageShieldInstalled() { return state.installed && !state.released; }

/** TEST HARNESS ONLY (one jsdom window runs many module instances): make this instance pass-through. */
export function releaseStorageShieldForTests() { state.released = true; }
