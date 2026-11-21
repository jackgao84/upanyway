/**
 * Going on to the next pitch, end to end through what the app really does: the climb's recorder
 * writes the send, the store saves it, the app is closed and opened again (a new Store on the same
 * storage, as the Home Screen app does), and the trail asks lockReason. A save where Pitch n − 1 is
 * sent and the cairn holds n − 2 stones must open Pitch n; every case that should stay hidden must.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PITCH_IDS, type LevelId } from '../../src/game/types'
import { getLevel } from '../../src/game/levels'
import { addClimbSeconds, isSunset } from '../../src/model/climbTime'
import { totalStones } from '../../src/model/stones'
import { isPitchOpen, lockReason, nextLockedPitch } from '../../src/model/unlocks'
import { ClimbRecorder } from '../../src/screens/climb/record'
import { MemoryStorage, Store } from '../../src/storage/store'
import { at, doBrave, withStones } from './fixtures'

const NOW = at(2026, 11, 20, 16)

/** A device with a climber who has finished the first run. */
function device() {
  const storage = new MemoryStorage()
  const store = new Store(storage)
  store.update((d) => {
    d.setup = { parentDone: true, lookDone: true, complete: true }
    d.lessonDone = true
  })
  store.flush()
  return { storage, store }
}

/** Climb a pitch to the top through the climb screen's own recorder. */
function sendThrough(store: Store, id: LevelId, opts: { night?: boolean; now?: Date } = {}): void {
  const rec = new ClimbRecorder(
    { save: () => store.data, update: (fn) => store.update(fn), now: () => opts.now ?? NOW },
    id,
    !!opts.night,
    true,
  )
  rec.begin((getLevel(id) as NonNullable<ReturnType<typeof getLevel>>).route[0])
  rec.send()
}

/** Close the app (it saves on the way out) and open it again from what was stored. */
function relaunch(storage: MemoryStorage, store: Store): Store {
  store.flush()
  return new Store(storage)
}

const n = (id: LevelId) => PITCH_IDS.indexOf(id as (typeof PITCH_IDS)[number]) + 1

describe('going on to the next pitch, through the climb, the save and a relaunch', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it.each(PITCH_IDS.slice(1).map((id) => [n(id), id] as const))(
    'Pitch %i opens once Pitch n − 1 is sent and the cairn holds n − 2 stones',
    (pitch, id) => {
      const { storage, store } = device()
      store.update((d) => withStones(d, pitch - 2, at(2026, 10, 1, 9)))
      for (const below of PITCH_IDS.slice(0, pitch - 1)) sendThrough(store, below)
      const again = relaunch(storage, store)
      expect(totalStones(again.data)).toBe(pitch - 2)
      expect(lockReason(again.data, id)).toBeNull()
      expect(isPitchOpen(again.data, id)).toBe(true)
    },
  )

  it.each(PITCH_IDS.slice(2).map((id) => [n(id), id] as const))(
    'Pitch %i stays hidden one stone short, and says exactly that',
    (pitch, id) => {
      const { storage, store } = device()
      store.update((d) => withStones(d, pitch - 3, at(2026, 10, 1, 9)))
      for (const below of PITCH_IDS.slice(0, pitch - 1)) sendThrough(store, below)
      const again = relaunch(storage, store)
      expect(lockReason(again.data, id)).toEqual({ needStones: 1, needPitch: null })
    },
  )

  it.each(PITCH_IDS.slice(1).map((id) => [n(id), id] as const))(
    'Pitch %i stays hidden with enough stones while the pitch below is not sent',
    (pitch, id) => {
      const { storage, store } = device()
      store.update((d) => withStones(d, pitch - 2, at(2026, 10, 1, 9)))
      for (const below of PITCH_IDS.slice(0, pitch - 2)) sendThrough(store, below)
      const again = relaunch(storage, store)
      expect(lockReason(again.data, id)).toEqual({ needStones: 0, needPitch: PITCH_IDS[pitch - 2] })
    },
  )

  it('a new climber: Pitch 1 → Pitch 2 opens; Pitch 2 → Pitch 3 waits for one stone; one brave thing opens it', () => {
    const { storage, store } = device()
    expect(nextLockedPitch(store.data)).toBe('p02')
    sendThrough(store, 'p01')
    let s = relaunch(storage, store)
    expect(isPitchOpen(s.data, 'p02')).toBe(true)
    sendThrough(s, 'p02')
    s = relaunch(storage, s)
    expect(lockReason(s.data, 'p03')).toEqual({ needStones: 1, needPitch: null })
    s.update((d) => doBrave(d, NOW))
    s = relaunch(storage, s)
    expect(isPitchOpen(s.data, 'p03')).toBe(true)
  })

  it('the send is saved even when the app is closed straight after the top (no wait for the debounce)', () => {
    const { storage, store } = device()
    sendThrough(store, 'p01')
    // pagehide / visibilitychange flush, then the app is gone.
    const s = relaunch(storage, store)
    expect(s.data.pitches.p01?.sends).toBe(1)
    expect(isPitchOpen(s.data, 'p02')).toBe(true)
  })

  it('the sun going down never hides an open pitch (it only ends today’s climbing)', () => {
    const { storage, store } = device()
    store.update((d) => {
      d.parent.dailyClimbMinutes = 20
      withStones(d, 1, at(2026, 10, 1, 9))
    })
    sendThrough(store, 'p01')
    sendThrough(store, 'p02')
    store.update((d) => addClimbSeconds(d, 25 * 60, NOW))
    const s = relaunch(storage, store)
    expect(isSunset(s.data, NOW)).toBe(true)
    expect(isPitchOpen(s.data, 'p03')).toBe(true)
  })

  it('still hidden: a fourth brave thing today waits for tomorrow, so it is not a stone yet', () => {
    const { storage, store } = device()
    sendThrough(store, 'p01')
    sendThrough(store, 'p02')
    sendThrough(store, 'p03')
    sendThrough(store, 'p04')
    // Pitch 5 needs 3 stones. Three today count; a fourth waits.
    store.update((d) => {
      for (let i = 0; i < 2; i++) doBrave(d, NOW)
    })
    let s = relaunch(storage, store)
    expect(lockReason(s.data, 'p05')).toEqual({ needStones: 1, needPitch: null })
    s.update((d) => {
      doBrave(d, NOW)
      doBrave(d, NOW)
    })
    s = relaunch(storage, s)
    expect(totalStones(s.data)).toBe(3)
    expect(isPitchOpen(s.data, 'p05')).toBe(true)
    expect(lockReason(s.data, 'p06')).toEqual({ needStones: 1, needPitch: 'p05' })
  })

  it('still hidden: a pitch climbed in test mode does not count once test mode is off', () => {
    const { storage, store } = device()
    store.update((d) => void (d.testMode = true))
    sendThrough(store, 'p01')
    store.update((d) => void (d.testMode = false))
    const s = relaunch(storage, store)
    expect(s.data.pitches.p01?.sends ?? 0).toBe(0)
    expect(lockReason(s.data, 'p02')).toEqual({ needStones: 0, needPitch: 'p01' })
  })

  it('still hidden: a pitch sent only by moonlight does not open the next by day', () => {
    const { storage, store } = device()
    sendThrough(store, 'p01', { night: true })
    const s = relaunch(storage, store)
    expect(lockReason(s.data, 'p02')).toEqual({ needStones: 0, needPitch: 'p01' })
  })
})
