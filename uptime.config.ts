// OpenShopGraph public status page configuration (UptimeFlare)
// Governance: PUBLIC page — component states + uptime only.
// No internal IPs/ports, vendor names, SHAs, quotas or percentages here.

// Don't edit this line
import { MaintenanceConfig, PageConfig, WorkerConfig } from './types/config'

// CANONICAL HOST: openshopgraph.com
//
// openshopgraph.org and api.openshopgraph.org are redirects to the .com
// hostnames and nothing else (measured 2026-08-17):
//   https://openshopgraph.org/en/          301 -> https://openshopgraph.com/en/
//   https://api.openshopgraph.org/<path>   308 -> https://api.openshopgraph.com/<path>
// Every target and every visitor-facing link below therefore names .com. The
// .org names stay alive as redirects so existing references keep working; they
// are simply not what this page should measure or point at.
const pageConfig: PageConfig = {
  title: 'OpenShopGraph Status',
  // Same icon the main site serves at /favicon.svg
  // (replaces the UptimeFlare default favicon.png, now deleted).
  favicon: '/favicon.svg',
  links: [{ link: 'https://openshopgraph.com', label: 'openshopgraph.com', highlight: true }],
  // Chrome/copy only — swaps the default "made with UptimeFlare" line for
  // one matching openshopgraph.com's footer tone ("Verified data, not
  // ads."). Monitor semantics below are untouched.
  customFooter:
    '<p class="osg-footer">Verified data, not ads. Independent status page for <a href="https://openshopgraph.com" target="_blank" rel="noopener">openshopgraph.com</a> — powered by <a href="https://github.com/lyc8503/UptimeFlare" target="_blank" rel="noopener">UptimeFlare</a>.</p>',
}

