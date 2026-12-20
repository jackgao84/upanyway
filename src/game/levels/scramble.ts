/**
 * The scramble line (v6, the improvement list; held back: model/extras.ts). On a few pitches with a
 * Big Leap, one extra hold sits between the take-off and the landing, so the same way up can also be
 * done as two smaller, easier hops. It reaches the same landing, the same top and the same send, and
 * nothing on the Beta Map marks it as different: it is drawn like any other hold.
 *
 * The holds live here, apart from the pitch files, so the pitches (and their saved solutions and
 * hashes) are exactly as they were while the line is closed. tests/levels/scramble.test.ts proves with
 * the real physics that each hop is forgiving and easier than the leap it splits, and that no saved
 * solution on the pitch lands anywhere different with the hold out.
 *
 * Positions came from a search with the validator's own solver (each hop's landing fraction higher
 * than the Big Leap's, nothing else on the pitch disturbed).
 */
import type { Hold, Level, LevelId } from '../types'
import { hold } from './build'

export interface ScrambleLine {
  /** The Big Leap it splits: take-off and landing (both on the route). */
  from: string
  to: string
  holds: Hold[]
}

export const SCRAMBLE: Partial<Record<LevelId, ScrambleLine[]>> = {
  p03: [{ from: 'c2', to: 'hop', holds: [hold('scr1', 100, 1065, { style: 'knob' })] }],
  p13: [{ from: 'c1', to: 'g1', holds: [hold('scr1', 200, 560, { style: 'knob' })] }],
  p15: [{ from: 'c2', to: 'g2', holds: [hold('scr1', 200, 1200, { style: 'knob' })] }],
}

/** The pitch with its scramble line's holds added (the same pitch when it has none). */
export function withScramble(level: Level): Level {
  const lines = SCRAMBLE[level.id as LevelId]
  if (!lines?.length) return level
  return { ...level, elements: [...level.elements, ...lines.flatMap((l) => l.holds)] }
}
