// analytics-capture/browser.mjs — the portfolio's posthog-js wrapper.
//
// SYNC: vendored by copy. Source of truth: skylark-site `src/lib/analytics-capture/browser.mjs`,
// CAPTURE_VERSION in scrub.mjs. Copy the WHOLE folder; never edit a copy. Imports: posthog-js
// (pinned, see README.md) and this folder only.
//
// Contract: portfolio-analytics-standard.md §2, §4, §5, §6, §12.3, §12.4, §12.10, §12.12, §13.3,
// §13.4. README.md in this folder is the lane-facing summary.
//
// What it guarantees (each has a test in skylark-site src/lib/__tests__/analytics-capture-*.test.ts):
//  - posthog.init is NEVER called when env !== "production", under navigator.webdriver, on an
//    explicit refusal (opted out, GPC / DNT where honoured, `granted:false`), on a `?notrack=1`
//    load, or with an invalid config. The refusal reason is returned, nothing is sent or stored.
//  - an unknown country, or a known opt-in country without a grant, or a registry
//    `consent_mode:'no-client-storage'`, starts in NO-CLIENT-STORAGE mode (ruling R1): memory
//    persistence, no cookie / localStorage / sessionStorage write by posthog-js or this module,
//    per-load distinct ids, person processing off, identify / alias / group / person updates
//    refused and counted. Full persistence only for a known non-opt-in country or an explicit grant.
//  - every event passes `before_send` (scrub.mjs): URL/path props templated, query allow-listed,
//    `$title` dropped, external referrers cut to their origin, click ids -> `has_click_id`,
//    unregistered campaign values -> `utm_unregistered: true`, unknown properties dropped,
//    and the required properties (§2) STAMPED from module state on every event, so the first
//    `$pageview` carries `is_internal` / `is_synthetic` whatever the SDK's registration order.
//  - the no-send check runs on EVERY event against both the live location and the event's own
//    URL, so SPA navigation and Back/Forward into a no-send path send nothing; a load that starts
//    on a no-send path defers posthog.init until the first transition to a sendable path.
//  - `reset()` is reachable only as `signOut()`, which re-registers the labels after it.
//  - after `revokeConsent()` the transport gate (transport-gate.mjs) refuses every request to the
//    analytics host at send time, so queued and retried sends never leave.

// transport-gate MUST be imported before posthog-js (posthog-js captures fetch at load).
import { addTransportGate } from "./transport-gate.mjs";
// storage-shield MUST also load before posthog-js (posthog-js probes localStorage at load).
import { duringInit, enableNoClientStorage, releaseStorageShieldForTests } from "./storage-shield.mjs";
import posthogDefault from "posthog-js";
import {
  ALLOWED_PROJECT_IDS, EVENT_NAME_RE, REQUIRED_KEYS, SITE_AREAS, buildScrubContext, callerProps, checkRequired,
  distinctIdPasses, isNoSendPath, labelMarkers, scrubProperties, scrubUrl, templatePath,
} from "./scrub.mjs";

/** Countries whose visitors must opt IN (§6, §12.4, §13.4): EU/EEA + UK + CH. */
export const OPT_IN_COUNTRIES = Object.freeze([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT",
  "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
]);

/** Country codes hosts use for "unknown / not a country" (Cloudflare XX + T1 Tor, user-assigned ZZ,
 *  legacy GeoIP A1/A2/O1/AP/EU). All mean UNKNOWN = not consented. */
export const PLACEHOLDER_COUNTRIES = Object.freeze(["XX", "T1", "ZZ", "A1", "A2", "O1", "AP", "EU", "QO", "QM", "XZ"]);
/** Officially assigned ISO 3166-1 alpha-2 codes (249). A country that is not one of them ("UK",
 *  "AA", a typo) is UNKNOWN, so it can only ever reach no-client-storage, never full mode. */
const ISO_ALPHA2 = new Set((
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ " +
  "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR " +
  "GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP " +
  "KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT " +
  "MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW " +
  "SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG " +
  "UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW").split(" "));
export const ISO_COUNTRY_COUNT = ISO_ALPHA2.size;

/** Events only the server helper sends (§3: purchase and subscription changes are SERVER ONLY). */
export const SERVER_ONLY_EVENTS = Object.freeze(["purchase", "refund_issued", "subscription_changed"]);

