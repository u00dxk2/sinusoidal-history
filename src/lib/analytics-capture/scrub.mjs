// analytics-capture/scrub.mjs — the shared scrub core of the portfolio capture modules.
//
// SYNC: vendored by copy. Source of truth: skylark-site `src/lib/analytics-capture/scrub.mjs`,
// CAPTURE_VERSION below. Lanes copy the WHOLE `analytics-capture/` folder and never edit a copy;
// a change is made in skylark-site and re-copied. Files in this folder import only each other,
// their SDK peer (posthog-js / posthog-node) and node/web builtins.
//
// Contract: docs/analytics/portfolio-analytics-standard.md §2, §5, §6, §12.3, §12.12, §13.3
// (README.md in this folder is the lane-facing summary). Pure functions, no I/O, no globals.
//
// Posture: FAIL-CLOSED. A value that fails its schema is DROPPED, never truncated (§12.3). An
// unknown path is sent as the literal family `/:unmatched`, never as itself. A URL that does not
// parse is dropped. A property this module does not know is dropped.

export const CAPTURE_VERSION = "1.1.0";

/** Projects a capture token may be bound to (§12.1). Drift-tested against
 *  skylark-site scripts/lib/posthog-account.mjs ALLOWED_PROJECT_IDS. UT 458228 is never allowed. */
export const ALLOWED_PROJECT_IDS = Object.freeze([454749, 541050, 552850]);

export const PLATFORMS = Object.freeze(["web", "web-app", "ios", "android", "server", "job", "extension"]);
export const SITE_AREAS = Object.freeze(["marketing", "app", "email", "share", "embed", "ops"]);

/** Ad click ids: never sent; a boolean `has_click_id` is (§12.3). Covers every click-id key
 *  posthog-js extracts as a campaign param, plus the common ones it does not. */
export const CLICK_ID_KEYS = Object.freeze([
  "gclid", "gad_source", "gclsrc", "dclid", "gbraid", "wbraid", "fbclid", "msclkid", "twclid",
  "li_fat_id", "igshid", "ttclid", "rdt_cid", "epik", "qclid", "sccid", "irclid", "_kx",
  "mc_cid", "mc_eid", "yclid", "_gl",
]);

/** Campaign keys whose VALUES must be registered (§13.3). */
export const CAMPAIGN_KEYS = Object.freeze(["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ref", "src"]);

/** Query keys consumed as labels / opt-outs, never forwarded. */
export const MARKER_KEYS = Object.freeze(["synthetic", "preview", "internal", "notrack"]);

const APP_RE = /^[a-z][a-z0-9-]{1,40}$/;
const SAFE_TOKEN_RE = /^[a-z0-9][a-z0-9._-]{0,63}$/;
const DIGIT_RUN_RE = /\d{7,}/;
const HOST_RE = /^[a-z0-9.-]{1,253}(:\d{1,5})?$/;

// ---------------------------------------------------------------------------------------------
// Value schemas (§12.3: every allowed property has one; a failing value is dropped).
//   { enum: [...] } | { type: 'string', pattern: RegExp, maxLength } | { type: 'number', min, max }
//   { type: 'integer', min, max } | { type: 'boolean' }
// A string schema MUST carry a pattern: free text is never allowed (§3).

export function checkSchema(schema) {
  if (!schema || typeof schema !== "object") return "schema missing";
  if (Array.isArray(schema.enum)) {
    if (schema.enum.length === 0) return "empty enum";
    for (const v of schema.enum) if (!["string", "number", "boolean"].includes(typeof v)) return "enum value not scalar";
    return null;
  }
  if (schema.type === "string") {
    if (!(schema.pattern instanceof RegExp)) return "string schema needs a RegExp pattern (no free text)";
    if (schema.pattern.flags.includes("g") || schema.pattern.flags.includes("y")) return "pattern must not be global/sticky";
    if (!Number.isInteger(schema.maxLength) || schema.maxLength < 1 || schema.maxLength > 200) return "string schema needs maxLength 1..200";
    return null;
  }
  if (schema.type === "number" || schema.type === "integer" || schema.type === "boolean") return null;
  return "unknown schema type";
}

