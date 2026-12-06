# analytics-capture — the lane-facing capture contract (v1.1.0)

**Version line (lanes' sync comments name this):** `CAPTURE_VERSION 1.1.0` — skylark-site commit
`<sha set at push>`. 1.1.0 adds the R1 `no-client-storage` mode (unknown country starts capture
with no client storage instead of refusing), `existingDisclosedId`, and the storage test kit.

Source of truth: skylark-site `src/lib/analytics-capture/`. Binding standard:
`docs/analytics/portfolio-analytics-standard.md` (§12-§13 override earlier sections). Tests:
skylark-site `src/lib/__tests__/analytics-capture-{browser,storage,server,minor-gated}.test.ts`.

## Pinned SDKs (§12.19 "the pinned SDK version")

| package | version | why pinned |
|---|---|---|
| `posthog-js` | **1.457.11** | `defaults: '2026-08-30'` exists from this line; captures `fetch` at module load (why `transport-gate.mjs` must load first); its retry queue does not re-check consent |
| `posthog-node` | **6.7.0** | `captureImmediate`, per-event `uuid`, `disableGeoip`, `fetch` seam |

Install exactly these (`--save-exact`). Upgrading either one = re-run the three skylark-site test
files against the new version first.

Vendor facts measured on these versions (standard §12.19): posthog-node 6.7.0 posts to
`/i/v1/analytics/events` and sends `$process_person_profile` as the capture option
`options.process_person_profile`; it logs, rather than rejects, a failed delivery.
posthog-js 1.457.11 with `defaults >= 2026-01-30` marks `localhost` / `127.0.0.1` visitors as
internal by creating a person profile (`internal_or_test_user_hostname`) — the module sets it to
`null`; `opt_out_capturing()` does not drop sends already queued; the published bundle is minified,
so SDK internals have no stable names.

**Import order (load-bearing):** import this folder's `browser.mjs` before
anything else imports `posthog-js`. It imports `transport-gate.mjs` and `storage-shield.mjs`
first (the shield must see posthog-js's load-time localStorage probe). The gate wraps `fetch`,
XHR and `sendBeacon` for the analytics host only; posthog-js captures `fetch` at load, so if
posthog-js loads first the gate cannot see its fetch path. `transportGateInstalled()` tells a lane
smoke test the wrappers exist; it cannot tell whether posthog-js loaded first.

## Adopt (vendor by copy)

1. Copy the WHOLE folder to your repo (e.g. `src/lib/analytics-capture/`). Do not edit the copy; changes go to skylark-site and are re-copied. Every file names its source path and `CAPTURE_VERSION` (`scrub.mjs`).
2. `npm i --save-exact posthog-js@1.457.11 posthog-node@6.7.0` (only the one(s) your client class uses).
3. Browser: call `initAnalytics(config)` once from `instrumentation-client.ts` with your app's config (below). Server: one module-scope `createServerCapture(config)`; `await capture(...)`; `await shutdown()` at exit.
4. Write your config from the registry (`src/data/analytics-taxonomy.json`): every route as a template, no-send pages, query additions with schemas, campaigns, property schemas.
5. Add a lane test with `test-kit.mjs`: run the three `FIXTURES` shapes against YOUR routes and secrets with `expectNoLeaks`, plus one deliberately leaky config that must go red.

The folder is the unit: files import each other, their SDK, and node/web builtins — nothing else.
`test-kit.mjs` is test-only.

## Static sites (no package.json, no npm build)

Use the prebuilt single-file ES module `dist/analytics-browser.bundle.mjs` (entry `static-site.mjs`
+ browser.mjs + transport-gate.mjs + storage-shield.mjs + scrub.mjs + posthog-js 1.457.11; the
static entry defaults `apiHost` to `https://us.i.posthog.com` and REFUSES `/ingest`, which no
static host answers), built by skylark-site
`scripts/build-analytics-browser-bundle.mjs`; its header names CAPTURE_VERSION, the posthog-js
and esbuild versions and the sha256 of each source). Copy that ONE file into the site (do not edit
it) and load it as a module, sending direct to PostHog (no `/ingest` on a static host, R10):

```html
<script type="module">
  import { initAnalytics } from "/assets/analytics-browser.bundle.mjs";
  initAnalytics({
    app: "antebellum-twitter", token: "phc_…", projectId: 454749, env: "production",
    apiHost: "https://us.i.posthog.com", appVersion: "<build or commit id>", siteArea: "marketing",
    pathTemplates: ["/", "/day/:date"], labels: { isInternal: false, isSynthetic: false },
    consent: { country: null, granted: null, mode: "opt-in-eu" }, // no server country: R1
  });
</script>
```

With no server country the bundle runs `no-client-storage` for every visitor (below). The bundle
exports everything `browser.mjs` exports. skylark-site proves it in
`src/lib/__tests__/analytics-capture-storage.test.ts` (the bundle loaded in jsdom: capture works,
zero storage writes; and `--check` says the committed bundle equals a fresh build). Rebuild:
`node scripts/build-analytics-browser-bundle.mjs`; verify: `--check` (0 MATCH, 3 STALE, 4 UNREAD;
it compares a fresh build with the file on disk AND with its git index copy, so stage the rebuilt
bundle). Not proven here: that a browser loads the file from a real static host (jsdom only).

## Browser: `initAnalytics(config, deps?)` → handle

Config: `app` (roster id), `token` (`phc_…`), `projectId` (454749 / 541050 / 552850 only),
`env` (must be `"production"`), `apiHost` (`"/ingest"` default; `"https://us.i.posthog.com"` for
static sites), `appVersion` (build sha), `platform` (`web`), `siteArea` (a value or
`(templatedPath) => value`; a route with no area sends nothing), `pathTemplates`, `noSendPaths`,
`queryAllowlist` (`{key: schema}`), `campaigns` (`{utm_source: [...], ref: [...], ...}`),
`properties` / `personProperties` (`{name: schema}`), `consent`, `labels` (REQUIRED:
`{isInternal, isSynthetic}` booleans decided by your server, §12.12), `persistence`.

**Not certified here (owed):** that `token` belongs to `projectId`. The module checks both shapes
and the project allowlist, but cannot see which project a capture token was minted for; the
registry (Wave 0) must hold the project→token map and lanes copy the token from it.

Refuses (returns `started:false` + `reason`, never calls `posthog.init`, stores nothing):
not production · `navigator.webdriver` · `?notrack=1` · an explicit refusal (opted out, GPC / DNT
where honoured, `granted:false`; an UNKNOWN country is not a refusal since 1.1.0, see the table
below) · invalid config (including
labels missing, an app property named `title` / `token` / `distinct_id` / a required or derived
name, a `utm_*` key in `queryAllowlist`). `?notrack=1` seen at ANY later history transition
(push, replace, Back/Forward, hash; query-only changes included) stops the handle for the rest of
the page (same as `revokeConsent()`).

**Consent and storage (§12.4, §13.4, orchestrator ruling R1 + R1 NARROWED in skylark-site
`tmp/an2/orchestrator-rulings.md`; since v1.1.0).** `consent = {country, granted, mode, honorGpc,
honorDnt, optedOut}`. `country` comes from the SERVER (`CF-IPCountry` or a local IP→country
lookup), never from the timezone; a static site, or a Render service that never sees a country
header, passes `country: null`. Placeholder codes (`XX`, `T1`, `ZZ`, `A1`, `A2`, `O1`, `AP`, `EU`,
…) = unknown, and so is anything that is not an officially assigned ISO 3166-1 alpha-2 code
(`UK`, `AA`, a typo): a bad country can only ever reach `no-client-storage`, never `full`. One
init per page: a second `initAnalytics` call returns `already-initialized` (posthog-js would keep
the first client's identity and config). R1 reads §13.4's "unknown = not consented" as **"unknown = no storage", not "no
capture"**.

| country (from the server) | `granted` | `mode` | result |
|---|---|---|---|
| any | any | any | **refused** if `optedOut`, GPC (`honorGpc`), DNT (`honorDnt`), `?notrack=1`, webdriver, or `granted:false` |
| any | any | `'no-client-storage'` (registry `consent_mode`) | `no-client-storage` (a grant cannot upgrade it) |
| any (unknown included) | `true` (explicit stored consent) | `opt-in-eu` / `opt-in-all` | `full` |
| unknown / placeholder | not `true` | `opt-in-eu` / `opt-in-all` | `no-client-storage` |
| EU/EEA/UK/CH | not `true` | `opt-in-eu` | `no-client-storage` (never full) |
| any known | not `true` | `opt-in-all` | `no-client-storage` |
| known, outside EU/EEA/UK/CH | not `true` | `opt-in-eu` (default) | `full` |

`handle.storage` says which; `handle.consentReason` says why. An unknown `mode` is refused.

- **`full`**: as before — `persistence` (`localStorage+cookie` default, or `memory`),
  `person_profiles:'identified_only'`, `identify` allowed, labels persisted in localStorage.
- **`no-client-storage`**: posthog-js gets `persistence:'memory'` + `disable_persistence:true`
  (the lane's `persistence` is ignored) and `person_profiles:'never'`; every event carries
  `$process_person_profile:false`; `$identify` / `$create_alias` / `$groupidentify` / `$set` /
  `$set_once` and every `$set` bag are dropped in `before_send`; `identify`, `alias`, `group`,
  `setPersonProperties` and `signOut` return `false` and are COUNTED
  (`handle.suppressedIdentityCalls()`); `revokeConsent()` does not call `opt_out_capturing()`
  (posthog-js would persist the opt-out) — the transport gate and `before_send` refuse instead.
  Labels (`?internal=1`, `?synthetic=`, `?preview=1`, …) live in memory for that page load only:
  no localStorage read, write or removal. posthog-js itself still touches storage with that
  config (a `__mplssupport__` probe at module load, a `test` probe and `ph_*` removals during
  init, and `_postHogToolbarParams` if a URL hash carries `__posthog=`), and no option stops it,
  so `storage-shield.mjs` (loaded before posthog-js, like the transport gate) routes those SDK
  keys to an in-memory overlay and drops `ph_*` / `__ph*` / `dmn_chk_*` cookie assignments for
  the page's life; the app's own keys are untouched. Reads fall through to real storage unless the
  page wrote or removed that key, so a visitor's SAVED opt-out (`__ph_opt_in_out_<token>`, from an
  earlier full-mode revoke) still stops capture in memory mode. **Proven on posthog-js 1.457.11 in jsdom: zero
  `setItem` / `removeItem` / `clear` on localStorage and sessionStorage and zero `document.cookie`
  assignments after init + pageview + capture + identify attempt + SPA navigation + unload**
  (probe writes count). Blind to IndexedDB / Cache Storage (the module's config uses neither).
- **By design, `no-client-storage` loses returning-visitor identity:** the distinct id is new on
  every page load, so retention, returning-visitor and cross-page-load funnels cannot be read for
  these visitors. Counts of events and pageviews within one load are what it gives.
- **R1 NARROWED — an app's EXISTING disclosed random id.** Only apps named in
  `DISCLOSED_ID_APPS` (`browser.mjs`: `urban-beaver` → `ub_id`, `dreamflyer` → `df_id`) may pass
  `existingDisclosedId: {key, value}` (`value` = the id the app ALREADY stores and discloses,
  `[A-Za-z0-9_-]{8,128}`; the module never reads or writes the app's storage for it). Then: the
  mode is forced to `no-client-storage` (posthog-js writes no cookie or storage), the id is
  bootstrapped as distinct id `<app>:<key>:<value>` (§4's `<app>:<kind>:<id>` form, e.g.
  `urban-beaver:ub_id:Rb7x…`) on every event, person processing is ON
  (`$process_person_profile:true`), and there are still NO person properties, no identify, no
  new id. A wrong key, another app, or a malformed value is `config-invalid`. Until David's board
  card decides whether those ids stay, this is status quo.

What a lane passes: `consent: {country: <server country or null>, granted: <stored consent or
null>, mode: <'opt-in-eu' | 'opt-in-all' | 'no-client-storage' from the registry>, honorGpc,
honorDnt}`; plus `existingDisclosedId` only if named above. Any privacy-page text that says "no
analytics" or "no cookies" gets a claims pass in the same ship (R1).

SDK config set by the module (not overridable): `defaults:'2026-08-30'`, `autocapture:false`,
`capture_pageview:'history_change'`, `capture_pageleave:true`, `person_profiles` (above),
`advanced_disable_flags:true`, `ui_host:'https://us.posthog.com'`, replay / surveys / product
tours / conversations / web experiments / heatmaps / dead clicks / exceptions / performance off,
`disable_external_dependency_loading:true`.

**`before_send` on every event:**
- `$current_url`, `$referrer`, `$initial_*`, `$session_entry_*`, `$prev_pageview_*` → origin +
  template + allowed query, no fragment. An unmatched path is sent as `/:unmatched`.
- external referrer → its origin only (`https://news.example.org/`).
- query: `utm_*`, `ref`, `src` only if REGISTERED (or `utm_campaign` = `<app>-<yyyymmdd>-<n>`),
  else dropped + `utm_unregistered:true`; click ids (`gclid`, `fbclid`, `msclkid`, …) dropped +
  `has_click_id`; your `queryAllowlist` keys only when the value passes its schema.
- `$title` and posthog-js's own `title` copy dropped; caller-set `$` keys (except `$current_url`,
  `$pathname`, `$referrer`), identity fields and derived fields (`has_click_id`, `utm_unregistered`,
  `has_campaign`) dropped — only the module derives those; `purchase` / `refund_issued` /
  `subscription_changed` are server-only and refused; any property without a builtin rule or a registered schema dropped; a value
  failing its schema dropped (never truncated). String schemas must carry a pattern and maxLength;
  any string with `@` or a 7+ digit run fails.
- required properties (§2) and labels STAMPED from module state on every event — so the first
  `$pageview` carries `is_internal` / `is_synthetic` whatever order the SDK registers in.
- no-send: checked against the live location AND the event's own URL on every event (SPA
  navigation, Back/Forward). A load that starts on a no-send path does not init the SDK until the
  first transition to a sendable path. The transport gate also refuses every analytics request
  WHILE the page is on a no-send path, so a batch still queued when a visitor reaches one is LOST
  rather than sent with that page's URL in the browser's `Referer` header.
- person updates (`$set` / `$set_once`, top-level and inside `properties`) carry ONLY your
  registered `personProperties` plus the templated `$initial_*` / `$session_entry_*` URL, path,
  host and registered-campaign fields — never an SDK transport builtin such as `token`; required/label keys are not person properties (§4: readers filter
  the EVENT property).

**Labels (§5, §12.12).** Re-evaluated on every event (a walk that reaches `?preview=1` by
navigation is labelled from then on; labels only ever go false→true within a page). `is_internal` = server label OR `?internal=1` (persisted in
`localStorage.skylark_analytics_labels`; `?internal=0` clears it). `is_synthetic` = server label OR
`?synthetic=`, `?preview=1`, `?ref=agent-verify`, a `-proof`/`-agent` campaign, a
`SkylarkProbe/` / `SkylarkPersona/` user agent (persisted the same way).

Handle: `capture(event, props)`, `identify('<app>:<kind>:<id>', personProps)` (refuses email or
unprefixed ids), `setPersonProperties`, `signOut()` (the ONLY `reset()`; labels re-registered),
`revokeConsent()` (opt out; the transport gate then refuses every request to the analytics host,
queued and retried sends included, answering them locally with 200 so the SDK stops retrying). Governed browser fetches are sent with
`redirect: "error"`, so a 307/308 on your `/ingest` route cannot re-send a body unseen.

## Server: `createServerCapture(config, deps?)`

Config: `app`, `token`, `projectId`, `host` (`https://us.i.posthog.com` only), `env`
(`"production"`), `appVersion`, `platform` (`server` | `job`), `pathTemplates`, `ownHosts`,
`noSendPaths`, `properties`, `campaigns`, `isOptedOut(distinctId)` (REQUIRED server-visible
opt-out, read LAST before each send; anything but `false`, a throw included = not sent).
Properties named like the money fields (`amount`, `amount_usd`, `currency`, …) are refused here.

A caller's `$current_url` is judged before the scrub: a relative URL resolves against
`ownHosts[0]` (none configured, or unparsable = refused), `notrack=1` = refused, a no-send path =
refused.

One network attempt per send: `fetchRetryCount: 0` and `redirect: "error"`. The provider's
redelivery is the retry; the deterministic uuid makes it the same event. A gap remains between the
opt-out read and that attempt (SDK preparation and encoding).

`capture({event, distinctId, personless, provider, eventId, occurredAt, properties, siteArea, labels})`
→ `{sent, reason, uuid}`. `distinctId` must be `<app>:<kind>:<id>`. `labels` is required
(`labelsFromHeaders(req.headers, {isInternal})` builds it). Every event: same scrub, required
properties, `$geoip_disable:true`, no `$ip`, `$process_person_profile:false` when `personless`, on
`platform:'job'`, and for `<app>:anon:*` / `<app>:job:*` ids; an event whose `$current_url` is a
no-send path is refused;
`uuid` = UUIDv5(`<app>:<provider>:<eventId>:<event>`) under the fixed
`CAPTURE_UUID_NAMESPACE` (the event name is in the seed because one provider event can produce two
outputs, §12.14). There is no in-process dedup (a redelivery after a failed attempt must be able
to send); PostHog sees the same uuid either way. Pass the PROVIDER's event time as `occurredAt` so
a redelivery is the same row. `sent:true` means submitted and awaited: posthog-node 6.7.0 logs a
failed delivery rather than rejecting, so arrival is proven from PostHog, not from this result.
Generic `capture` refuses `purchase` / `refund_issued` and drops money properties
(`subscription_changed` carries state only, §13.9).

`purchase({distinctId, provider: 'stripe'|'revenuecat', transactionId, occurredAt, amount,
currency, amountUsd, isFirstPurchase, billingReason: 'first'|'renewal'|'upgrade'|'other', plan?,
isTrial?, labels})` — one per collected charge, uuid seeded on the transaction id; refuses a
non-positive amount and `isFirstPurchase` disagreeing with `billingReason`. Provider ids keep long
digit runs (`transaction_id` only). `refund({..., transactionId, refundId, ...})` emits
`refund_issued` carrying the charge's `transaction_id`, uuid seeded on the provider's REFUND id
(two partial refunds = two events). `shutdown()` — await it on short handlers.

## bank-see: the minor-gated contract (§12.2, §13.2) — SERVER-SIDE ONLY

SMALLEST CONTRACT (granted by the orchestrator after Codex round 2, 2026-12-05): **bank-see sends
NO browser PostHog traffic at all.** No posthog-js, no `/ingest` route. Two review rounds each found
a way for a browser send to outlive the eligibility check that allowed it; the browser path was
deleted rather than patched a third time. `createMinorGatedBrowser()` still exists only as a name
that refuses (`MINOR_BROWSER_REFUSAL`), so wiring it fails loudly.

- **Capture** happens in bank-see's own route handlers, server-side, with
  `createMinorGatedServerCapture({token, projectId, host, env, appVersion, enums, isEligible})`
  from `minor-gated-server.mjs`. The browser's only part is the app request it already makes to
  its own API (no `sendBeacon`, no analytics endpoint).
- **One read, one capture, no queue, no retry.** Each `capture()` makes exactly one
  `isEligible(distinctId)` read — stored age 13-18 AND not opted out, decided by bank-see's ONE
  function — immediately before its single network request (`fetchRetryCount: 0`,
  `redirect: "error"`). Not eligible, a throw, or a failed request: the event is DROPPED and
  counted (`drops()`). Remaining window, stated: between that read and the bytes reaching PostHog.
- **§13.2 allowlist on the FINAL property set**, after every field the shared helper and the SDK
  add: required properties, `$geoip_disable`, `mission_id` / `lesson_id` / `category_id` (enums of
  bank-see's catalogue, so a learner-typed slug never passes), `step`, `outcome`, `share_kind`.
  Nothing else (no `$lib`, no `has_click_id`, no URL). No `purchase` / `refund_issued`.
- **Under-13 wipe:** `wipeMinorBrowserState(window)` deletes any `ph_*` / `__ph_*` storage and
  cookies an older build left (host and parent-domain scopes); `forgetCookieHeaders(cookieHeader,
  host)` gives `/api/user/forget` the `Set-Cookie` lines for both scopes. Deleting the person in
  PostHog needs the admin client and is not in this module.

Not a defence against: code that calls posthog-js / posthog-node directly; an `isEligible` that
answers wrongly; data ingested before a revocation.

## The `/ingest` proxy (lane-owned)

A bare Next `rewrites()` entry forwards EVERY request header to PostHog, including your app's
session `Cookie` and a `Referer` that can carry a token-bearing page URL (sendBeacon and XHR use
the page's referrer policy; only posthog-js's fetch path sets `strict-origin`). Use a route handler
that forwards only `ingestProxyHeaders(request.headers)` (from `server.mjs`), or set
`Referrer-Policy: strict-origin` site-wide and strip `cookie` in the rewrite layer. bank-see's
route: none — bank-see has no `/ingest` (server-side capture only).

## Test kit (`test-kit.mjs`)

**What the kit does NOT see:** headers the browser adds itself (`Cookie`, `Referer`,
`User-Agent`) — jsdom's request objects are intercepted before they exist; a real-browser check
(Playwright) is needed for those. The proxy's upstream request. Requests made by code outside the
SDK. Anything sent from a Web Worker. DOM resources removed before `settle()`.

`installBrowserRecorder(window)` BEFORE importing posthog-js (it captures `fetch` at load):
records fetch / XHR / sendBeacon and DOM-injected resources, decodes gzip / base64 / `data=`
bodies, answers locally (nothing reaches the network). `createFetchRecorder()` for posthog-node.
`findLeaks(requests, {secrets})` / `expectNoLeaks(...)` search URL, decoded URL, headers and every
body form, plus every string value parsed out of JSON bodies (a secret with a quote is escaped on
the wire), plus an email detector; a run that saw fewer than `minCaptureRequests` capture requests
whose body DECODED into events is VACUOUS and `expectNoLeaks` throws. Each recorded request carries
`pagePath` (where the page was when it left); `requestsFromNoSendPages(requests, isNoSend)` must
be empty. `FIXTURES`: quickbite join token + coordinates,
better-reads Back into `/b/*`, agentic-news credential routes + `/shared/story/<token>`, each with
a correct and a deliberately leaky config. `runBrowserFixture(fixture, {initAnalytics, config})`.
`flushByUnload(window)` sends what the SDK is batching (via its own unload path).

**Storage (R1, since 1.1.0):** `installStorageRecorder(window)` (BEFORE importing the capture
module) records every `setItem` / `removeItem` / `clear` on localStorage and sessionStorage and
every `document.cookie` assignment; `expectNoStorageWrites(rec)` throws on any write (probe writes
included) or a non-empty store. `STORAGE_FIXTURE` is a static site with no country and a labelled
visit: its `config` must write nothing, its `leakyConfig` (a known US visitor = full mode) must go
red. Run the storage tests in their OWN test file, full-mode tests last: an SDK instance from an
earlier test in the same jsdom window keeps writing storage after its test ends, and a full-mode
`revokeConsent()` persists an opt-out. Call `handle.releaseStorageShieldForTests()` in `afterEach`.

Test harness rules learned building this (skylark-site's tests follow them): inline posthog-js in
vitest (`test.server.deps.inline: ['posthog-js']`) so `vi.resetModules()` gives a fresh SDK per
test; import the capture module BEFORE `posthog-js`; in `afterEach` flush, then revoke every handle
the test created (an earlier test's SDK otherwise keeps capturing once `beforeEach` clears the
storage its opt-out lived in), then uninstall the recorder.