const LABEL_STORE_KEY = "skylark_analytics_labels";
/** One accepted init per page (per module instance) on the default posthog-js singleton. */
let pageInitialized = false;
const TOKEN_RE = /^phc_[A-Za-z0-9]{20,64}$/;
const API_HOSTS = Object.freeze(["/ingest", "https://us.i.posthog.com"]);

/** Storage modes (orchestrator ruling R1, tmp/an2/orchestrator-rulings.md; standard §13.4 read
 *  as "unknown = no storage", not "no capture"). */
export const STORAGE_FULL = "full";
export const STORAGE_NONE = "no-client-storage";

/**
 * Apps that ALREADY keep a disclosed, random, first-party analytics id, and the storage key it
 * lives under (R1 NARROWED, 2026-12-05: the id survives the vendor switch as the distinct id,
 * person processing ON, NO person properties, no identify, no new storage). Adding an app here is
 * a ruling, not a config choice: the registry and the app's privacy page must already name it.
 */
export const DISCLOSED_ID_APPS = Object.freeze({ "urban-beaver": "ub_id", dreamflyer: "df_id" });
const DISCLOSED_ID_RE = /^[A-Za-z0-9_-]{8,128}$/;

/**
 * The consent decision (§12.4, §13.4, R1). Pure.
 *
 * Refusals (`ok:false`, nothing starts): opted out, GPC / DNT where honoured, an explicit
 * `granted:false`, an unknown `mode`. Everything else starts, in one of two storage modes:
 *  - `full` (cookie + localStorage, identify allowed): a KNOWN country outside EU/EEA/UK/CH with
 *    `mode:'opt-in-eu'`, or an explicit `granted:true` (a stored consent) under any mode.
 *  - `no-client-storage` (memory only, per-load ids, no person profiles): country unknown or a
 *    placeholder, a known opt-in country without `granted:true`, `mode:'opt-in-all'` without
 *    `granted:true`, and every visitor under `mode:'no-client-storage'` (consent cannot upgrade it).
 * @param {{country?: string|null, granted?: boolean|null, mode?: 'opt-in-eu'|'opt-in-all'|'no-client-storage', honorGpc?: boolean, gpc?: boolean, honorDnt?: boolean, dnt?: boolean, optedOut?: boolean}} c
 * @returns {{ok: boolean, reason: string, storage?: 'full'|'no-client-storage'}}
 */
export function decideConsent(c) {
  if (!c || typeof c !== "object") return { ok: false, reason: "consent-missing" };
  if (c.optedOut === true) return { ok: false, reason: "opted-out" };
  if (c.honorGpc && c.gpc === true) return { ok: false, reason: "gpc" };
  if (c.honorDnt && c.dnt === true) return { ok: false, reason: "dnt" };
  if (c.granted === false) return { ok: false, reason: "consent-refused" };
  const mode = c.mode ?? "opt-in-eu";
  if (mode !== "opt-in-eu" && mode !== "opt-in-all" && mode !== STORAGE_NONE) return { ok: false, reason: "consent-mode-unknown" };
  if (mode === STORAGE_NONE) return { ok: true, reason: "registry-no-client-storage", storage: STORAGE_NONE };
  if (c.granted === true) return { ok: true, reason: "opted-in", storage: STORAGE_FULL };
  const country = typeof c.country === "string" ? c.country.toUpperCase() : null;
  if (!country || !ISO_ALPHA2.has(country) || PLACEHOLDER_COUNTRIES.includes(country)) return { ok: true, reason: "country-unknown", storage: STORAGE_NONE };
  if (mode === "opt-in-all" || OPT_IN_COUNTRIES.includes(country)) return { ok: true, reason: "consent-not-granted", storage: STORAGE_NONE };
  return { ok: true, reason: "no-opt-in-required", storage: STORAGE_FULL };
}

/** A refused handle (`started:false`, every call a no-op). Exported for static-site.mjs. */
export function refusedHandle(reason) { return noopHandle(reason); }

function noopHandle(reason) {
  return Object.freeze({
    started: false, reason, storage: null, isStarted: () => false, suppressedIdentityCalls: () => 0,
    capture() { return false; }, identify() { return false; }, alias() { return false; }, group() { return false; },
    setPersonProperties() { return false; }, signOut() { return false; }, revokeConsent() { return false; },
    releaseStorageShieldForTests() { releaseStorageShieldForTests(); return true; },
  });
}

