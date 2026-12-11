/** TEMPORARY probe (removed before the PR): how fast frames come on this machine. */
import { withPin, withRecovery, tap, climberSave, expect, loadSolution, leapDrag, readSave, seedSave, test, waitClimbPause, climbState } from './helpers'

async function frames(page: import('@playwright/test').Page, ms: number) {
  return page.evaluate(async (ms) => {
    const ts: number[] = []
    const end = performance.now() + ms
    await new Promise<void>((resolve) => {
      const f = (t: number) => { ts.push(t); if (performance.now() < end) requestAnimationFrame(f); else resolve() }
      requestAnimationFrame(f)
    })
    const d = ts.slice(1).map((t, i) => t - ts[i]).sort((a, b) => a - b)
    const sum = d.reduce((a, b) => a + b, 0)
    const game = d.reduce((a, b) => a + Math.min(b, 100), 0)
    return { n: d.length, median: d[Math.floor(d.length / 2)], p90: d[Math.floor(d.length * 0.9)], max: d[d.length - 1], gameRatio: +(game / sum).toFixed(2) }
  }, ms)
}

for (const dsf of [0, 1]) {
  test(`probe dsf=${dsf || 'project'}`, async ({ browser }, info) => {
    const u = info.project.use
    const ctx = await browser.newContext({ baseURL: u.baseURL, viewport: u.viewport, deviceScaleFactor: dsf || u.deviceScaleFactor, isMobile: u.isMobile, hasTouch: true, locale: 'en-GB', serviceWorkers: 'allow' })
    const page = await ctx.newPage()
    await seedSave(page, climberSave())
    await page.goto('./#/camp')
    await page.waitForTimeout(2000)
    const camp = await frames(page, 3000)
    await page.goto('./#/climb/p01')
    expect(await waitClimbPause(page)).toBe('ready')
    const climb = await frames(page, 3000)
    const steps = loadSolution('p01').steps
    const leaps: number[] = []
    for (const s of steps.slice(0, 3)) {
      const t0 = Date.now()
      await leapDrag(page, s.angle, s.power)
      expect(await waitClimbPause(page)).toBe('ready')
      leaps.push(Date.now() - t0)
      expect((await climbState(page))?.elementId).toBe(s.to)
    }
    console.log(`PROBE ${info.project.name} dsf=${dsf || u.deviceScaleFactor} workers=${process.env.PW_WORKERS} camp=${JSON.stringify(camp)} climb=${JSON.stringify(climb)} leapsMs=${leaps.join(',')}`)
    void readSave
    await ctx.close()
  })
}

test('probe festival', async ({ page }, info) => {
  test.setTimeout(240_000)
  const d = withRecovery(withPin(climberSave()))
  d.testMode = true
  await seedSave(page, d)
  await page.goto('./#/festival')
  await page.locator('.festival__stage').waitFor()
  await tap(page.getByRole('button', { name: 'Start the song', exact: true }))
  const tune = page.locator('[role=dialog]')
  await tap(tune.getByRole('button', { name: 'Not now', exact: true }))
  const pad = page.locator('.fest-pad').first()
  await tap(pad, { gapMs: 300 })
  const t0 = Date.now()
  await page.locator('.festival__end-title').waitFor({ timeout: 200_000 })
  const audio = await page.evaluate(async () => {
    const C = window.AudioContext || (window as any).webkitAudioContext
    if (!C) return 'none'
    const c = new C(); await c.resume().catch(() => undefined)
    const a = c.currentTime, p = performance.now()
    await new Promise((r) => setTimeout(r, 3000))
    return `${c.state} ctx/real=${((c.currentTime - a) / ((performance.now() - p) / 1000)).toFixed(2)}`
  })
  console.log(`PROBE festival ${info.project.name} workers=${process.env.PW_WORKERS} endAfterMs=${Date.now() - t0} title=${await page.locator('.festival__end-title').textContent()} audio=${audio}`)
})