/** True when `value` passes `schema`. */
export function valuePasses(schema, value) {
  if (!schema) return false;
  if (Array.isArray(schema.enum)) return schema.enum.includes(value);
  switch (schema.type) {
    case "string":
      return typeof value === "string" && value.length >= 1 && value.length <= schema.maxLength &&
        schema.pattern.test(value) && (schema.allowDigitRuns === true || !DIGIT_RUN_RE.test(value)) && !value.includes("@");
    case "number":
    case "integer":
      if (typeof value !== "number" || !Number.isFinite(value)) return false;
      if (schema.type === "integer" && !Number.isInteger(value)) return false;
      if (typeof schema.min === "number" && value < schema.min) return false;
      if (typeof schema.max === "number" && value > schema.max) return false;
      return true;
    case "boolean":
      return typeof value === "boolean";
    default:
      return false;
  }
}

// ---------------------------------------------------------------------------------------------
// Path templates (§6, §12.3). Syntax: literal segments, `:name` = exactly one segment,
// a final `*` = any remainder. Output is the template text itself.

export function compileTemplate(template) {
  if (typeof template !== "string" || !template.startsWith("/")) throw new Error(`path template must start with "/": ${String(template)}`);
  const segs = template.split("/").filter(Boolean);
  segs.forEach((s, i) => {
    if (s === "*" && i !== segs.length - 1) throw new Error(`"*" only as the last segment: ${template}`);
    if (s !== "*" && !s.startsWith(":") && !/^[A-Za-z0-9._~-]+$/.test(s)) throw new Error(`bad literal segment "${s}" in ${template}`);
  });
  const literals = segs.filter((s) => s !== "*" && !s.startsWith(":")).length;
  return { template: segs.length ? "/" + segs.join("/") : "/", segs, literals, rest: segs[segs.length - 1] === "*" };
}

function normalizePath(pathname) {
  let p = typeof pathname === "string" ? pathname : "";
  if (!p.startsWith("/")) p = "/" + p;
  p = p.replace(/\/{2,}/g, "/");
  if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
  return p;
}

/** The template a pathname matches (most literal segments wins), or null. */
export function matchTemplate(compiled, pathname) {
  const parts = normalizePath(pathname).split("/").filter(Boolean);
  let best = null;
  for (const t of compiled) {
    const fixed = t.rest ? t.segs.length - 1 : t.segs.length;
    if (t.rest ? parts.length < fixed : parts.length !== fixed) continue;
    let ok = true;
    for (let i = 0; i < fixed; i++) {
      const s = t.segs[i];
      if (s.startsWith(":")) { if (!parts[i]) { ok = false; break; } continue; }
      if (s !== parts[i]) { ok = false; break; }
    }
    if (!ok) continue;
    if (!best || t.literals > best.literals || (t.literals === best.literals && !t.rest && best.rest)) best = t;
  }
  return best;
}

export const UNMATCHED_PATH = "/:unmatched";

export function templatePath(ctx, pathname) {
  const m = matchTemplate(ctx.templates, pathname);
  return m ? m.template : UNMATCHED_PATH;
}

export function isNoSendPath(ctx, pathname) {
  return matchTemplate(ctx.noSend, pathname) !== null;
}

// ---------------------------------------------------------------------------------------------
// Config → context. Throws on an invalid config (callers turn the throw into a refusal).

/**
 * @param {object} cfg
 * @param {string} cfg.app            roster id
 * @param {string[]} cfg.pathTemplates every route the app serves, as templates ("/" is implicit)
 * @param {string[]} [cfg.noSendPaths] templates where nothing is ever sent
 * @param {Record<string, object>} [cfg.queryAllowlist] extra query key -> value schema
 * @param {Record<string, string[]>} [cfg.campaigns] registered values per CAMPAIGN_KEYS key
 * @param {Record<string, object>} [cfg.properties] event property -> value schema
 * @param {Record<string, object>} [cfg.personProperties] person property -> value schema
 * @param {string[]} [cfg.ownHosts] hosts treated as same-site for referrers
 */