function readStoredLabels(win) {
  try {
    const raw = win.localStorage?.getItem(LABEL_STORE_KEY);
    if (!raw) return { internal: false, synthetic: false };
    const v = JSON.parse(raw);
    return { internal: v?.internal === true, synthetic: v?.synthetic === true };
  } catch { return { internal: false, synthetic: false }; }
}

function writeStoredLabels(win, labels) {
  try {
    if (!labels.internal && !labels.synthetic) win.localStorage?.removeItem(LABEL_STORE_KEY);
    else win.localStorage?.setItem(LABEL_STORE_KEY, JSON.stringify({ internal: labels.internal, synthetic: labels.synthetic }));
  } catch { /* storage unavailable: labels hold for this page only */ }
}

/**
 * Start analytics for one app. Returns a handle; `started:false` + `reason` when refused.
 *
 * @param {object} opts
 * @param {string} opts.app             roster id
 * @param {string} opts.token           the project's capture token (phc_...)
 * @param {number} opts.projectId       the project the token belongs to (must be allow-listed)
 * @param {string} opts.env             must be "production" to start
 * @param {string} [opts.apiHost]       "/ingest" (default) or "https://us.i.posthog.com" (static sites)
 * @param {string} opts.appVersion      build sha (web) / binary version
 * @param {'web'|'web-app'|'extension'} [opts.platform]
 * @param {string|((templatedPath: string) => string)} opts.siteArea
 * @param {string[]} opts.pathTemplates
 * @param {string[]} [opts.noSendPaths]
 * @param {Record<string, object>} [opts.queryAllowlist]
 * @param {Record<string, string[]>} [opts.campaigns]
 * @param {Record<string, object>} [opts.properties]
 * @param {Record<string, object>} [opts.personProperties]
 * @param {object} opts.consent         see decideConsent; `country` comes from the SERVER
 * @param {{isInternal?: boolean, isSynthetic?: boolean}} [opts.labels] server-decided labels
 * @param {'localStorage+cookie'|'memory'} [opts.persistence]  full mode only; memory-only mode ignores it
 * @param {{key: string, value: string}} [opts.existingDisclosedId] R1 NARROWED only (DISCLOSED_ID_APPS)
 * @param {object} [deps]               test seams: { posthog, window }
 */
