/**
 * The v3 → v4 migration (the courage update), against tests/unit/fixtures/save-v3.json: a save in the
 * v3 shape exactly as the app wrote it before this update, built from the current v3 schema with
 * made-up data (generic names, a made-up PIN hash). Never a real save: the repo is public.
 *
 * What must hold: nothing she has is changed, reset or dropped; the new parts are added; progress
 * toward the goat's story counts from the moment this update first loads (her stones and sends then),
 * so nothing from before is counted; and a second load changes nothing.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { KEYS } from '../../src/storage/keys'
import { LOAD_MESSAGES, MIGRATIONS, loadSave, migrateToCurrent } from '../../src/storage/migrations'
import { CURRENT_SCHEMA_VERSION, defaultStory } from '../../src/storage/schema'
import { MemoryStorage, Store } from '../../src/storage/store'
import { storyProgress } from '../../src/model/story'
import { DAY1, at } from './fixtures'

const FIXTURE_TEXT = readFileSync(join(__dirname, 'fixtures', 'save-v3.json'), 'utf8')
const fixture = (): Record<string, any> => JSON.parse(FIXTURE_TEXT)

const NEW_KEYS = ['story', 'watchers', 'helpers', 'festival']
const NEW_STATS = { excited: 0, calmBreaths: 0, questions: 0, festivals: 0 }

describe('v3 → v4 (the courage update)', () => {
  it('the fixture really is a v3 save, with none of the new parts', () => {
    const f = fixture()
    expect(f.schemaVersion).toBe(3)
    for (const k of NEW_KEYS) expect(k in f, k).toBe(false)
    expect(Object.keys(f.stats).sort()).toEqual(['betaAsked', 'bigLeapsTried', 'sends', 'whippers'])
    expect(CURRENT_SCHEMA_VERSION, 'later versions run after this step').toBeGreaterThanOrEqual(4)
  })

  it('keeps every part of her save exactly as it was', () => {
    const f = fixture()
    const { data } = migrateToCurrent(f, DAY1)
    for (const [k, v] of Object.entries(f)) {
      if (k === 'schemaVersion') continue
      if (k === 'stats') expect(data.stats, 'stats: old counts kept, new ones 0').toEqual({ ...v, ...NEW_STATS })
      else expect((data as unknown as Record<string, unknown>)[k], k).toEqual(v)
    }
    expect(data.schemaVersion, 'loaded at the current version').toBe(CURRENT_SCHEMA_VERSION)
    // Her stones, plans, letters, flops, pitches and badges, counted one by one.
    expect(data.brave.map((b) => b.id)).toEqual(['b-1', 'b-2', 'b-3'])
    expect(data.letters.map((l) => l.id)).toEqual(['l-1'])
    expect(data.pitches.p01?.sends).toBe(2)
    expect(data.pitches.p01?.run?.whippers).toBe(3)
    expect(Object.keys(data.badges)).toEqual(['first-whipper', 'attempts-10'])
  })

  it('adds the new parts: progress counts from now, watchers from the next pitch, the moved trail where she is', () => {
    const { data } = migrateToCurrent(fixture(), DAY1)
    // 2 placed stones (a brave thing and a letter) and 3 sends when the update first loads.
    expect(data.story).toEqual(defaultStory(DAY1, 2, 3))
    expect(data.story.opened, 'chapter 1 opens straight away').toEqual({ c1: DAY1.toISOString() })
    expect(storyProgress(data), 'nothing from before counts').toBe(0)
    // Pitch 2 is open (Pitch 1 sent), Pitch 3 isn't (Pitch 2 unsent): watchers start on Pitch 3.
    expect(data.watchers).toEqual({ from: 'p03', guesses: {}, tally: [] })
    // A run waits on Pitch 1 (her "you are here"), and Pitch 1 is never the moved trail: Pitch 2's is.
    expect(data.helpers).toEqual({ read: [], closedTrail: 'p02', trailAsked: null })
    expect(data.festival).toEqual({ latencyMs: null })
  })

  it('the moved trail is the pitch she is on, and watchers wait for the next one to open', () => {
    const f = fixture()
    // Pitch 2 sent too, a run on Pitch 3 (open: 2 stones ≥ 1), Pitch 4 hidden (needs 2 stones and Pitch 3).
    f.pitches.p01.run = null
    f.pitches.p02 = { sends: 1, nightSends: 0, totalAttempts: 4, run: null, nightRun: null, lastSend: null, revealedHolds: [], foundCrumbles: [] }
    const { data } = migrateToCurrent(f, DAY1)
    expect(data.helpers.closedTrail).toBe('p03')
    expect(data.watchers.from).toBe('p04')
  })

  it('a save in test mode starts from her real trail, not the all-open test view', () => {
    const f = fixture()
    f.testMode = true
    expect(migrateToCurrent(f, DAY1).data.watchers.from).toBe('p03')
    expect(migrateToCurrent(f, DAY1).data.helpers.closedTrail).toBe('p02')
  })

  it('a save with the whole mountain open: watchers from the next climb (Pitch 1 on)', () => {
    const f = fixture()
    for (let i = 1; i <= 16; i++) {
      const id = `p${String(i).padStart(2, '0')}`
      f.pitches[id] = { sends: 1, nightSends: 0, totalAttempts: 1, run: null, nightRun: null, lastSend: null, revealedHolds: [], foundCrumbles: [] }
    }
    for (let i = 0; i < 14; i++) f.letters.push({ id: `lx-${i}`, createdAt: f.createdAt, from: 'Dad', text: 'Spotted!', openedAt: f.createdAt, stoneDay: '2026-09-03' })
    const { data } = migrateToCurrent(f, DAY1)
    expect(data.watchers.from).toBe('p01')
    expect(data.helpers.closedTrail, 'every pitch sent: the highest one').toBe('p16')
    expect(data.story.baseStones).toBe(16)
  })

  it('only adds: the step leaves every old field of its input as it was', () => {
    const f = fixture()
    const out = MIGRATIONS[3](JSON.parse(FIXTURE_TEXT), DAY1)
    for (const [k, v] of Object.entries(f)) {
      if (k === 'schemaVersion' || k === 'stats') continue
      expect(out[k], k).toEqual(v)
    }
    expect(out.stats).toEqual({ ...f.stats, ...NEW_STATS })
    expect(out.schemaVersion).toBe(4)
  })

  it('loads through the store: migrated once, the old text kept as the backup, the new save written', () => {
    const storage = new MemoryStorage()
    storage.setItem(KEYS.save, FIXTURE_TEXT)
    const r = loadSave(storage, DAY1)
    expect(r.info).toEqual({ kind: 'migrated', fromVersion: 3, message: LOAD_MESSAGES.migrated })
    expect(storage.getItem(KEYS.backup), 'the v3 text is the backup, byte for byte').toBe(FIXTURE_TEXT)

    const store = new Store(storage)
    const written = JSON.parse(storage.getItem(KEYS.save) as string)
    expect(written.schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
    expect(written.story.baseStones).toBe(2)
    expect(store.loadInfo.kind).toBe('migrated')
  })

  it('a later load (another day, more stones) keeps the first baseline: progress is never reset', () => {
    const storage = new MemoryStorage()
    storage.setItem(KEYS.save, FIXTURE_TEXT)
    const first = new Store(storage, 0)
    const since = first.data.story.since
    const later = at(2026, 10, 20)
    const r = loadSave(storage, later)
    expect(r.info.kind).toBe('loaded')
    expect(r.data.story.since).toBe(since)
    expect(r.data.story.baseStones).toBe(2)
    expect(r.data.story.baseSends).toBe(3)
    expect(r.data.watchers.from).toBe('p03')
  })
})