export function buildScrubContext(cfg) {
  if (!cfg || typeof cfg !== "object") throw new Error("config missing");
  if (!APP_RE.test(cfg.app ?? "")) throw new Error("app must be a roster id (lowercase, dashes)");
  const templates = ["/", ...(cfg.pathTemplates ?? [])].map(compileTemplate);
  const noSend = (cfg.noSendPaths ?? []).map(compileTemplate);
  const queryAllowlist = {};
  for (const [k, schema] of Object.entries(cfg.queryAllowlist ?? {})) {
    if (CLICK_ID_KEYS.includes(k) || CAMPAIGN_KEYS.includes(k) || MARKER_KEYS.includes(k) || k.startsWith("utm_")) throw new Error(`query key ${k} is handled by the module, not the allow-list`);
    const err = checkSchema(schema);
    if (err) throw new Error(`query key ${k}: ${err}`);
    queryAllowlist[k] = schema;
  }
  const campaigns = {};
  for (const [k, vals] of Object.entries(cfg.campaigns ?? {})) {
    if (!CAMPAIGN_KEYS.includes(k)) throw new Error(`campaigns key ${k} is not a campaign key`);
    if (!Array.isArray(vals)) throw new Error(`campaigns.${k} must be an array`);
    for (const v of vals) if (typeof v !== "string" || !SAFE_TOKEN_RE.test(v) || DIGIT_RUN_RE.test(v)) throw new Error(`campaigns.${k} value not registrable: ${String(v)}`);
    campaigns[k] = new Set(vals);
  }
  const properties = {};
  for (const [k, schema] of Object.entries(cfg.properties ?? {})) {
    if (!/^[a-z][a-z0-9_]{0,63}$/.test(k)) throw new Error(`property name ${k} is not snake_case`);
    if (RESERVED_PROPS.includes(k) || isCampaignShapedName(k)) throw new Error(`property name ${k} is reserved (SDK-added, module-derived or campaign-shaped)`);
    const err = checkSchema(schema);
    if (err) throw new Error(`property ${k}: ${err}`);
    properties[k] = schema;
  }
  const personProperties = {};
  for (const [k, schema] of Object.entries(cfg.personProperties ?? {})) {
    if (!/^[a-z][a-z0-9_]{0,63}$/.test(k)) throw new Error(`person property name ${k} is not snake_case`);
    if (RESERVED_PROPS.includes(k) || isCampaignShapedName(k)) throw new Error(`person property name ${k} is reserved (SDK-added, module-derived or campaign-shaped)`);
    const err = checkSchema(schema);
    if (err) throw new Error(`person property ${k}: ${err}`);
    personProperties[k] = schema;
  }
  const ownHosts = new Set((cfg.ownHosts ?? []).map((h) => String(h).toLowerCase()));
  return { app: cfg.app, templates, noSend, queryAllowlist, campaigns, properties, personProperties, ownHosts };
}

// ---------------------------------------------------------------------------------------------
// Campaign values (§13.3).

/** @returns {string|null} the value when registered, else null (caller marks utm_unregistered). */
export function campaignValue(ctx, key, value) {
  if (typeof value !== "string" || value.length === 0) return null;
  const v = value.trim().toLowerCase();
  const reg = ctx.campaigns[key];
  if (reg && reg.has(v)) return v;
  if (key === "utm_campaign" && new RegExp(`^${ctx.app}-\\d{8}-\\d{1,4}$`).test(v)) return v;
  return null;
}

// ---------------------------------------------------------------------------------------------
// URLs.

/**
 * Scrub one URL. Same-site: origin + template + allowed query, no fragment. External: origin + "/".
 * @returns {{url: string|null, path: string|null, external: boolean, noSend: boolean, hasClickId: boolean, unregistered: boolean}}
 */
