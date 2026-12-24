/**
 * Hanging check proxies must neither silence the run nor raise a false alarm.
 * Drives the real Worker.scheduled; only D1, the Durable Object namespace,
 * fetch and the clock are replaced.
 *
 *   node scripts/test/messpunkt-haenger.mjs     (needs `npm ci` in / and worker/)
 */
import { build } from 'esbuild'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

// Node 22 lacks these, the Workers runtime has them.
Uint8Array.prototype.toHex ??= function () {
  return Buffer.from(this).toString('hex')
}
Uint8Array.fromHex ??= (hex) => new Uint8Array(Buffer.from(hex, 'hex'))

const dir = mkdtempSync(join(tmpdir(), 'messpunkt-'))
const stub = join(dir, 'cf.mjs')
writeFileSync(stub, 'export class DurableObject {}\n')
const out = join(dir, 'worker.mjs')
await build({
  entryPoints: [fileURLToPath(new URL('../../worker/src/index.ts', import.meta.url))],
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  mainFields: ['module', 'main'],
  outfile: out,
  alias: { 'cloudflare:workers': stub },
  external: ['cloudflare:sockets'],
  logLevel: 'warning',
})
const worker = (await import(pathToFileURL(out).href)).default

const IDS = ['website', 'api_health', 'api_ready', 'mcp', 'website_enam']
const never = () => new Promise(() => {})
const say = console.log
console.log = console.error = () => {}

let world
const realNow = Date.now.bind(Date)
let skew = 0
Date.now = () => realNow() + skew

globalThis.fetch = (input, init = {}) => {
  const url = String(input)
  if (url.includes('/cdn-cgi/trace')) return Promise.resolve(new Response('colo=BOM\n'))
  if (url.includes('pushover.net')) {
    world.alerts.push(new URLSearchParams(init.body).get('title'))
    return Promise.resolve(new Response('{}'))
  }
  if (world.targetHangs) {
    return new Promise((_, reject) =>
      init.signal?.addEventListener('abort', () =>
        reject(Object.assign(new Error('aborted'), { name: 'AbortError' }))
      )
    )
  }
  return Promise.resolve(new Response('', { status: world.status(url) }))
}

function newWorld({ dead = [], killHangs = false, targetHangs = false, down = () => false }) {
  const w = {
    alerts: [],
    kills: [],
    state: null,
    targetHangs,
    status: (url) => (down(url) ? 503 : url.endsWith('/mcp') ? 401 : 200),
  }
  w.env = {
    PUSHOVER_TOKEN: 'test',
    PUSHOVER_USER: 'test',
    UPTIMEFLARE_D1: {
      prepare: (sql) => ({
        bind: (_key, value) => ({
          first: async () => (w.state ? { value: w.state } : null),
          run: async () => {
            if (sql.startsWith('INSERT')) w.state = value
          },
        }),
      }),
    },
    REMOTE_CHECKER_DO: {
      idFromName: (name) => name,
      get: (id) => ({
        getLocationAndStatus: (monitor) => {
          if (dead.includes(id)) return never()
          const up = !down(monitor.target)
          return Promise.resolve({
            location: 'AMS',
            status: { ping: 5, up, err: up ? '' : 'Expected codes, Got: 503' },
          })
        },
        kill: () => {
          w.kills.push(id)
          return killHangs ? never() : Promise.reject(new Error('killed'))
        },
      }),
    },
  }
  return w
}

/** One cron run; fails after 30 s instead of hanging with the worker. */
async function run(w) {
  world = w
  const t = realNow()
  let timer
  await Promise.race([
    worker.scheduled({}, w.env, {}),
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('run still not finished after 30 s')), 30000)
    }),
  ]).finally(() => clearTimeout(timer))
  const state = w.state && JSON.parse(w.state)
  const loc = {}
  const open = []
  for (const id of IDS) {
    loc[id] = state?.latency[id]?.loc.v.at(-1)
    if (state?.incident[id]?.end.at(-1) === null) open.push(id)
  }
  return { s: (realNow() - t) / 1000, loc, open }
}