export function initAnalytics(opts, deps = {}) {
  const win = deps.window ?? (typeof window !== "undefined" ? window : undefined);
  const posthog = deps.posthog ?? posthogDefault;
  if (!win) return noopHandle("no-window");
  // posthog-js's default instance ignores a second init, so a second handle would report its own
  // storage mode while sending through the first client's identity and config: refuse it.
  if (deps.posthog === undefined && pageInitialized) return noopHandle("already-initialized");
  if (!opts || typeof opts !== "object") return noopHandle("config-invalid: missing");
  if (opts.env !== "production") return noopHandle("not-production");
  if (win.navigator?.webdriver === true) return noopHandle("webdriver");
  let href;
  try { href = String(win.location.href); } catch { return noopHandle("no-location"); }
  try { if (new URL(href).searchParams.get("notrack") === "1") return noopHandle("notrack"); } catch { return noopHandle("no-location"); }
  const consent = decideConsent({ ...(opts.consent ?? {}), gpc: win.navigator?.globalPrivacyControl === true, dnt: win.navigator?.doNotTrack === "1" });
  if (!consent.ok) return noopHandle(`no-consent: ${consent.reason}`);

  let ctx;
  let disclosedId = null;
  try {
    // R1 NARROWED: an app's EXISTING disclosed random id, only for an app named in
    // DISCLOSED_ID_APPS and only under its registered key. It forces memory persistence too.
    if (opts.existingDisclosedId !== undefined) {
      const d = opts.existingDisclosedId;
      const key = DISCLOSED_ID_APPS[opts.app];
      if (!key || !d || typeof d !== "object" || d.key !== key || typeof d.value !== "string" || !DISCLOSED_ID_RE.test(d.value)) throw new Error("existingDisclosedId (not a registered disclosed id for this app)");
      disclosedId = `${opts.app}:${key}:${d.value}`;
      if (!distinctIdPasses(opts.app, disclosedId)) throw new Error("existingDisclosedId (not a registered disclosed id for this app)");
    }
    if (!TOKEN_RE.test(opts.token ?? "")) throw new Error("token");
    if (!ALLOWED_PROJECT_IDS.includes(opts.projectId)) throw new Error("projectId not allow-listed");
    const apiHost = opts.apiHost ?? "/ingest";
    if (!API_HOSTS.includes(apiHost)) throw new Error("apiHost");
    if (typeof opts.siteArea !== "function" && !SITE_AREAS.includes(opts.siteArea)) throw new Error("siteArea");
    if (opts.persistence !== undefined && opts.persistence !== "memory" && opts.persistence !== "localStorage+cookie") throw new Error("persistence");
    // §12.12: a label the server did not decide is UNCLASSIFIED, so the lane must pass both.
    if (typeof opts.labels?.isInternal !== "boolean" || typeof opts.labels?.isSynthetic !== "boolean") throw new Error("labels (server-decided isInternal and isSynthetic booleans are required)");
    ctx = buildScrubContext({ ...opts, ownHosts: [win.location.host, ...(opts.ownHosts ?? [])] });
  } catch (e) {
    return noopHandle(`config-invalid: ${e instanceof Error ? e.message : "unknown"}`);
  }

  // Storage mode (R1). Memory-only when consent says so OR an existing disclosed id is used.
  const storage = consent.storage === STORAGE_NONE || disclosedId !== null ? STORAGE_NONE : STORAGE_FULL;
  const memoryOnly = storage === STORAGE_NONE;
  // Person processing: full mode = identified_only (as before); memory-only = never, except the
  // R1 NARROWED disclosed id, which keeps person processing ON with no person properties.
  const personProcessing = !memoryOnly || disclosedId !== null;
  let suppressedIdentity = 0;

  // Labels (§5, §12.12): server labels OR fleet markers OR a label persisted from an earlier
  // marker. Sticky-true; `?internal=0` clears the internal one. Memory-only mode neither reads
  // nor writes the stored label: labels live for this page load only.
  const marker = labelMarkers(href, win.navigator?.userAgent);
  const stored = memoryOnly ? { internal: false, synthetic: false } : readStoredLabels(win);
  const labels = {
    internal: opts.labels?.isInternal === true || marker.internal === true || (stored.internal && marker.internal !== false),
    synthetic: opts.labels?.isSynthetic === true || marker.synthetic || stored.synthetic,
  };
  const persistLabels = () => { if (!memoryOnly) writeStoredLabels(win, labels); };
  persistLabels();

  const platform = opts.platform ?? "web";
  const siteAreaFor = (tpl) => {
    const v = typeof opts.siteArea === "function" ? opts.siteArea(tpl) : opts.siteArea;
    return SITE_AREAS.includes(v) ? v : null;
  };
  const required = (tpl) => {
    const r = { app: ctx.app, env: "production", platform, app_version: opts.appVersion, site_area: siteAreaFor(tpl), is_internal: labels.internal, is_synthetic: labels.synthetic };
    return r;
  };
  const reqErr = checkRequired({ ...required(templatePath(ctx, win.location.pathname)), site_area: "app" });
  if (reqErr) return noopHandle(`config-invalid: required property ${reqErr}`);

  const state = { started: false, revoked: false };
  const liveOnNoSend = () => { try { return isNoSendPath(ctx, win.location.pathname) || new URL(String(win.location.href)).searchParams.get("notrack") === "1"; } catch { return true; } };
  const revoke = () => {
    state.revoked = true;
    // posthog-js persists an opt-out to localStorage/cookie, so memory-only mode does not call it:
    // the transport gate and before_send already refuse everything once `revoked` is set.
    if (state.started && !memoryOnly) { try { posthog.opt_out_capturing(); } catch { /* already out */ } }
  };

  const beforeSend = (cr) => {
    if (!cr || state.revoked) return null;
    if (typeof cr.event !== "string" || !EVENT_NAME_RE.test(cr.event) || SERVER_ONLY_EVENTS.includes(cr.event)) return null;
    let liveHref;
    try { liveHref = String(win.location.href); } catch { return null; }
    // ?notrack=1 reached by SPA navigation is the same hard opt-out as on load (§5).
    try { if (new URL(liveHref).searchParams.get("notrack") === "1") { revoke(); return null; } } catch { return null; }
    // Labels upgrade on any route (a walk may enter ?preview=1 by navigation); never downgrade.
    const m = labelMarkers(liveHref, win.navigator?.userAgent);
    if ((m.synthetic && !labels.synthetic) || (m.internal === true && !labels.internal)) {
      labels.synthetic = labels.synthetic || m.synthetic;
      labels.internal = labels.internal || m.internal === true;
      persistLabels();
    }
    // Memory-only: no person writes of any kind leave (identity events, $set / $set_once).
    if (memoryOnly && (cr.event === "$identify" || cr.event === "$create_alias" || cr.event === "$groupidentify" || cr.event === "$set" || cr.event === "$set_once")) return null;
    if (cr.event === "$snapshot" || cr.event === "$exception" || cr.event === "$autocapture" || cr.event === "$rageclick" || cr.event === "$dead_click") return null;
    let livePath;
    try { livePath = win.location.pathname; } catch { return null; }
    if (isNoSendPath(ctx, livePath)) return null;
    const selfHost = win.location.host;
    const ev = scrubProperties(ctx, cr.properties, { kind: "event", selfHost });
    if (ev.noSend) return null;
    const tpl = typeof ev.props.$pathname === "string" ? ev.props.$pathname : templatePath(ctx, livePath);
    const req = required(tpl);
    if (req.site_area === null) return null; // a route the app did not classify sends nothing
    for (const k of REQUIRED_KEYS) delete ev.props[k];
    Object.assign(ev.props, req);
    ev.props.has_click_id = ev.hasClickId;
    if (ev.unregistered) ev.props.utm_unregistered = true; else delete ev.props.utm_unregistered;
    const out = { ...cr, properties: ev.props };
    if (memoryOnly) {
      // No person properties at all (R1 / R1 NARROWED), whatever the SDK attached.
      delete out.$set; delete out.$set_once; delete out.properties.$set; delete out.properties.$set_once;
      out.properties.$process_person_profile = personProcessing;
      if (disclosedId !== null) out.properties.distinct_id = disclosedId;
      return out;
    }
    for (const key of ["$set", "$set_once"]) {
      if (cr[key] && typeof cr[key] === "object") out[key] = scrubProperties(ctx, cr[key], { kind: "person", selfHost }).props;
    }
    return out;
  };

  const registerLabels = () => {
    posthog.register({ app: ctx.app, env: "production", platform, app_version: opts.appVersion, is_internal: labels.internal, is_synthetic: labels.synthetic });
  };

  const start = () => {
    if (state.started || state.revoked) return;
    state.started = true;
    // Send-time check for every analytics request, queued and retried ones included: nothing
    // leaves after revocation, and nothing leaves WHILE the page is on a no-send path (a batch
    // flushed there would carry that page's URL in the browser's Referer header).
    addTransportGate({ apiHost: opts.apiHost ?? "/ingest", allow: () => !state.revoked && !liveOnNoSend() });
    const storageConfig = memoryOnly
      ? {
        // R1: nothing on the device. `disable_persistence` makes posthog-js keep its state in
        // memory (per-load distinct id); `persistence:'memory'` covers the session store too.
        persistence: "memory",
        disable_persistence: true,
        person_profiles: personProcessing ? "always" : "never",
        ...(disclosedId !== null ? { bootstrap: { distinctID: disclosedId, isIdentifiedID: true } } : {}),
      }
      : { persistence: opts.persistence ?? "localStorage+cookie", person_profiles: "identified_only" };
    if (memoryOnly) enableNoClientStorage();
    duringInit(() => posthog.init(opts.token, {
      api_host: opts.apiHost ?? "/ingest",
      ui_host: "https://us.posthog.com",
      defaults: "2026-08-30",
      autocapture: false,
      capture_pageview: "history_change",
      capture_pageleave: true,
      advanced_disable_flags: true,
      disable_session_recording: true,
      disable_surveys: true,
      disable_product_tours: true,
      disable_conversations: true,
      disable_web_experiments: true,
      disable_external_dependency_loading: true,
      capture_dead_clicks: false,
      capture_heatmaps: false,
      capture_exceptions: false,
      capture_performance: false,
      rageclick: false,
      // posthog-js >= defaults 2026-01-30 marks localhost visitors as internal by creating a
      // person profile; labels are this module's job (§5), so the SDK heuristic is off.
      internal_or_test_user_hostname: null,
      ...storageConfig,
      before_send: beforeSend,
      loaded: () => registerLabels(),
    }));
    registerLabels();
  };

  // Route-transition hook on EVERY history change (push, replace, Back/Forward), query-only ones
  // included: `?notrack=1` seen at any transition revokes for the rest of the page (sticky), and a
  // load that began on a no-send path starts on the first sendable one.
  const onRoute = () => {
    if (state.revoked) return;
    try {
      if (new URL(String(win.location.href)).searchParams.get("notrack") === "1") { revoke(); return; }
      if (!state.started && !isNoSendPath(ctx, win.location.pathname)) start();
    } catch { /* stay idle */ }
  };
  if (deps.posthog === undefined) pageInitialized = true;
  for (const fn of ["pushState", "replaceState"]) {
    const orig = win.history[fn];
    win.history[fn] = function patched(...args) { const r = orig.apply(this, args); onRoute(); return r; };
  }
  win.addEventListener("popstate", onRoute);
  win.addEventListener("hashchange", onRoute);
  if (isNoSendPath(ctx, win.location.pathname)) {
    /* deferred: onRoute starts it */
  } else {
    start();
  }

  const handle = {
    started: true,
    reason: state.started ? "started" : "deferred-on-no-send-path",
    /** 'full' or 'no-client-storage' (R1). */
    storage,
    /** Why consent chose this mode (decideConsent reason). */
    consentReason: consent.reason,
    isStarted: () => state.started && !state.revoked,
    /** identify / alias / group / setPersonProperties / signOut calls refused because the page is memory-only. */
    suppressedIdentityCalls: () => suppressedIdentity,
    /** Not supported in any mode (no app needs them yet); memory-only counts the call. */
    alias() { if (memoryOnly) suppressedIdentity += 1; return false; },
    group() { if (memoryOnly) suppressedIdentity += 1; return false; },
    /** Capture an app event. Properties are scrubbed by before_send like everything else. */
    capture(event, properties = {}) {
      if (!state.started || state.revoked || typeof event !== "string" || !EVENT_NAME_RE.test(event) || event.startsWith("$") || SERVER_ONLY_EVENTS.includes(event)) return false;
      posthog.capture(event, callerProps(properties));
      return true;
    },
    /** Identify with the canonical `<app>:<kind>:<id>` (§4, §12.10). Never an email. */
    identify(distinctId, personProperties = {}) {
      if (memoryOnly) { suppressedIdentity += 1; return false; }
      if (!state.started || state.revoked || !distinctIdPasses(ctx.app, distinctId)) return false;
      const p = scrubProperties(ctx, personProperties, { kind: "person" }).props;
      posthog.identify(distinctId, p);
      return true;
    },
    setPersonProperties(personProperties) {
      if (memoryOnly) { suppressedIdentity += 1; return false; }
      if (!state.started || state.revoked) return false;
      posthog.setPersonProperties(scrubProperties(ctx, personProperties, { kind: "person" }).props);
      return true;
    },
    /** The ONLY path to posthog.reset() (§4, §12.10): an explicit sign-out. Labels re-registered. */
    signOut() {
      // Memory-only ids are per-load and never identified, so there is nothing to reset.
      if (memoryOnly) { suppressedIdentity += 1; return false; }
      if (!state.started || state.revoked) return false;
      posthog.reset();
      registerLabels();
      return true;
    },
    /** Consent withdrawn: nothing further leaves (before_send drops all), SDK opted out. */
    revokeConsent() {
      state.revoked = true;
      // The transport gate now denies every analytics request, queued and retried ones included.
      revoke();
      return true;
    },
    /** TEST HARNESS ONLY (one jsdom window runs many SDK instances): stop this page's storage
     *  shield. Never call it from an app; the shield is meant to last the page's life. */
    releaseStorageShieldForTests() { releaseStorageShieldForTests(); return true; },
  };
  return Object.freeze(handle);
}

/** Exposed for lane tests: the URL scrub with this app's config. */
export function scrubUrlForTest(opts, url, selfHost) {
  return scrubUrl(buildScrubContext(opts), url, selfHost);
}