export function scrubUrl(ctx, raw, selfHost) {
  const out = { url: null, path: null, external: false, noSend: false, hasClickId: false, unregistered: false };
  if (typeof raw !== "string" || raw.length === 0 || raw === "$direct") return out;
  let u;
  try { u = new URL(raw, selfHost ? `https://${selfHost}` : undefined); } catch { return out; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return out;
  const host = u.host.toLowerCase();
  if (!HOST_RE.test(host)) return out;
  const same = (selfHost && host === String(selfHost).toLowerCase()) || ctx.ownHosts.has(host);
  if (!same) {
    out.external = true;
    out.url = `${u.protocol}//${host}/`;
    return out;
  }
  out.noSend = isNoSendPath(ctx, u.pathname);
  const path = templatePath(ctx, u.pathname);
  out.path = path;
  const q = new URLSearchParams();
  for (const [k, v] of u.searchParams) {
    if (CLICK_ID_KEYS.includes(k)) { out.hasClickId = true; continue; }
    if (MARKER_KEYS.includes(k)) continue;
    if (CAMPAIGN_KEYS.includes(k)) {
      const ok = campaignValue(ctx, k, v);
      if (ok === null) { out.unregistered = true; continue; }
      q.append(k, ok);
      continue;
    }
    const schema = ctx.queryAllowlist[k];
    if (schema && valuePasses(schema, v)) q.append(k, v);
  }
  const qs = q.toString();
  out.url = `${u.protocol}//${host}${path}${qs ? `?${qs}` : ""}`;
  return out;
}

// ---------------------------------------------------------------------------------------------
// Properties.

/** posthog SDK builtins kept as-is when their value is a scalar that passes the generic check.
 *  Pinned to the SDK versions in README.md; a new builtin is dropped until it is added here. */
export const BUILTIN_PASS = Object.freeze([
  "token", "distinct_id", "$device_id", "$user_id", "$anon_distinct_id", "$session_id", "$window_id", "$pageview_id",
  "$insert_id", "$time", "$sent_at", "$lib", "$lib_version", "$lib_version__major", "$lib_version__minor", "$lib_version__patch", "$lib_custom_api_host", "$lib_rate_limit_remaining_tokens",
  "$os", "$os_name", "$os_version", "$browser", "$browser_version", "$browser_language", "$browser_language_prefix",
  "$device", "$device_type", "$screen_height", "$screen_width", "$viewport_height", "$viewport_width",
  "$timezone", "$timezone_offset", "$raw_user_agent", "$is_identified", "$process_person_profile",
  "$configured_session_timeout_ms", "$session_entry_host", "$recording_status", "$replay_script_config",
  "$geoip_disable", "$prev_pageview_duration", "$prev_pageview_last_scroll", "$prev_pageview_last_scroll_percentage",
  "$prev_pageview_max_scroll", "$prev_pageview_max_scroll_percentage", "$prev_pageview_last_content", "$prev_pageview_last_content_percentage",
  "$prev_pageview_max_content", "$prev_pageview_max_content_percentage", "$prev_pageview_id",
  "$dead_clicks_enabled_server_side", "$web_vitals_enabled_server_side", "$exception_capture_enabled_server_side",
  "$autocapture_disabled_server_side", "$console_log_recording_enabled_server_side", "$session_recording_canvas_recording",
  "$feature_flag_request_id", "$had_persisted_distinct_id", "$is_first_pageview", "$sdk_debug_retry_queue_size",
  "$groups", "$set_once_initial", "$cookieless_mode", "$opt_in", "$referrer_source",
  "$browser_type", "$timezone_fallback", "$session_entry_referring_domain",
]);

/** Builtins that carry a URL or path and are re-written through the template + query rules. */
export const URL_PROPS = Object.freeze(["$current_url", "$referrer", "$initial_current_url", "$initial_referrer", "$session_entry_url", "$session_entry_referrer", "$prev_pageview_url", "$external_click_url"]);
export const PATH_PROPS = Object.freeze(["$pathname", "$initial_pathname", "$session_entry_pathname", "$prev_pageview_pathname"]);
export const HOST_PROPS = Object.freeze(["$host", "$referring_domain", "$initial_referring_domain", "$initial_host", "$session_entry_referring_domain", "$session_entry_host"]);

/** The required properties (§2), stamped on every event from trusted module state. */
export const REQUIRED_KEYS = Object.freeze(["app", "env", "platform", "app_version", "ota_update_id", "site_area", "is_internal", "is_synthetic"]);

export const DERIVED_KEYS = Object.freeze(["has_click_id", "utm_unregistered", "has_campaign"]);

/** Names an app may not register: SDK-added (`title` is posthog-js's pageview copy of
 *  document.title), module-derived, or identity fields the module owns. */
export const RESERVED_PROPS = Object.freeze(["title", "token", "distinct_id", "has_click_id", "utm_unregistered", "has_campaign", ...["app", "env", "platform", "app_version", "ota_update_id", "site_area", "is_internal", "is_synthetic"]]);

const CALLER_URL_KEYS = Object.freeze(["$current_url", "$pathname", "$referrer"]);

/** Campaign values travel only through the §13.3 rule, so no app property may be named like one
 *  (`utm_*`, `ref`, `src`) or like a click id. A stated name rule, not a value matcher. */
export function isCampaignShapedName(k) {
  return k.startsWith("utm_") || CAMPAIGN_KEYS.includes(k) || CLICK_ID_KEYS.includes(k);
}

/** Strip what a CALLER may never set on an event: `$` keys, identity fields, required and
 *  derived properties (all set by the module or the SDK). */
export function callerProps(props) {
  const out = {};
  for (const [k, v] of Object.entries(props ?? {})) {
    // A caller may pass the three URL builtins (a server-side page view needs them); they are
    // templated by the scrub like any SDK-added URL. Every other `$` key is the SDK's.
    if ((k.startsWith("$") && !CALLER_URL_KEYS.includes(k)) || RESERVED_PROPS.includes(k)) continue;
    out[k] = v;
  }
  return out;
}

function genericBuiltinOk(v) {
  if (v === null || typeof v === "boolean") return true;
  if (typeof v === "number") return Number.isFinite(v);
  if (typeof v === "string") return v.length <= 512 && !v.includes("@");
  return false;
}

function campaignPropKey(k) {
  const bare = k.startsWith("$initial_") ? k.slice("$initial_".length) : k.startsWith("$session_entry_") ? k.slice("$session_entry_".length) : k;
  return { bare, prefix: k.slice(0, k.length - bare.length) };
}

/**
 * Scrub a property bag. `kind` = "event" | "person".
 * @returns {{props: object, hasClickId: boolean, unregistered: boolean, noSend: boolean, dropped: string[]}}
 */
export function scrubProperties(ctx, props, { kind = "event", selfHost = null } = {}) {
  const out = {};
  const dropped = [];
  let hasClickId = false;
  let unregistered = false;
  let noSend = false;
  const appSchemas = kind === "person" ? ctx.personProperties : ctx.properties;
  for (const [k, v] of Object.entries(props ?? {})) {
    if (REQUIRED_KEYS.includes(k)) {
      if (kind === "person") { dropped.push(k); continue; } // labels live on EVENTS (§4: readers filter the event property)
      out[k] = v; continue; // re-stamped from module state by every caller
    }
    if (DERIVED_KEYS.includes(k)) { dropped.push(k); continue; } // only the module derives these
    if (k === "$title" || k === "title" || k === "$ip" || k === "$elements" || k === "$elements_chain" || k === "$el_text") { dropped.push(k); continue; }
    if ((k === "$set" || k === "$set_once") && kind === "event" && v && typeof v === "object" && !Array.isArray(v)) {
      // posthog-js puts setPersonProperties/identify updates INSIDE properties: scrub as person props.
      out[k] = scrubProperties(ctx, v, { kind: "person", selfHost }).props;
      continue;
    }
    const { bare, prefix } = campaignPropKey(k);
    if (CLICK_ID_KEYS.includes(bare)) { hasClickId = hasClickId || (v !== null && v !== undefined && v !== ""); dropped.push(k); continue; }
    if (CAMPAIGN_KEYS.includes(bare) && (prefix === "" || prefix === "$initial_" || prefix === "$session_entry_")) {
      if (v === null || v === undefined) { out[k] = null; continue; }
      const ok = campaignValue(ctx, bare, v);
      if (ok === null) { unregistered = true; dropped.push(k); continue; }
      out[k] = ok;
      continue;
    }
    if (URL_PROPS.includes(k)) {
      if (v === "$direct" || v === null) { out[k] = v; continue; }
      const s = scrubUrl(ctx, v, selfHost);
      if (s.url === null) { dropped.push(k); continue; }
      if (k === "$current_url" && s.noSend) noSend = true;
      hasClickId = hasClickId || (k === "$current_url" && s.hasClickId);
      unregistered = unregistered || (k === "$current_url" && s.unregistered);
      out[k] = s.url;
      continue;
    }
    if (PATH_PROPS.includes(k)) {
      if (typeof v !== "string") { dropped.push(k); continue; }
      if (k === "$pathname" && isNoSendPath(ctx, v)) noSend = true;
      out[k] = templatePath(ctx, v);
      continue;
    }
    if (HOST_PROPS.includes(k)) {
      if (v === "$direct" || (typeof v === "string" && HOST_RE.test(v.toLowerCase()))) out[k] = v;
      else dropped.push(k);
      continue;
    }
    if (BUILTIN_PASS.includes(k)) {
      // Person bags never take SDK transport builtins (`token`, `distinct_id`, …): a person
      // property leaves only if the app registered it, or it is a templated `$initial_*` /
      // `$session_entry_*` URL, path, host or registered-campaign field handled above.
      if (kind === "person") { dropped.push(k); continue; }
      if (genericBuiltinOk(v)) out[k] = v; else dropped.push(k);
      continue;
    }
    const schema = appSchemas[k];
    if (schema && valuePasses(schema, v)) { out[k] = v; continue; }
    dropped.push(k);
  }
  return { props: out, hasClickId, unregistered, noSend, dropped };
}

/** Event names: `object_verb` snake_case, or a PostHog `$` builtin. */
export const EVENT_NAME_RE = /^(\$[a-z][a-z_]{1,40}|[a-z][a-z0-9_]{1,63})$/;

/** distinct ids: `<app>:<kind>:<id>` (§4, §12.10) — no email, no free text. */
export function distinctIdPasses(app, id) {
  if (typeof id !== "string" || id.length > 200 || id.includes("@")) return false;
  return new RegExp(`^${app}:[a-z][a-z_]{0,30}:[A-Za-z0-9._-]{1,128}$`).test(id);
}

/** Synthetic / internal markers from a URL + user agent (§5). */
export function labelMarkers(url, userAgent) {
  const m = { synthetic: false, internal: null };
  try {
    const u = new URL(url);
    const sp = u.searchParams;
    if (sp.has("synthetic") && sp.get("synthetic") !== "0") m.synthetic = true;
    if (sp.get("preview") === "1") m.synthetic = true;
    if (sp.get("ref") === "agent-verify") m.synthetic = true;
    const camp = sp.get("utm_campaign") ?? "";
    if (/-(proof|agent)$/i.test(camp)) m.synthetic = true;
    if (sp.get("internal") === "1") m.internal = true;
    if (sp.get("internal") === "0") m.internal = false;
  } catch { /* unparsable URL: no markers */ }
  if (typeof userAgent === "string" && /(SkylarkProbe|SkylarkPersona)\//.test(userAgent)) m.synthetic = true;
  return m;
}

/** Validate the required-property values (§2). Returns an error string or null. */
export function checkRequired(req) {
  if (!APP_RE.test(req.app ?? "")) return "app";
  if (req.env !== "production") return "env";
  if (!PLATFORMS.includes(req.platform)) return "platform";
  if (typeof req.app_version !== "string" || !/^[A-Za-z0-9._+-]{1,64}$/.test(req.app_version)) return "app_version";
  if ((req.platform === "ios" || req.platform === "android") && (typeof req.ota_update_id !== "string" || !/^([0-9a-f-]{36}|embedded)$/.test(req.ota_update_id))) return "ota_update_id";
  if (!SITE_AREAS.includes(req.site_area)) return "site_area";
  if (typeof req.is_internal !== "boolean") return "is_internal";
  if (typeof req.is_synthetic !== "boolean") return "is_synthetic";
  return null;
}
