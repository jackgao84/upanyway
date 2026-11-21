/**
 * Windy ledges (courage update, part 2): one ordinary ledge on the route of most pitches where gusts
 * blow while she stands there. Pure looks and practice: the wind never moves her, never changes a leap
 * and nothing can go wrong; a whole breath with the breathing circle settles it.
 *
 * Kept out of the level data on purpose: a level's data is hashed into its validated solutions, and
 * these change nothing the validator checks. Rules (tests/unit/windyLedges.test.ts): a ledge on the
 * route, not a camp, crumbly ledge or rope bridge, not a Big Leap's take-off or landing, not a Looks
 * Scary spot (each moment gets one thing at a time), and never on a pitch with real wind (Gusty Ridge,
 * the summit), where a gust that doesn't push would teach her the wrong thing about the gusts that do.
 */
import type { LevelId } from '../game/types'

export const WINDY_LEDGES: Partial<Record<LevelId, readonly string[]>> = {
  p01: ['b3'],
  p02: ['b2'],
  p03: ['b2'],
  p04: ['b2'],
  p05: ['b1'],
  p06: ['f1'],
  p07: ['b2'],
  p08: ['b1'],
  p09: ['b2'],
  p13: ['b1'],
  p14: ['d1'],
  p15: ['b2'],
}

export function windyLedgesOf(levelId: LevelId): readonly string[] {
  return WINDY_LEDGES[levelId] ?? []
}
