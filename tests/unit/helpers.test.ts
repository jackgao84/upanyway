/** The ranger station and the camp desk: misty stretches, the moved trail, and what asking does. */
import { afterEach, describe, expect, it } from 'vitest'
import { ASK, HELPERS, MIST_SECTIONS, mistCovers, mistTop, sectionSteps, stepWords } from '../../src/content/helpers'
import { WINDY_LEDGES } from '../../src/content/windyLedges'
import { getLevel } from '../../src/game/levels'
import type { Hold, Ledge } from '../../src/game/types'
import { evaluateBadges } from '../../src/model/badges'
import {
  clearTestAsked,
  isSectionRead,
  isTrailClosed,
  movedTrail,
  recordAsk,
  topicFromParam,
  topicsFor,
  unreadSectionAbove,
} from '../../src/model/helpers'
import { defaultPitchProgress, type SaveData } from '../../src/storage/schema'
import { DAY1, fresh, withStones } from './fixtures'

/** Pitches 1…n sent once by day. */
function sendPitches(d: SaveData, n: number): void {
  for (let i = 1; i <= n; i++) {
    const id = `p${String(i).padStart(2, '0')}` as keyof SaveData['pitches']
    d.pitches[id] = { ...defaultPitchProgress(), sends: 1, totalAttempts: 1 }
  }
}

afterEach(() => clearTestAsked())

describe('misty stretches', () => {
  it('start on Pitches 1–3 and are spread up the mountain', () => {
    for (const id of ['p01', 'p02', 'p03']) expect(MIST_SECTIONS.some((s) => s.level === id), id).toBe(true)
    expect(new Set(MIST_SECTIONS.map((s) => s.id)).size).toBe(MIST_SECTIONS.length)
    expect(MIST_SECTIONS.some((s) => s.helper === 'ranger') && MIST_SECTIONS.some((s) => s.helper === 'desk')).toBe(true)
  })

  it('each sits above a camp, hides the stretch to the next camp, and never a Looks Scary, Big Leap or windy spot', () => {
    for (const s of MIST_SECTIONS) {
      const level = getLevel(s.level)!
      expect(s.id).toBe(`${s.level}:${s.belowCamp}`)
      const camp = level.elements.find((e) => e.id === s.belowCamp) as Ledge
      expect(camp?.camp, s.id).toBe(true)
      expect(level.zone, `${s.id}: Cloud Steps has fog of its own`).not.toBe('cloud')
      const covers = mistCovers(level, s)
      expect(covers.length, s.id).toBeGreaterThanOrEqual(2)
      const top = mistTop(level, s) as Ledge
      expect(top.camp, `${s.id} ends at a camp`).toBe(true)
      const ids = [s.belowCamp, ...covers.map((e) => e.id)]
      for (const b of level.bigLeaps ?? []) for (const id of ids) expect([b.from, b.to], s.id).not.toContain(id)
      for (const id of ids) expect([level.looksScary?.forecastAt, level.looksScary?.revealAt], s.id).not.toContain(id)
      for (const id of covers.map((e) => e.id)) expect(WINDY_LEDGES[s.level] ?? [], s.id).not.toContain(id)
    }
  })

  it('the beta is one plain step per leap, worked out from where the rock really is', () => {
    for (const s of MIST_SECTIONS) {
      const level = getLevel(s.level)!
      const steps = sectionSteps(level, s)
      expect(steps.length, s.id).toBe(mistCovers(level, s).length + 1)
      for (const step of steps) expect(step, s.id).toMatch(/^(A small hop|A leap|A long leap) (straight up|up and to the (left|right)|across to the (left|right)), to (a ledge|a hold to hang from|the next camp)\.$/)
      expect(steps[steps.length - 1]).toMatch(/to the next camp\.$/)
    }
    const a: Ledge = { id: 'a', kind: 'ledge', x: 100, y: 100, w: 100 }
    expect(stepWords(a, { id: 'b', kind: 'ledge', x: 100, y: 190, w: 100 })).toBe('A small hop straight up, to a ledge.')
    expect(stepWords(a, { id: 'h', kind: 'hold', x: 40, y: 250 } as Hold)).toBe('A leap up and to the left, to a hold to hang from.')
    expect(stepWords(a, { id: 'c', kind: 'ledge', x: 300, y: 110, w: 60, camp: true })).toBe('A leap across to the right, to the next camp.')
  })
})

