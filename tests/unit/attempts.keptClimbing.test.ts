/** v6: one plain sentence on the Beta Map when she fell this run and kept climbing; never a number. */
import { describe, expect, it } from 'vitest'
import { keptClimbing } from '../../src/model/attempts'
import { CLIMB_COPY } from '../../src/screens/climb/copy'

describe('kept climbing after falls', () => {
  it('none, kept, or the same spot more than once', () => {
    expect(keptClimbing(null)).toBe('none')
    expect(keptClimbing({})).toBe('none')
    expect(keptClimbing({ a: 0 })).toBe('none')
    expect(keptClimbing({ a: 1, b: 1 })).toBe('kept')
    expect(keptClimbing({ a: 1, b: 3 })).toBe('sameSpot')
  })

  it('the words carry no number and no score', () => {
    for (const w of [CLIMB_COPY.map.kept, CLIMB_COPY.map.sameSpot]) expect(w).not.toMatch(/\d|score|best|record|well done|good job/i)
  })
})
