/**
 * A new deploy reaches the installed app without deleting and re-adding it (Decision 90), on every
 * project — run against a real update, not claimed.
 *
 * This spec runs its own server for the built app (dist/), with GitHub Pages' caching headers
 * (max-age=600), and "deploys" a new version by serving a sw.js whose version (and so its cache name)
 * has changed — exactly what a new build does.
 *
 * 1. Back in the foreground: camp is open on the old version when the new one is deployed. Coming back
 *    to the foreground checks for it; it installs in the background and camp shows a small "New climbs
 *    have arrived!" button — nothing reloads by itself. A second tab mid-climb stays exactly where it is
 *    even when the first tab switches to the new version (no reload in the middle of a climb). The tap
 *    reloads once into the new version: only the old "upanyway:" cache is gone, the other app's caches
 *    and keys are untouched, and her save is exactly what it was. Parent mode shows the version.
 * 2. On launch: the app was closed on the old version; opening it again finds the new one and offers
 *    the button (WebKit sometimes leaves it to the launch after that; see the test).
 */
import { createServer, type Server } from 'node:http'
import { readFileSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Page } from '@playwright/test'
import { KEYS } from '../src/storage/keys'
import type { SaveData } from '../src/storage/schema'
import { CLIMB_CANVAS, expect, expectRoute, openGrownups, readSave, richSave, seedSave, tap, test } from './helpers'

/** One private server per device project (the offline spec uses 4191–4194). */
const PORTS: Record<string, number> = { 'ipad-portrait': 4195, 'ipad-landscape': 4196, phone: 4197 }
const portFor = (project: string): number => PORTS[project] ?? 4198
// Both tests use this project's port, so they run one after the other.
test.describe.configure({ mode: 'serial' })
test.use({ baseURL: async ({}, use, testInfo) => use(`http://localhost:${portFor(testInfo.project.name)}/upanyway/`) })

const DIST = fileURLToPath(new URL('../dist/', import.meta.url))
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}

interface DeployServer {
  /** Serve the "next deploy" from now on (a sw.js with a new version). */
  deployNext(): void
  close(): Promise<void>
}

/** dist/ at /upanyway/, like GitHub Pages; deployNext() changes sw.js's version as a new build would. */
async function startServer(port: number): Promise<DeployServer> {
  let next = false
  const server: Server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)
    if (!path.startsWith('/upanyway/')) {
      res.writeHead(404).end()
      return
    }
    let rel = path.slice('/upanyway/'.length)
    if (!rel || rel.endsWith('/')) rel += 'index.html'
    rel = normalize(rel).replace(/^(\.\.[/\\])+/, '')
    const file = join(DIST, rel)
    try {
      if (!statSync(file).isFile()) throw new Error('not a file')
    } catch {
      res.writeHead(404).end()
      return
    }
    let body: Buffer | string = readFileSync(file)
    if (rel === 'sw.js' && next) body = body.toString('utf8').replace(/const VERSION = "([0-9a-f]+)"/, 'const VERSION = "$1next"')
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'max-age=600' })
    res.end(body)
  })
  await new Promise<void>((resolve) => server.listen(port, 'localhost', resolve))
  return {
    deployNext: () => {
      next = true
    },
    close: () => new Promise((resolve) => server.close(() => resolve())),
  }
}

const ourCaches = (page: Page) =>
  page.evaluate(async () => (await caches.keys()).filter((n) => n.startsWith('upanyway:')).sort())
const allCaches = (page: Page) => page.evaluate(async () => (await caches.keys()).sort())

/** Camp on a page whose service worker has taken control (the version running now). */
async function campControlled(page: Page): Promise<void> {
  await page.goto('./#/camp')
  await expectRoute(page, '/camp')
  await expect(page.locator('.camp__tiles')).toBeVisible()
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 30_000 })
}

/** A page-lifetime marker: gone after any reload. */
const mark = (page: Page) => page.evaluate(() => void ((window as unknown as { __mark: number }).__mark = 1))
const marked = (page: Page) => page.evaluate(() => (window as unknown as { __mark?: number }).__mark === 1)