/** Two runs exactly one cron interval (180 s) apart, so the grace period is met. */
async function twoRuns(w) {
  const start = realNow()
  skew = 0
  const first = await run(w)
  skew = 180000 - (realNow() - start)
  const second = await run(w)
  return [first, second]
}

let cases = 0
let failed = 0
async function scenario(name, body) {
  cases++
  const problems = []
  const expect = (ok, what) => ok || problems.push(what)
  let note = ''
  try {
    note = await body(expect)
  } catch (e) {
    problems.push(e.message)
  }
  skew = 0
  if (problems.length) failed++
  say(`${problems.length ? 'FAIL' : 'OK '} ${name} ${note ?? ''} ${problems.join('; ')}`)
}

const down = (w) => w.alerts.filter((a) => a.endsWith('DOWN')).length
const all = (r, colo) => IDS.every((id) => r.loc[id] === colo)

await scenario('one proxy hangs, real 503 elsewhere', async (expect) => {
  const w = newWorld({ dead: ['website'], down: (u) => u.endsWith('/health') })
  const [a, b] = await twoRuns(w)
  expect(a.s >= 11 && a.s < 14 && b.s < 14, `duration ${a.s}/${b.s}`)
  expect(b.loc.website === 'BOM', `website measured from ${b.loc.website}`)
  expect(
    IDS.slice(1).every((id) => b.loc[id] === 'AMS'),
    'others not from their proxy'
  )
  expect(b.open.join() === 'api_health', `open incidents ${b.open}`)
  expect(down(w) === 1 && w.alerts[0].includes('API DOWN'), `alerts ${w.alerts}`)
  expect(w.kills.length === 10, `kill tried ${w.kills.length}/10`)
  return `${a.s}s ${b.s}s`
})

await scenario('all five hang, targets healthy', async (expect) => {
  const w = newWorld({ dead: IDS })
  const r = await run(w)
  expect(r.s < 14, `duration ${r.s}`)
  expect(all(r, 'BOM'), 'not all measured locally')
  expect(r.open.length === 0 && w.alerts.length === 0, `false alarm ${w.alerts}`)
  expect(w.kills.length === 5, `kill tried ${w.kills.length}/5`)
  return `${r.s}s`
})

await scenario('all five hang, real 503 everywhere', async (expect) => {
  const w = newWorld({ dead: IDS, down: () => true })
  const [a, b] = await twoRuns(w)
  expect(a.s < 14 && b.s < 14, `duration ${a.s}/${b.s}`)
  expect(b.open.length === 5, `open incidents ${b.open}`)
  expect(down(w) === 5, `DOWN alerts ${down(w)}/5`)
  return `${a.s}s ${b.s}s`
})

await scenario('all five hang, targets hang too (worst case)', async (expect) => {
  const w = newWorld({ dead: IDS, targetHangs: true })
  const r = await run(w)
  expect(r.s >= 21 && r.s < 25, `duration ${r.s}`)
  expect(r.open.length === 5, `open incidents ${r.open}`)
  return `${r.s}s of 180s`
})

await scenario('kill() hangs, proxy healthy', async (expect) => {
  const w = newWorld({ killHangs: true })
  const r = await run(w)
  expect(r.s < 3, `duration ${r.s}`)
  expect(all(r, 'AMS'), 'result of the proxy lost')
  return `${r.s}s`
})

await scenario('kill() and proxy hang', async (expect) => {
  const w = newWorld({ dead: IDS, killHangs: true })
  const r = await run(w)
  expect(r.s < 14, `duration ${r.s}`)
  expect(all(r, 'BOM') && w.kills.length === 5, `kills ${w.kills.length}`)
  return `${r.s}s`
})

say(`messpunkt-haenger: cases=${cases} failed=${failed}`)
process.exit(failed ? 1 : 0)
