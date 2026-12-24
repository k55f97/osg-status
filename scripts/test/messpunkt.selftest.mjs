/** Red proof per kind for scripts/check-messpunkt.mjs, on the real config text. */
import { readFileSync } from 'node:fs'
import { check, loadMonitors } from '../check-messpunkt.mjs'

const real = readFileSync(new URL('../../uptime.config.ts', import.meta.url), 'utf-8')
let cases = 0
let failed = 0

/** Applies `change` to the block of one monitor only. */
function inMonitor(id, change) {
  const start = real.indexOf(`id: '${id}',`)
  const next = real.indexOf("id: '", start + 5)
  const end = next < 0 ? real.length : next
  return real.slice(0, start) + change(real.slice(start, end)) + real.slice(end)
}

function report(ok, name, detail) {
  cases++
  if (!ok) failed++
  console.log(`${ok ? 'OK ' : 'FAIL'} ${name} -> ${detail}`)
}

function expectRed(name, source, code) {
  const changed = source !== real
  const found = changed ? check(loadMonitors(source)) : []
  report(
    found.some((f) => f.startsWith(code)),
    name,
    changed ? found[0] ?? 'green' : 'mutation did not apply'
  )
}

const fallback = /\n *checkProxyFallback: true,/
const proxy = /\n *checkProxy: 'worker:\/\/weur',/
expectRed(
  'fallback removed',
  inMonitor('website', (b) => b.replace(fallback, '')),
  'FALLBACK website'
)
expectRed(
  'fallback false',
  inMonitor('api_health', (b) =>
    b.replace('checkProxyFallback: true', 'checkProxyFallback: false')
  ),
  'FALLBACK api_health'
)
expectRed(
  'proxy removed',
  inMonitor('api_ready', (b) => b.replace(proxy, '')),
  'REGION api_ready'
)
expectRed(
  'enam instead of weur',
  inMonitor('mcp', (b) => b.replace('//weur', '//enam')),
  'REGION mcp'
)
expectRed(
  'typo weu',
  inMonitor('website', (b) => b.replace('//weur', '//weu')),
  'HINT website'
)
expectRed(
  'change reverted',
  real.replace(new RegExp(proxy.source + fallback.source, 'g'), ''),
  'REGION website'
)
expectRed(
  'second region without fallback',
  inMonitor('website_enam', (b) => b.replace(fallback, '')),
  'FALLBACK website_enam'
)
expectRed(
  'second region bad hint',
  inMonitor('website_enam', (b) => b.replace('//enam', '//enma')),
  'HINT website_enam'
)
expectRed('monitor renamed', real.replace("id: 'mcp',", "id: 'mcp2',"), 'ID mcp')
expectRed('empty monitor list', real + '\nworkerConfig.monitors.length = 0\n', 'EMPTY')

const clean = check(loadMonitors(real))
report(clean.length === 0, 'real config', clean[0] ?? 'green')
console.log(`messpunkt.selftest: cases=${cases} failed=${failed}`)
process.exit(failed ? 1 : 0)