describe('asking', () => {
  it('an unread stretch shows above its camp until she asks; asking lifts it for good and counts', () => {
    const d = fresh()
    const s = MIST_SECTIONS[0]
    expect(unreadSectionAbove(d, s.level, s.belowCamp)?.id).toBe(s.id)
    expect(unreadSectionAbove(d, s.level, 'c0')).toBeNull()
    recordAsk(d, { kind: 'mist', section: s, again: false }, DAY1)
    expect(isSectionRead(d, s.id)).toBe(true)
    expect(unreadSectionAbove(d, s.level, s.belowCamp)).toBeNull()
    expect(d.stats.questions).toBe(1)
    expect(evaluateBadges(d, DAY1)).toEqual(['first-question'])
    recordAsk(d, { kind: 'mist', section: s, again: true }, DAY1)
    expect(d.helpers.read).toEqual([s.id])
  })

  it('the moved trail blocks its pitch until she asks at the desk where it went', () => {
    const d = fresh()
    expect(d.helpers.closedTrail, 'a new game: Pitch 3’s trail').toBe('p03')
    expect(isTrailClosed(d, 'p03')).toBe(true)
    expect(isTrailClosed(d, 'p02')).toBe(false)
    expect(movedTrail(d)).toBe('p03')
    recordAsk(d, { kind: 'trail', pitch: 'p03' }, DAY1)
    expect(isTrailClosed(d, 'p03')).toBe(false)
    expect(d.helpers.trailAsked).toBe(DAY1.toISOString())
    expect(movedTrail(d)).toBeNull()
  })

  it('test mode plays it all and writes nothing (remembered for this visit only)', () => {
    const d = fresh()
    d.testMode = true
    const s = MIST_SECTIONS[0]
    expect(isTrailClosed(d, 'p03'), 'never a block in test mode').toBe(false)
    expect(movedTrail(d), 'still there to try at the desk').toBe('p03')
    recordAsk(d, { kind: 'mist', section: s, again: false }, DAY1)
    recordAsk(d, { kind: 'trail', pitch: 'p03' }, DAY1)
    expect(isSectionRead(d, s.id)).toBe(true)
    expect(movedTrail(d)).toBeNull()
    expect(d.stats.questions).toBe(0)
    expect(d.helpers).toEqual({ read: [], closedTrail: 'p03', trailAsked: null })
    d.testMode = false
    expect(isSectionRead(d, s.id)).toBe(false)
    expect(isTrailClosed(d, 'p03')).toBe(true)
  })

  it('each helper is asked only about their own things, on open pitches; the desk knows the trail', () => {
    const d = fresh()
    // A new game: only Pitch 1 is open, so only Pitch 1's desk stretch (Pitch 3's trail waits until it opens).
    expect(topicsFor(d, 'desk').map((t) => (t.kind === 'trail' ? 'trail' : t.section.id))).toEqual(['p01:c2'])
    expect(topicsFor(d, 'ranger')).toEqual([])
    sendPitches(d, 1)
    expect(topicsFor(d, 'ranger').map((t) => (t.kind === 'mist' ? t.section.id : 'trail'))).toEqual(['p02:c3'])
    withStones(d, 1)
    sendPitches(d, 2)
    expect(topicsFor(d, 'desk').map((t) => (t.kind === 'trail' ? 'trail' : t.section.id))).toEqual(['trail', 'p01:c2'])
    recordAsk(d, { kind: 'mist', section: MIST_SECTIONS.find((s) => s.id === 'p02:c3')!, again: false }, DAY1)
    // Asked before: still there, after the ones not asked yet.
    expect(topicsFor(d, 'ranger').map((t) => (t.kind === 'mist' ? `${t.section.id}${t.again ? '*' : ''}` : 'trail'))).toEqual(['p03:c3', 'p02:c3*'])
  })

  it('links name a topic only the right helper can answer', () => {
    const d = fresh()
    expect(topicFromParam(d, 'desk', 'trail')).toEqual({ kind: 'trail', pitch: 'p03' })
    expect(topicFromParam(d, 'ranger', 'trail')).toBeNull()
    expect(topicFromParam(d, 'ranger', 'p02:c3')?.kind).toBe('mist')
    expect(topicFromParam(d, 'desk', 'p02:c3'), 'the ranger’s stretch').toBeNull()
    expect(topicFromParam(d, 'desk', 'nope')).toBeNull()
    expect(topicFromParam(d, 'desk', null)).toBeNull()
  })
})

describe('the helpers’ words', () => {
  it('every way of asking has a kind, glad answer', () => {
    for (const set of [ASK.mist, ASK.trail]) {
      expect(set).toHaveLength(3)
      for (const c of set) expect(c.reply).toMatch(/glad|thanks for|good thing|of course/i)
    }
    expect(ASK.mistOwn).toMatch(/glad|thanks/i)
    expect(ASK.trailOwn).toMatch(/thanks/i)
    expect(Object.keys(HELPERS).sort()).toEqual(['desk', 'ranger'])
  })

  it('never says no, not now, or that she should have known', () => {
    const all = JSON.stringify({ HELPERS, ASK }).toLowerCase().replace(/[’‘]/g, "'")
    expect(all).not.toMatch(/too busy|not now|should have|obviously|you should|silly question|figure it out/)
  })
})
