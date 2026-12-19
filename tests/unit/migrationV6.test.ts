/**
 * Schema v6 (the improvement list): three optional answers on a brave thing ("will anyone notice?"
 * before, a plan's "no more changes after" day, and "what would you tell a friend?" after), and three new
 * parts: scrappy signs, the trail call (only that she made one; the sound stays on the device) and
 * held-back extras opened early. The v5 → v6 step adds the empty parts; normalize() keeps only what is
 * valid and drops the rest, never guessing.
 */
import { describe, expect, it } from 'vitest'
import { isExtraOpen, isTrailCallOffered, openExtra } from '../../src/model/extras'
import { addBraveThing, completeBraveThing, setLockOn } from '../../src/model/stones'
import { exportJson, parseImport } from '../../src/storage/backup'
import { MIGRATIONS, migrateToCurrent, normalize } from '../../src/storage/migrations'
import { CURRENT_SCHEMA_VERSION, MAX_SIGNS, WILL_NOTICE_ANSWERS } from '../../src/storage/schema'
import { DAY1, at, fresh, richSave } from './fixtures'

/** The rich save as a v5 document: no v6 parts or answers. */
function v5doc(): Record<string, any> {
  const doc = JSON.parse(JSON.stringify(richSave())) as Record<string, any>
  doc.schemaVersion = 5
  delete doc.signs
  delete doc.trailCall
  delete doc.extras
  for (const b of doc.brave) {
    delete b.willNotice
    delete b.lockOn
    delete b.friendWords
  }
  return doc
}

const PNG = 'data:image/png;base64,iVBORw0KGgo='

describe('v5 → v6', () => {
  it('is the current version, and the step adds the three empty parts', () => {
    expect(CURRENT_SCHEMA_VERSION).toBe(6)
    const before = v5doc()
    const out = MIGRATIONS[5](JSON.parse(JSON.stringify(before)), DAY1)
    expect(out).toEqual({ ...before, signs: [], trailCall: null, extras: { opened: {} }, schemaVersion: 6 })
  })

  it('a v5 save loads with every part kept and nothing new made up', () => {
    const { data, fromVersion } = migrateToCurrent(v5doc(), DAY1)
    expect(fromVersion).toBe(5)
    const want = richSave()
    want.signs = []
    want.trailCall = null
    want.extras = { opened: {} }
    for (const b of want.brave) {
      delete b.willNotice
      delete b.lockOn
      delete b.friendWords
    }
    expect(data).toEqual(want)
  })

  it('a backup carries every v6 part through an export and back', () => {
    const original = richSave()
    const r = parseImport(exportJson(original, DAY1), DAY1)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.data).toStrictEqual(original)
  })
})

describe('normalize: the v6 answers and parts', () => {
  const withBrave = (patch: Record<string, unknown>, which = 0): Record<string, any> => {
    const doc = JSON.parse(JSON.stringify(richSave())) as Record<string, any>
    Object.assign(doc.brave[which], patch)
    return doc
  }

  it('keeps each "will anyone notice?" answer, on a plan or a done thing, and drops anything else', () => {
    for (const a of WILL_NOTICE_ANSWERS) {
      expect(normalize(withBrave({ willNotice: a }), DAY1).brave[0].willNotice).toBe(a)
      expect(normalize(withBrave({ willNotice: a }, 1), DAY1).brave[1].willNotice).toBe(a)
    }
    for (const bad of ['Everyone', 'none', '', 1, null, ['someone'], {}]) {
      expect('willNotice' in normalize(withBrave({ willNotice: bad }), DAY1).brave[0], String(bad)).toBe(false)
    }
  })

  it('keeps a real day as the lock date, and drops anything else', () => {
    expect(normalize(withBrave({ lockOn: '2027-01-03' }, 1), DAY1).brave[1].lockOn).toBe('2027-01-03')
    for (const bad of ['3 Jan', '2027-1-3', '', 20270103, null]) {
      expect('lockOn' in normalize(withBrave({ lockOn: bad }, 1), DAY1).brave[1], String(bad)).toBe(false)
    }
  })

  it('keeps her words to a friend on a done thing only, cut (never dropped) when long', () => {
    expect(normalize(withBrave({ friendWords: 'You kept going' }), DAY1).brave[0].friendWords).toBe('You kept going')
    expect('friendWords' in normalize(withBrave({ friendWords: 'You kept going' }, 1), DAY1).brave[1], 'a plan').toBe(false)
    expect('friendWords' in normalize(withBrave({ friendWords: '   ' }), DAY1).brave[0]).toBe(false)
    expect(normalize(withBrave({ friendWords: 'x'.repeat(500) }), DAY1).brave[0].friendWords).toHaveLength(160)
  })

  it('keeps signs that are small pictures, the newest few, with unique ids', () => {
    const doc = JSON.parse(JSON.stringify(richSave())) as Record<string, any>
    doc.signs = [
      { id: 'a', at: at(2026, 9, 1).toISOString(), image: PNG },
      { id: 'a', at: at(2026, 9, 2).toISOString(), image: PNG },
      { id: 'b', at: 'not a time', image: 'data:image/jpeg;base64,AAAA' },
      { id: 'c', image: 'https://example.com/x.png' },
      { id: 'd', image: 'data:image/svg+xml;base64,AAAA' },
      { id: 'e', image: 'data:image/png;base64,' + 'A'.repeat(100_000) },
      'nonsense',
    ]
    const signs = normalize(doc, DAY1).signs
    expect(signs).toHaveLength(3)
    expect(new Set(signs.map((s) => s.id)).size).toBe(3)
    expect(signs[2].at, 'a bad time becomes now').toBe(DAY1.toISOString())
    doc.signs = Array.from({ length: MAX_SIGNS + 5 }, (_, i) => ({ id: `s${i}`, at: at(2026, 9, 1).toISOString(), image: PNG }))
    const many = normalize(doc, DAY1).signs
    expect(many).toHaveLength(MAX_SIGNS)
    expect(many[0].id, 'the oldest came down').toBe('s5')
  })

  it('keeps the trail call only with a real time, and only known extras', () => {
    const doc = JSON.parse(JSON.stringify(richSave())) as Record<string, any>
    doc.trailCall = { at: 'yesterday' }
    doc.extras = { opened: { messyRoute: at(2026, 9, 4).toISOString(), trailCall: 'soon', other: at(2026, 9, 4).toISOString() } }
    const d = normalize(doc, DAY1)
    expect(d.trailCall).toBeNull()
    expect(d.extras.opened).toEqual({ messyRoute: at(2026, 9, 4).toISOString() })
  })
})