test('back in the foreground: "New climbs have arrived!", never mid-climb, and nothing lost', async ({ page, context }, testInfo) => {
  const server = await startServer(portFor(testInfo.project.name))
  try {
    const save = richSave()
    await seedSave(page, save)
    await campControlled(page)
    // The other app on this origin.
    await page.evaluate(async () => {
      for (const name of ['v1', 'otherapp:precache:1']) await (await caches.open(name)).put(new Request(`/${name.replace(/:/g, '-')}/probe.txt`), new Response(name))
      localStorage.setItem('otherapp:save', '{"theirs":true}')
    })
    const [oldCache] = await ourCaches(page)
    expect(oldCache).toMatch(/^upanyway:precache:[0-9a-f]+$/)
    const update = page.locator('.camp__update')
    await expect(update).toBeHidden()
    await mark(page)

    // A second tab, in the middle of a climb.
    const climbing = await context.newPage()
    await climbing.goto('./#/climb/p01')
    await expect(climbing.locator(CLIMB_CANVAS)).toBeVisible()
    await mark(climbing)
    // Her save as it is now (the climb has started a run on Pitch 1): the update must keep all of it.
    const stored = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null') as unknown, KEYS.save)
    await expect.poll(async () => !!((await stored()) as { pitches?: { p01?: { run?: unknown } } })?.pitches?.p01?.run).toBe(true)
    await expect.poll(async () => JSON.stringify(await readSave(page)) === JSON.stringify(await stored())).toBe(true)
    const before = await readSave(page)

    // Let both tabs' own launch checks finish first, so only coming back to the foreground can find it.
    await climbing.waitForFunction(() => navigator.serviceWorker.ready.then(() => true))
    await page.waitForTimeout(2500)
    // A new deploy; camp's tab comes back to the foreground.
    server.deployNext()
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
    await expect(update, 'the update was found and installed').toBeVisible({ timeout: 30_000 })
    await expect(update.getByRole('button')).toHaveText('New climbs have arrived!')
    expect(await marked(page), 'nothing reloaded by itself').toBe(true)
    expect(await ourCaches(page), 'the new version is cached beside the old').toHaveLength(2)

    // The climbing tab never shows the button and never reloads, even when camp switches over.
    await expect(climbing.locator('.camp__update')).toHaveCount(0)
    await tap(update.getByRole('button'))
    await page.waitForFunction(() => !(window as unknown as { __mark?: number }).__mark, undefined, { timeout: 30_000 })
    await expectRoute(page, '/camp')
    await expect(page.locator('.camp__tiles')).toBeVisible()
    await expect(page.locator('.camp__update')).toBeHidden()
    await climbing.waitForTimeout(1500)
    expect(await marked(climbing), 'the climb was not reloaded').toBe(true)
    await expectRoute(climbing, '/climb/p01')

    // Only the old Up Anyway cache went; the other app kept everything; her save is unchanged.
    const now = await ourCaches(page)
    expect(now).toEqual([`${oldCache}next`])
    const names = await allCaches(page)
    expect(names).toContain('v1')
    expect(names).toContain('otherapp:precache:1')
    expect(await page.evaluate(() => localStorage.getItem('otherapp:save'))).toBe('{"theirs":true}')
    // (The climbing tab keeps adding its climbing time meanwhile: that clock only moves on.)
    const after = await readSave(page)
    expect(after.climbTime.seconds).toBeGreaterThanOrEqual(before.climbTime.seconds)
    const clockless = (d: SaveData) => ({ ...d, climbTime: null })
    expect(clockless(after)).toEqual(clockless(before))
    expect(clockless((await stored()) as SaveData)).toEqual(clockless(before))

    // Parent mode says which version this is.
    await openGrownups(page)
    await expect(page.locator('.pp-home__version')).toHaveText(/^Version \d+\.\d+\.\d+ · build [0-9a-z]{4,} · \d{4}-\d{2}-\d{2}$/)
    await climbing.close()
  } finally {
    await server.close()
  }
})

test('on launch: the app closed on the old version finds the new one when it opens (by the next launch at the latest)', async ({ page, context }, testInfo) => {
  const server = await startServer(portFor(testInfo.project.name))
  try {
    const save = richSave()
    await seedSave(page, save)
    await campControlled(page)
    const [oldCache] = await ourCaches(page)
    await page.close()

    server.deployNext()
    // Found on launch: either it waits behind camp's button, or — with no page of the old version
    // left open — the browser switches to it straight away. Never stuck on the old one.
    //
    // At the latest on the next launch: WebKit sometimes fetches and installs the new version by
    // itself as the page loads, before the page is listening, and then never tells that page it is
    // waiting (no updatefound, and registration.waiting stays empty). On GitHub's macOS machines that
    // happened in about half the runs. The next time the app is opened, the waiting version is there
    // from the start and is switched on at boot. So a first launch that misses it is allowed, a second
    // one that misses it is a failure.
    const stateOf = (p: Page) => async () =>
      (await p.locator('.camp__update').isVisible()) ? 'button' : (await ourCaches(p)).join() === `${oldCache}next` ? 'new' : 'old'
    let again = await context.newPage()
    await campControlled(again)
    const firstTry = Date.now() + 15_000
    while ((await stateOf(again)()) === 'old' && Date.now() < firstTry) await again.waitForTimeout(250)
    if ((await stateOf(again)()) === 'old') {
      testInfo.annotations.push({ type: 'update', description: 'found on the second launch, not the first' })
      console.log(`[update.spec] ${testInfo.project.name}: found on the second launch`)
      await again.close()
      again = await context.newPage()
      await campControlled(again)
    }
    const update = again.locator('.camp__update')
    const state = stateOf(again)
    await expect.poll(state, { message: 'the new version was found by the second launch at the latest', timeout: 30_000 }).not.toBe('old')
    if ((await state()) === 'button') {
      await mark(again)
      await tap(update.getByRole('button'))
      await again.waitForFunction(() => !(window as unknown as { __mark?: number }).__mark, undefined, { timeout: 30_000 })
    }
    await expect(again.locator('.camp__tiles')).toBeVisible()
    expect(await ourCaches(again)).toEqual([`${oldCache}next`])
    const after = await readSave(again)
    expect(after.brave).toEqual(save.brave)
    expect(after.pitches).toEqual(save.pitches)
    expect(after.stats).toEqual(save.stats)
  } finally {
    await server.close()
  }
})
