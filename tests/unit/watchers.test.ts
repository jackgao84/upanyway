/** Watchers: who is out, where, what they do (never laughing), and the guessed-vs-really tally. */
import { afterEach, describe, expect, it } from 'vitest'
import { CAN_DO, DOING_GROUP, WATCHER_SETS } from '../../src/content/watchers'
import { WATCHERS_COPY } from '../../src/content/courage'
import { PITCHES } from '../../src/game/levels'
import { WORLD_W } from '../../src/game/types'
import {
  clearTestGuesses,
  groupCounts,
  guessFor,
  hasWatchers,
  recordWatchedSend,
  setGuess,
  tallyTotals,
  watchersOn,
} from '../../src/model/watchers'
import { DAY1, fresh } from './fixtures'
import { plain } from './voice'

afterEach(() => clearTestGuesses())

describe('who watches', () => {
  it('every crowd has someone on their own climb, someone not looking, and someone cheering', () => {
    for (const [zone, set] of Object.entries(WATCHER_SETS)) {
      const g = groupCounts(set)
      expect(g.own, zone).toBeGreaterThan(0)
      expect(g.away, zone).toBeGreaterThan(0)
      expect(g.cheer, zone).toBeGreaterThan(0)
      for (const w of set) expect(CAN_DO[w.kind], `${zone}: a ${w.kind} ${w.doing}`).toContain(w.doing)
    }
  })

  it('nobody laughs, points or frowns: there is no such thing for them to do', () => {
    const doings = Object.keys(DOING_GROUP)
    for (const d of doings) expect(d).not.toMatch(/laugh|point|frown|giggl|smirk|stare|judg/)
    const words = JSON.stringify(WATCHERS_COPY.doing).toLowerCase()
    expect(words).not.toMatch(/laugh|point|frown|giggl|smirk|stare|judg/)
    // "Really" is always 0, and the words say so.
    expect(WATCHERS_COPY.compare).toContain('Really 0')
    expect(WATCHERS_COPY.tallyReally).toBe('Really 0')
  })

  it('stand on little ledges at the walls, clear of the route', () => {
    for (const level of PITCHES) {
      const ws = watchersOn(level.id)
      expect(ws.length, level.id).toBe(WATCHER_SETS[level.zone].length)
      for (const w of ws) {
        expect(w.x === 12 || w.x === WORLD_W - 12, w.id).toBe(true)
        for (const e of level.elements) {
          const x0 = e.kind === 'ledge' ? e.x : e.x - 20
          const x1 = e.kind === 'ledge' ? e.x + e.w : e.x + 20
          const nearWall = w.side === 'left' ? x0 < 74 : x1 > WORLD_W - 74
          if (nearWall) expect(Math.abs(e.y - w.y), `${w.id} vs ${e.id}`).toBeGreaterThan(52)
        }
      }
    }
  })
})

describe('which pitches', () => {
  it('start on the pitch named when the update loaded, then every second pitch; never at night', () => {
    const d = fresh()
    d.watchers.from = 'p04'
    const out = PITCHES.filter((l) => hasWatchers(d, l.id, false)).map((l) => l.id)
    expect(out).toEqual(['p04', 'p06', 'p08', 'p10', 'p12', 'p14', 'p16'])
    expect(hasWatchers(d, 'p04', true)).toBe(false)
    expect(hasWatchers(d, 'lesson', false)).toBe(false)
  })

  it('a new game: from Pitch 2; none when `from` is null; everywhere in test mode', () => {
    const d = fresh()
    expect(d.watchers.from).toBe('p02')
    expect(hasWatchers(d, 'p01', false)).toBe(false)
    expect(hasWatchers(d, 'p02', false)).toBe(true)
    d.watchers.from = null
    expect(PITCHES.some((l) => hasWatchers(d, l.id, false))).toBe(false)
    d.testMode = true
    expect(PITCHES.every((l) => hasWatchers(d, l.id, false))).toBe(true)
  })
})

describe('the guess and the tally', () => {
  it('a guess waits for the send, then joins the tally (really: always 0)', () => {
    const d = fresh()
    expect(guessFor(d, 'p02')).toBeNull()
    setGuess(d, 'p02', 3)
    expect(guessFor(d, 'p02')).toBe(3)
    expect(recordWatchedSend(d, 'p02', DAY1)).toEqual({ guess: 3 })
    expect(d.watchers.tally).toEqual([{ pitch: 'p02', guess: 3, at: DAY1.toISOString() }])
    expect(guessFor(d, 'p02'), 'cleared for the next climb').toBeNull()
    setGuess(d, 'p04', 1)
    recordWatchedSend(d, 'p04', DAY1)
    expect(tallyTotals(d)).toEqual({ pitches: 2, guessed: 4, really: 0 })
  })

  it('a send with no guess on record adds nothing', () => {
    const d = fresh()
    expect(recordWatchedSend(d, 'p02', DAY1)).toEqual({ guess: null })
    expect(d.watchers.tally).toEqual([])
  })

  it('test mode keeps the guess for this visit only and writes nothing', () => {
    const d = fresh()
    d.testMode = true
    setGuess(d, 'p05', 2)
    expect(guessFor(d, 'p05')).toBe(2)
    expect(recordWatchedSend(d, 'p05', DAY1)).toEqual({ guess: 2 })
    expect(d.watchers).toEqual({ from: 'p02', guesses: {}, tally: [] })
    expect(d.helpers.closedTrail, 'one new thing at a time: the moved trail is Pitch 3’s').toBe('p03')
  })

  it('the reveal’s words never score her guess', () => {
    for (const t of Object.values(WATCHERS_COPY).flatMap((v) => (typeof v === 'string' ? [v] : Object.values(v)))) {
      expect(plain(t)).not.toMatch(/right|wrong|correct|score|points|well done|good guess/)
    }
  })
})