describe('the model: storing the answers', () => {
  it('addBraveThing keeps "will anyone notice?", and leaves it out on a skip', () => {
    const d = fresh()
    expect(addBraveThing(d, { text: 'Sing it', forecast: 6, willNotice: 'someone' }, DAY1).willNotice).toBe('someone')
    expect('willNotice' in addBraveThing(d, { text: 'Sing it', forecast: 6, willNotice: null }, DAY1)).toBe(false)
  })

  it('completeBraveThing keeps her words to a friend', () => {
    const d = fresh()
    const b = addBraveThing(d, { text: 'Sing it', forecast: 6 }, DAY1)
    completeBraveThing(d, b.id, { really: 3, whatHappened: 'It was fine', outcome: 'wobbly', noticed: 'someone', friendWords: '  You kept going  ' }, DAY1)
    expect(d.brave[0].friendWords).toBe('You kept going')
  })

  it('setLockOn sets and clears a plan’s day, and never touches a done thing', () => {
    const d = fresh()
    const plan = addBraveThing(d, { text: 'My solo', forecast: 7 }, DAY1)
    setLockOn(d, plan.id, '2027-01-03')
    expect(d.brave[0].lockOn).toBe('2027-01-03')
    setLockOn(d, plan.id, '')
    expect('lockOn' in d.brave[0]).toBe(false)
    setLockOn(d, plan.id, 'soon')
    expect('lockOn' in d.brave[0]).toBe(false)
    completeBraveThing(d, plan.id, { really: 3, whatHappened: 'It was fine', outcome: 'wobbly' }, DAY1)
    setLockOn(d, plan.id, '2027-01-03')
    expect('lockOn' in d.brave[0]).toBe(false)
  })
})

describe('held-back extras', () => {
  it('open on their day, or sooner when a grown-up opens them; test mode opens all', () => {
    const d = fresh()
    const before = new Date(2027, 0, 31, 20)
    const on = new Date(2027, 1, 1, 7)
    expect(isExtraOpen(d, 'trailCall', before)).toBe(false)
    expect(isExtraOpen(d, 'trailCall', on)).toBe(true)
    openExtra(d, 'messyRoute', before)
    expect(isExtraOpen(d, 'messyRoute', before)).toBe(true)
    expect(isExtraOpen(d, 'trailCall', before)).toBe(false)
    d.testMode = true
    expect(isExtraOpen(d, 'trailCall', before)).toBe(true)
  })

  it('the trail call also waits for two scrappy signs', () => {
    const d = fresh()
    const on = new Date(2027, 1, 2)
    expect(isTrailCallOffered(d, on)).toBe(false)
    d.signs = [{ id: 's1', at: on.toISOString(), image: PNG }]
    expect(isTrailCallOffered(d, on)).toBe(false)
    d.signs.push({ id: 's2', at: on.toISOString(), image: PNG })
    expect(isTrailCallOffered(d, on)).toBe(true)
    expect(isTrailCallOffered(d, new Date(2027, 0, 5))).toBe(false)
  })
})