const workerConfig: WorkerConfig = {
  // Reduce D1 write frequency (free-tier friendly); checks run every 3
  // minutes since 2026-09-01 (deploy.tf cron, see comment there).
  kvWriteCooldownMinutes: 3,
  //
  // TARGET RULE: point every monitor at the address that actually serves the
  // response — never at a redirect to it, never at a path the service does not
  // serve. Two distinct traps, both measured 2026-08-17:
  //
  // 1. REDIRECTS. Until this change all five monitors named .org, so each check
  //    was two requests, not one. monitor.ts:313 calls fetch() without a
  //    `redirect` option, and the Workers default is `redirect: 'follow'` — so
  //    the hop is followed silently and `response.status` is the FINAL 200. The
  //    redirect is therefore invisible in the recorded state: it never showed
  //    up as a status, only as latency. Cost, 3 runs each, curl -L:
  //      openshopgraph.org/en/        0.430 s, 2 TLS connects
  //      openshopgraph.com/en/        0.198 s, 1 TLS connect
  //      api.openshopgraph.org/health 0.544 s, 2 TLS connects
  //      api.openshopgraph.com/health 0.223 s, 1 TLS connect
  //    Every response time this page has ever published was roughly DOUBLE the
  //    service's own, because it timed the redirect too. And because both hops
  //    collapse into one status, "the redirect broke" and "the origin broke"
  //    were the same red bar with no way to tell them apart.
  //
  // 2. WRONG PATH. api.openshopgraph.com/ returns 404 on the bare root — only
  //    /health, /ready and /mcp are served. A monitor aimed at the API root
  //    would sit at a permanent, meaningless red. No monitor here does that;
  //    the entries below name explicit paths on purpose. Do not "simplify" one
  //    to the bare host.
  //
  // Verified for each target below before it was written in (curl, no -L, so
  // the first response is the one shown):
  //   https://openshopgraph.com/en/          200  (superseded by /__health
  //                                                below, 2026-09-01)
  //   https://openshopgraph.com/__health     200
  //   https://api.openshopgraph.com/health   200
  //   https://api.openshopgraph.com/ready    200
  //   https://api.openshopgraph.com/mcp      405  (within expectedCodes)
  monitors: [
    {
      id: 'website',
      name: 'Website',
      method: 'GET',
      // Was 'https://openshopgraph.com/en/' until 2026-09-01. That target is
      // the full SSR page (frontend-v2 worker/src/index.ts): locale
      // negotiation, shop-listing queries, templating — the most expensive
      // path the worker serves, hit twice a minute by this monitor alone.
      // Switched to /__health, an existing operational endpoint in the same
      // worker (src/index.ts:2964, function health()) that proves "worker
      // is up and D1 is reachable" without rendering a page: it runs 1-2
      // small COUNT queries (measured 2026-09-01 via curl:
      // rows_total 3090, category_rows_total 1 sink, 176 rows) instead of
      // building shop-listing HTML. Not zero-DB, but not a page render
      // either. Verified 2026-09-01: curl -I -> 200, curl body ->
      // {"sinks":1,"rows_total":3090,"category_rows_total":176,...}.
      // If it ever returns non-2xx (D1 vacuum tripped, e.g. 0 rows) that is
      // itself a real outage signal, same as the page would have been.
      target: 'https://openshopgraph.com/__health',
      tooltip: 'Public website worker (lightweight health check, no full page render)',
      statusPageLink: 'https://openshopgraph.com',
      expectedCodes: [200],
      timeout: 10000,
      headers: { 'User-Agent': 'OSG-StatusCheck/1.0 (UptimeFlare)' },
      checkProxy: 'worker://weur',
      checkProxyFallback: true,
    },
    {
      id: 'api_health',
      name: 'API',
      method: 'GET',
      target: 'https://api.openshopgraph.com/health',
      tooltip: 'Public API health endpoint',
      expectedCodes: [200],
      timeout: 10000,
      headers: { 'User-Agent': 'OSG-StatusCheck/1.0 (UptimeFlare)' },
      checkProxy: 'worker://weur',
      checkProxyFallback: true,
    },
    {
      id: 'api_ready',
      name: 'API Readiness',
      method: 'GET',
      target: 'https://api.openshopgraph.com/ready',
      // Different question than api_health above: /health says "the process
      // is alive", /ready says "I can serve real requests" — it runs a real
      // DB query (repos.shops.count()) and fails closed with 503+reason if
      // that query fails. Same expectedCodes semantics as api_health: only
      // 200 passes, 503 (or any other code) counts as down. Verified against
      // worker/src/monitor.ts:getStatus (this file's own check function,
      // unmodified) with a local test target: 200 -> up:true, 503 -> up:false
      // with err "Expected codes: [200], Got: 503". Before this entry, /ready
      // had no caller at all — no readinessProbe, no compose check, no
      // monitoring script, just an OpenAPI doc line.
      tooltip: 'Public API readiness (DB reachable), separate from /health',
      expectedCodes: [200],
      timeout: 10000,
      headers: { 'User-Agent': 'OSG-StatusCheck/1.0 (UptimeFlare)' },
      checkProxy: 'worker://weur',
      checkProxyFallback: true,
    },
    {
      id: 'mcp',
      name: 'AI Agent Interface (MCP)',
      method: 'GET',
      target: 'https://api.openshopgraph.com/mcp',
      tooltip: 'MCP endpoint reachability (auth required, 401 = alive)',
      // Endpoint requires auth; a 401 proves the service is up and routing.
      expectedCodes: [200, 401, 405, 406],
      timeout: 10000,
      headers: { 'User-Agent': 'OSG-StatusCheck/1.0 (UptimeFlare)' },
      checkProxy: 'worker://weur',
      checkProxyFallback: true,
    },
    // NOTE (internal, not a leak — this comment is only in the repo):
    // Enrichment worker / database / deploy pipeline have no public endpoints.
    // They stay on the internal admin view (public-admin behind Cloudflare
    // Access) fed by the Mini collectors. If a stable tunnel hostname for
    // Mini health is created later, add it here as an HTTP monitor.

    // ---------------------------------------------------------------------
    // CHECK REGIONS: the four monitors above run from western Europe
    // ('worker://weur'), website_enam below from eastern North America.
    //
    // Why: measured 2026-07-31 from the live compacted state, 456 of 456
    // latency samples (152 per monitor, the 12h window) carried loc "LHR".
    // Without `checkProxy` a check runs in whatever colo the cron worker was
    // scheduled in, and since early November 2026 that colo rotates (31 colos
    // seen), so no colo collected enough samples for a latency verdict.
    // Pinning the region gives each latency series one vantage point. 'weur'
    // is a location hint, not a pin: it applies when the Durable Object (one
    // per monitor id) is first created, and `loc` records the colo that
    // really answered. website_enam stays the second view on the website.
    //
    // How it works (doMonitor in worker/src/monitor.ts): `checkProxy` is ONE
    // value per monitor, not a list. A second region therefore means one
    // extra monitor entry, not an extra field.
    //   'worker://<hint>'  -> REMOTE_CHECKER_DO with a DurableObjectLocationHint:
    //                         wnam | enam | sam | weur | eeur | apac | oc | afr | me
    //   'globalping://...' -> Globalping probes instead of a Cloudflare DO
    //
    // `checkProxyFallback: true` is MANDATORY here, not cosmetic. Without it
    // monitor.ts records a failure of the PROBE as `up: false` with
    // "Unknown check proxy error" — a probe outage would be published as a
    // service outage (fail-closed on the wrong axis). With it, monitor.ts
    // re-checks the target locally and the run is reported from the local
    // colo, so the page never claims a region it did not actually measure.
    // A 'worker://' proxy that does not answer within 12 s counts as failed.
    // scripts/check-messpunkt.mjs (CI) holds regions and fallback in place.
    //
    // Load: count the RPC calls, not the checks. monitor.ts makes TWO calls on
    // the DO stub per check, `getLocationAndStatus()` and then `kill()`, each
    // billed as one request. Cron is `*/3 * * * *` (deploy.tf), so one monitor
    // with `checkProxy` costs 2 x 480 = 960 DO requests/day, five cost 4,800.
    // Free plan caps per day: 100,000 requests and 13,000 GB-s duration. A
    // check that runs into its 10 s timeout every time would put all five at
    // about 3,200 GB-s/day (128 MB each, ~10.5 s per check).
    {
      id: 'website_enam',
      name: 'Website (North America)',
      method: 'GET',
      // Same swap and same reasoning as the 'website' monitor above
      // (2026-09-01): /__health instead of /en/ — worker+D1 reachability
      // without a full page render, verified 200 from this vantage point's
      // origin the same day.
      target: 'https://openshopgraph.com/__health',
      tooltip: 'Public website worker, checked from a North American vantage point (lightweight health check)',
      statusPageLink: 'https://openshopgraph.com',
      expectedCodes: [200],
      timeout: 10000,
      headers: { 'User-Agent': 'OSG-StatusCheck/1.0 (UptimeFlare)' },
      checkProxy: 'worker://enam',
      // See above — never remove this without removing checkProxy too.
      checkProxyFallback: true,
    },
    // Further regions (apac, …) stay OFF. Same shape, one entry each, fallback
    // always true.
    // ---------------------------------------------------------------------
  ],
  notification: {
    // ALERT CHANNEL — Pushover, wired in worker/src/pushover.ts.
    //
    // `webhook` stays UNSET here on purpose and is not a gap: the upstream
    // webhook path (worker/src/util.ts:83) reads its credentials out of THIS
    // committed object, and this repository is public, so a Pushover app token
    // and user key cannot live here. The fork sends the identical formatted
    // message from Worker SECRET bindings instead (PUSHOVER_TOKEN /
    // PUSHOVER_USER, see worker/src/index.ts Env and deploy.tf).
    //
    // Everything below still applies to it: it is dispatched by the same
    // `formatAndNotify`, so skipNotificationIds, maintenance windows and the
    // grace period gate Pushover exactly as they gated the webhook.
    //
    // If the secrets are not set, the channel is FAIL-CLOSED AND LOUD: every
    // dropped alert logs `[ALERT-CHANNEL-BROKEN] … missing Worker secret(s) …`
    // as an error, so an outage nobody could be told about is itself visible.
    timeZone: 'Europe/Berlin',
    // Avoid flapping alerts: notify only after 3 consecutive failed checks.
    gracePeriod: 3,
  },
}

// No scheduled maintenances currently.
const maintenances: MaintenanceConfig[] = []

// Don't edit this line
export { pageConfig, workerConfig, maintenances }
