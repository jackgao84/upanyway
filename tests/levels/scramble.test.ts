/**
 * The scramble line (v6): with the real physics and the validator's thresholds, on each pitch that
 * has one:
 * - it splits one of the pitch's Big Leaps, between route elements;
 * - each hop (take-off → hold → landing) has a forgiving solution, and each lands more often than the
 *   Big Leap it splits (it really is the easier way);
 * - its holds are visible, never on a camp's spot, and outside any wind zone;
 * - every saved solution on the pitch (route steps and ghost arcs) still lands exactly where it did,
 *   so with the line out nothing else on the pitch changes (and the e2e replay still holds).
 */
import { describe, expect, test } from 'vitest'
import { getLevel } from '../../src/game/levels'
import { SCRAMBLE, withScramble } from '../../src/game/levels/scramble'
import { solutionsFor } from '../../src/game/levels/solutions'
import { simulateLeap } from '../../src/game/physics'
import { solveStep } from '../../src/game/solver'
import type { LevelId } from '../../src/game/types'
import { TH, ropeLineForStep } from './validator'

describe('the scramble line', () => {
  test('is on three or four pitches, none of them a Looks Scary pitch', () => {
    const ids = Object.keys(SCRAMBLE)
    expect(ids.length).toBeGreaterThanOrEqual(3)
    expect(ids.length).toBeLessThanOrEqual(4)
    for (const id of ids) expect(['p02', 'p05', 'p08', 'p11', 'p14']).not.toContain(id)
  })

  for (const [id, lines] of Object.entries(SCRAMBLE)) {
    const base = getLevel(id as LevelId)!
    const lv = withScramble(base)
    for (const line of lines ?? []) {
      test(`${id}: ${line.from} → hold → ${line.to} is two forgiving hops, each easier than the Big Leap`, () => {
        expect(base.bigLeaps?.some((b) => b.from === line.from && b.to === line.to), 'splits one of its Big Leaps').toBe(true)
        const i = base.route.indexOf(line.from)
        expect(i).toBeGreaterThanOrEqual(0)
        expect(base.route.indexOf(line.to)).toBeGreaterThan(i)
        const rope = ropeLineForStep(base, i)
        const leap = solveStep({ level: base, fromId: line.from, toId: line.to, ropeLineY: rope, th: TH })
        let at = line.from
        for (const h of [...line.holds.map((x) => x.id), line.to]) {
          const r = solveStep({ level: lv, fromId: at, toId: h, ropeLineY: rope, th: TH })
          expect(r.solution, `${at} → ${h} has a forgiving leap`).not.toBeNull()
          expect(r.successFraction, `${at} → ${h} lands more often than the Big Leap`).toBeGreaterThan(leap.successFraction)
          at = h
        }
        for (const h of line.holds) {
          expect(h.hidden, 'never hidden').toBeFalsy()
          expect((base.wind ?? []).some((z) => h.x >= z.x && h.x <= z.x + z.w && h.y >= z.y && h.y <= z.y + z.h), 'not in the wind').toBe(false)
          expect(base.elements.some((e) => e.id === h.id), 'its own id').toBe(false)
        }
      }, 120_000)
    }

    test(`${id}: every saved solution still lands where it did with the line out`, () => {
      const s = solutionsFor(base.id)!
      for (const st of [...s.steps, ...Object.values(s.ghosts)]) {
        const i = base.route.indexOf(st.from)
        const rope = ropeLineForStep(base, Math.max(0, i))
        const r = simulateLeap(lv, { fromId: st.from, t0: st.launchTime }, st.angle, st.power, { ropeLineY: rope, targetId: st.to })
        const hit = r.contact && r.contact.kind !== 'fall' ? r.contact.id : r.contact?.kind
        expect(hit, `${st.from} → ${st.to}`).toBe(st.to)
      }
    }, 120_000)
  }
})
