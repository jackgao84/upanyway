/** TEMPORARY probe (removed before the PR): how fast frames come on this machine. */
import { climberSave, expect, loadSolution, leapDrag, readSave, seedSave, test, waitClimbPause, climbState } from './helpers'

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
