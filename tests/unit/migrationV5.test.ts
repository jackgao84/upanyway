/**
 * Schema v5: two optional answers on a brave thing, "How finished does it feel?" (`finished`, 0–10,
 * asked before) and "Did anyone notice a slip?" (`noticed`, asked after). The v4 → v5 step changes
 * nothing but the version; normalize() keeps a whole number 0–10 and one of the four answers and drops
 * anything else (and `noticed` on a thing not done yet). Rewards never read either: one stone,
 * whatever she answers, and the same badges.
 */
import { describe, expect, it } from 'vitest'
import { evaluateBadges } from '../../src/model/badges'
import { addBraveThing, completeBraveThing, totalStones } from '../../src/model/stones'
import { exportJson, parseImport } from '../../src/storage/backup'
import { MIGRATIONS, migrateToCurrent, normalize } from '../../src/storage/migrations'
import { CURRENT_SCHEMA_VERSION, NOTICED_ANSWERS, type BraveNoticed, type SaveData } from '../../src/storage/schema'
import { DAY1, at, fresh, richSave } from './fixtures'

/** The rich save as a v4 document (v5 only added optional fields, so the shape is the same). */
function v4doc(): Record<string, any> {
  const doc = JSON.parse(JSON.stringify(richSave())) as Record<string, any>
  doc.schemaVersion = 4
  return doc
}

/** A v4 document whose first brave thing (done) and second (a plan) carry these raw values. */
function withRaw(finished: unknown, noticed: unknown): Record<string, any> {
  const doc = v4doc()
  doc.brave[0].finished = finished
  doc.brave[0].noticed = noticed
  doc.brave[1].finished = finished
  doc.brave[1].noticed = noticed
  return doc
}

describe('v4 → v5', () => {
  it('is the current version, and the step changes nothing but the version', () => {
    expect(CURRENT_SCHEMA_VERSION).toBe(5)
    const before = v4doc()
    const out = MIGRATIONS[4](JSON.parse(JSON.stringify(before)), DAY1)
    expect(out).toEqual({ ...before, schemaVersion: 5 })
  })

  it('a v4 save loads with every part kept, the new answers included', () => {
    const { data, fromVersion } = migrateToCurrent(v4doc(), DAY1)
    expect(fromVersion).toBe(4)
    expect(data).toEqual(richSave())
    expect(data.brave[0]).toMatchObject({ finished: 3, noticed: 'someone' })
    expect(data.brave[1].finished).toBe(0)
  })

  it('a v4 save without the new answers leaves them out', () => {
    const doc = v4doc()
    for (const b of doc.brave) {
      delete b.finished
      delete b.noticed
    }
    const { data } = migrateToCurrent(doc, DAY1)
    for (const b of data.brave) {
      expect('finished' in b, b.id).toBe(false)
      expect('noticed' in b, b.id).toBe(false)
    }
  })
})

describe('normalize: how finished, and did anyone notice', () => {
  it('keeps every whole number 0–10 and every one of the four answers', () => {
    for (let n = 0; n <= 10; n++) {
      const d = normalize(withRaw(n, 'nobody'), DAY1)
      expect(d.brave[0].finished, `done: ${n}`).toBe(n)
      expect(d.brave[1].finished, `plan: ${n}`).toBe(n)
    }
    for (const a of NOTICED_ANSWERS) expect(normalize(withRaw(5, a), DAY1).brave[0].noticed).toBe(a)
  })

  it('drops anything else, never guessing', () => {
    for (const bad of [-1, 11, 4.5, NaN, Infinity, '4', null, true, {}, []]) {
      const d = normalize(withRaw(bad, 'nobody'), DAY1)
      expect('finished' in d.brave[0], `finished ${String(bad)}`).toBe(false)
      expect('finished' in d.brave[1], `finished ${String(bad)}`).toBe(false)
    }
    for (const bad of ['Nobody', 'everyone', '', 1, null, ['nobody'], {}]) {
      const d = normalize(withRaw(5, bad), DAY1)
      expect('noticed' in d.brave[0], `noticed ${String(bad)}`).toBe(false)
    }
  })

  it('keeps how finished on a plan, but noticed only once it is done', () => {
    const d = normalize(withRaw(7, 'someone'), DAY1)
    expect(d.brave[1].status).toBe('planned')
    expect(d.brave[1].finished).toBe(7)
    expect('noticed' in d.brave[1]).toBe(false)
    expect(d.brave[0]).toMatchObject({ status: 'done', finished: 7, noticed: 'someone' })
  })

  it('a backup carries both through an export and back', () => {
    const original = richSave()
    const r = parseImport(exportJson(original, DAY1), DAY1)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.data.brave[0]).toMatchObject({ finished: 3, noticed: 'someone' })
    expect(r.data.brave[1].finished).toBe(0)
    expect(r.data).toStrictEqual(original)
  })
})

