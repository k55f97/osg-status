#!/usr/bin/env node
/**
 * Guard for the check regions in uptime.config.ts.
 *
 *   node scripts/check-messpunkt.mjs [path/to/uptime.config.ts]
 *
 * Why: without `checkProxyFallback: true` a failing Durable Object is published
 * as "service down", and a push to main deploys at once.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import ts from 'typescript'

export const WEUR_IDS = ['website', 'api_health', 'api_ready', 'mcp']
// Cloudflare DurableObjectLocationHint
const HINTS = ['wnam', 'enam', 'sam', 'weur', 'eeur', 'apac', 'oc', 'afr', 'me']

export function loadMonitors(source) {
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021 },
  }).outputText
  const mod = { exports: {} }
  new Function('module', 'exports', 'require', js)(mod, mod.exports, () => ({}))
  return mod.exports.workerConfig.monitors
}

export function check(monitors) {
  const found = []
  const proxied = monitors.filter((m) => m.checkProxy !== undefined)
  if (proxied.length === 0) found.push('EMPTY: no monitor with checkProxy')
  for (const id of WEUR_IDS) {
    const hits = monitors.filter((m) => m.id === id)
    if (hits.length !== 1) found.push(`ID ${id}: expected once, found ${hits.length}`)
    else if (hits[0].checkProxy !== 'worker://weur')
      found.push(`REGION ${id}: ${hits[0].checkProxy} instead of worker://weur`)
  }
  for (const m of proxied) {
    if (!HINTS.some((h) => m.checkProxy === `worker://${h}`))
      found.push(`HINT ${m.id}: ${m.checkProxy}`)
    if (m.checkProxyFallback !== true) found.push(`FALLBACK ${m.id}: must be true`)
  }
  return found
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const path = process.argv[2] ?? fileURLToPath(new URL('../uptime.config.ts', import.meta.url))
  const monitors = loadMonitors(readFileSync(path, 'utf-8'))
  const found = check(monitors)
  for (const f of found) console.log(`RED ${f}`)
  console.log(`check-messpunkt: monitors=${monitors.length} violations=${found.length}`)
  process.exit(found.length ? 1 : 0)
}
