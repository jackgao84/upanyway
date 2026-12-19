/**
 * Showing things before they feel finished (v6): the Weather Station's "Before it felt finished" list,
 * "Will anyone notice? In real life", and a plan's own no-more-changes day. Her own things, newest
 * first, never a total; nothing she answers changes her stones or badges.
 */
import { describe, expect, it } from 'vitest'
import { evaluateBadges } from '../../src/model/badges'
import { UNFINISHED_UP_TO, noticeGuesses, unfinishedShown } from '../../src/model/showing'
import { addBraveThing, completeBraveThing, totalStones } from '../../src/model/stones'
import { PLANS_COPY } from '../../src/screens/log/copy'
import { WEATHER_COPY } from '../../src/screens/cairn/copy'
import { DAY1, at, fresh } from './fixtures'
import { plain } from './voice'

function did(d: ReturnType<typeof fresh>, text: string, when: Date, extra: { finished?: number; willNotice?: 'nobody' | 'someone' | 'everyone' | 'unsure'; noticed?: 'nobody' | 'someone' | 'none' | 'unsure' } = {}) {
  const b = addBraveThing(d, { text, forecast: 6, finished: extra.finished ?? null, willNotice: extra.willNotice ?? null }, when)
  completeBraveThing(d, b.id, { really: 3, whatHappened: 'It was fine', outcome: 'wobbly', noticed: extra.noticed ?? null }, when)
  return b
}

describe('before it felt finished', () => {
  it('lists done things that felt 7 or less finished, newest first, with how they went', () => {
    const d = fresh()
    did(d, 'Sang the chorus', at(2026, 10, 1), { finished: 4 })
    did(d, 'Showed my drawing', at(2026, 10, 3), { finished: 2, noticed: 'someone' })
    did(d, 'Read my story', at(2026, 10, 2), { finished: 9 })
    did(d, 'Said hi', at(2026, 10, 4))
    addBraveThing(d, { text: 'My solo', forecast: 8, finished: 3 }, at(2026, 10, 5))
    const list = unfinishedShown(d)
    expect(list.map((u) => u.text)).toEqual(['Showed my drawing', 'Sang the chorus'])
    expect(list[0]).toMatchObject({ finished: 2, outcome: 'wobbly', noticed: 'someone' })
    expect(UNFINISHED_UP_TO).toBe(7)
  })
})

describe('will anyone notice? in real life', () => {
  it('pairs her guess before with what she saw after, only when she answered both', () => {
    const d = fresh()
    did(d, 'Sang the chorus', at(2026, 10, 1), { finished: 4, willNotice: 'everyone', noticed: 'nobody' })
    did(d, 'Showed my drawing', at(2026, 10, 2), { finished: 2, willNotice: 'someone' })
    did(d, 'Read my story', at(2026, 10, 3), { noticed: 'someone' })
    expect(noticeGuesses(d)).toEqual([expect.objectContaining({ text: 'Sang the chorus', guess: 'everyone', really: 'nobody' })])
  })
})

describe('rewards never read them', () => {
  it('the same stones and badges whatever she answers', () => {
    const run = (answers: Parameters<typeof did>[3]) => {
      const d = fresh()
      did(d, 'Sang the chorus', DAY1, answers)
      return { stones: totalStones(d), badges: evaluateBadges(d, DAY1).sort() }
    }
    const plain1 = run({})
    expect(run({ finished: 1, willNotice: 'everyone', noticed: 'someone' })).toEqual(plain1)
    expect(run({ finished: 10, willNotice: 'nobody', noticed: 'nobody' })).toEqual(plain1)
  })
})

describe('the words', () => {
  it('nothing sums her up: no totals, scores or percentages', () => {
    const words = [WEATHER_COPY.unfinishedTitle, WEATHER_COPY.unfinishedCaption, WEATHER_COPY.noticeTitle, WEATHER_COPY.noticeCaption]
    for (const w of words) expect(plain(w), w).not.toMatch(/score|%|percent|total|times|streak|stars?\b|well done|good job/i)
  })

  it('a lock day is her plan in her words, never a deadline she can miss', () => {
    expect(PLANS_COPY.lock.before('Sat 3 Jan')).toBe('No more changes after Sat 3 Jan. Then I just practise.')
    for (const w of [PLANS_COPY.lock.after, PLANS_COPY.lock.text, PLANS_COPY.lock.before('Sat 3 Jan')]) {
      expect(plain(w), w).not.toMatch(/late|overdue|missed|deadline|too late|hurry/i)
    }
  })
})
