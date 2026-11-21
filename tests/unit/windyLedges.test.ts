/** Windy ledges sit only where a gust that can't push her can't mislead her (content/windyLedges.ts). */
import { describe, expect, it } from 'vitest'
import { WINDY_LEDGES } from '../../src/content/windyLedges'
import { getLevel } from '../../src/game/levels'
import { WindyLedges } from '../../src/game/render/windy'
import { COURAGE } from '../../src/game/tuning'
import type { LevelId } from '../../src/game/types'

describe('windy ledges', () => {
  const entries = Object.entries(WINDY_LEDGES) as [LevelId, readonly string[]][]

  it('come straight away (Pitches 1–3) and on most of the mountain', () => {
    for (const id of ['p01', 'p02', 'p03'] as const) expect(WINDY_LEDGES[id]?.length, id).toBeGreaterThan(0)
    expect(entries.length).toBeGreaterThanOrEqual(10)
  })

  it('are ordinary route ledges, never camps, crumbly, bridges, Big Leaps or Looks Scary spots', () => {
    for (const [levelId, ids] of entries) {
      const level = getLevel(levelId)!
      expect(level.wind ?? [], `${levelId} has real wind`).toEqual([])
      for (const id of ids) {
        const el = level.elements.find((e) => e.id === id)
        expect(el?.kind, `${levelId}:${id}`).toBe('ledge')
        if (el?.kind !== 'ledge') continue
        expect(level.route.slice(1, -1), `${levelId}:${id} on the route`).toContain(id)
        expect(!!el.camp || !!el.crumble || !!el.bridge, `${levelId}:${id}`).toBe(false)
        for (const b of level.bigLeaps ?? []) expect([b.from, b.to], `${levelId}:${id}`).not.toContain(id)
        expect([level.looksScary?.forecastAt, level.looksScary?.revealAt]).not.toContain(id)
      }
    }
  })

  it('gust on a rhythm, settle after a breath, and stay settled', () => {
    const level = getLevel('p01')!
    const w = new WindyLedges(level, WINDY_LEDGES.p01!)
    const id = WINDY_LEDGES.p01![0]
    const samples = Array.from({ length: 200 }, (_, i) => w.strength(id, (i / 200) * COURAGE.windyPeriod * 2))
    expect(Math.max(...samples)).toBeGreaterThan(0.9)
    expect(Math.min(...samples)).toBe(0)
    w.calm(id, 10)
    expect(w.isCalm(id)).toBe(true)
    for (let t = 13; t < 40; t += 0.37) expect(w.strength(id, t), `t=${t}`).toBe(0)
    expect(w.gustStarting(id, 20, 1), 'no new gusts once calm').toBe(false)
    expect(w.strength('not-windy', 1)).toBe(0)
  })
})
