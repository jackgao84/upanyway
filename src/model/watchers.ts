/**
 * Watchers (courage update, part 4): which pitches have them out, where each one sits, her guess for
 * the run in progress, and the tally of guessed vs really.
 *
 * Which pitches: by day, from `watchers.from` (the next pitch to open when the update first loaded)
 * and every second pitch after it, so "some pitches". Never at night. Test mode: every pitch, and a
 * guess made there is kept for this visit only (nothing written to her save).
 */
import { DOING_GROUP, WATCHER_SETS, type WatcherGroup, type WatcherSpec } from '../content/watchers'
import { getLevel } from '../game/levels'
import { PITCH_IDS, WORLD_W, type Level, type LevelId } from '../game/types'
import type { SaveData } from '../storage/schema'

const testGuesses = new Map<LevelId, number>()

const indexOf = (id: LevelId): number => PITCH_IDS.indexOf(id as (typeof PITCH_IDS)[number])

export function hasWatchers(d: SaveData, levelId: LevelId, night: boolean): boolean {
  const i = indexOf(levelId)
  if (night || i < 0) return false
  if (d.testMode) return true
  const from = d.watchers.from
  if (!from) return false
  const f = indexOf(from)
  return i >= f && (i - f) % 2 === 0
}

/** A watcher in place: its ledge's top (world units) and the x it stands at. */
export interface Watcher extends WatcherSpec {
  id: string
  x: number
  y: number
}

/** Keep a watcher's little ledge clear of the route's ledges and holds near its wall. */
const CLEAR_X = 74
const CLEAR_Y = 52

function clear(level: Level, side: 'left' | 'right', y: number): boolean {
  return level.elements.every((e) => {
    const x0 = e.kind === 'ledge' ? e.x : e.x - 20
    const x1 = e.kind === 'ledge' ? e.x + e.w : e.x + 20
    const nearWall = side === 'left' ? x0 < CLEAR_X : x1 > WORLD_W - CLEAR_X
    return !nearWall || Math.abs(e.y - y) > CLEAR_Y
  })
}

/** The watchers on a pitch, each on a ledge at its wall that is clear of the route. */
export function watchersOn(levelId: LevelId): Watcher[] {
  const level = getLevel(levelId)
  if (!level) return []
  const set = WATCHER_SETS[level.zone]
  const start = level.elements.find((e) => e.id === level.route[0])?.y ?? 0
  const top = level.elements.find((e) => e.id === level.route[level.route.length - 1])?.y ?? level.height
  return set.map((spec, i) => {
    let y = Math.round(start + (top - start) * spec.at)
    // Nudge up, then down, until the spot by the wall is clear.
    for (let k = 1; k <= 8 && !clear(level, spec.side, y); k++) y += (k % 2 ? 1 : -1) * k * 18
    return { ...spec, id: `${levelId}:w${i}`, x: spec.side === 'left' ? 12 : WORLD_W - 12, y }
  })
}

export function guessFor(d: SaveData, levelId: LevelId): number | null {
  if (d.testMode) return testGuesses.get(levelId) ?? null
  const g = d.watchers.guesses[levelId]
  return typeof g === 'number' ? g : null
}

export function setGuess(d: SaveData, levelId: LevelId, n: number): void {
  const g = Math.max(0, Math.round(n))
  if (d.testMode) testGuesses.set(levelId, g)
  else d.watchers.guesses[levelId] = g
}

/** The send of a pitch with watchers out: her guess goes in the tally (and is cleared for next time). */
export function recordWatchedSend(d: SaveData, levelId: LevelId, now: Date): { guess: number | null } {
  const guess = guessFor(d, levelId)
  if (d.testMode) {
    testGuesses.delete(levelId)
    return { guess }
  }
  if (guess !== null) d.watchers.tally.push({ pitch: levelId, guess, at: now.toISOString() })
  delete d.watchers.guesses[levelId]
  return { guess }
}

/** How many did each thing: their own climbs, not looking, cheering. */
export function groupCounts(watchers: readonly WatcherSpec[]): Record<WatcherGroup, number> {
  const out: Record<WatcherGroup, number> = { own: 0, away: 0, cheer: 0 }
  for (const w of watchers) out[DOING_GROUP[w.doing]]++
  return out
}

export function tallyTotals(d: SaveData): { pitches: number; guessed: number; really: 0 } {
  return { pitches: d.watchers.tally.length, guessed: d.watchers.tally.reduce((n, t) => n + t.guess, 0), really: 0 }
}

export function clearTestGuesses(): void {
  testGuesses.clear()
}