describe('the log flow’s model: storing the answers', () => {
  it('addBraveThing keeps how finished (0 included), and leaves it out on a skip', () => {
    const d = fresh()
    expect(addBraveThing(d, { text: 'Show my drawing', forecast: 6, finished: 4 }, DAY1).finished).toBe(4)
    expect(addBraveThing(d, { text: 'Show my drawing', forecast: 6, finished: 0 }, DAY1).finished).toBe(0)
    expect('finished' in addBraveThing(d, { text: 'Show my drawing', forecast: 6, finished: null }, DAY1)).toBe(false)
    expect('finished' in addBraveThing(d, { text: 'Show my drawing', forecast: 6 }, DAY1)).toBe(false)
    expect(addBraveThing(d, { text: 'Show my drawing', forecast: 6, finished: 12 }, DAY1).finished, 'kept on the scale').toBe(10)
  })

  it('completeBraveThing keeps noticed, leaves it out on a skip, and a plan keeps how finished', () => {
    const d = fresh()
    const plan = addBraveThing(d, { text: 'Hand in my story', forecast: 7, finished: 2 }, DAY1)
    completeBraveThing(d, plan.id, { really: 3, whatHappened: 'It was fine', outcome: 'wobbly', noticed: 'someone' }, DAY1)
    expect(d.brave[0]).toMatchObject({ status: 'done', finished: 2, noticed: 'someone' })

    const skipped = addBraveThing(d, { text: 'Read it out', forecast: 5 }, DAY1)
    completeBraveThing(d, skipped.id, { really: 2, whatHappened: 'It was fine', outcome: 'nailed', noticed: null }, DAY1)
    expect('noticed' in d.brave[1]).toBe(false)
    expect('finished' in d.brave[1]).toBe(false)
  })

  it('rewards never read them: the same stones and badges whatever she answers', () => {
    const answers: { finished: number | null; noticed: BraveNoticed | null }[] = [
      { finished: null, noticed: null },
      ...NOTICED_ANSWERS.map((noticed, i) => ({ finished: i * 3, noticed })),
      { finished: 10, noticed: 'someone' },
      { finished: 0, noticed: 'nobody' },
    ]
    const run = (a: (typeof answers)[number]): { stones: number; placed: boolean[]; badges: string[] } => {
      const d: SaveData = fresh()
      const placed: boolean[] = []
      // Four in a day: three go on, the fourth waits (the daily cap reads nothing she answered).
      for (let i = 0; i < 4; i++) {
        const t = at(2026, 10, 3, 9 + i)
        const b = addBraveThing(d, { text: `Brave thing ${i}`, forecast: 6, finished: a.finished }, t)
        placed.push(completeBraveThing(d, b.id, { really: 2, whatHappened: 'It was fine', outcome: 'wobbly', noticed: a.noticed }, t).placed)
      }
      const badges = evaluateBadges(d, at(2026, 10, 3, 14)).sort()
      return { stones: totalStones(d), placed, badges }
    }
    const first = run(answers[0])
    expect(first.stones).toBe(3)
    expect(first.placed).toEqual([true, true, true, false])
    for (const a of answers) expect(run(a), JSON.stringify(a)).toEqual(first)
  })
})
