/** The goat's story: when each chapter and the festival open, her advice, and the cairn's quote. */
import { describe, expect, it } from 'vitest'
import { COURAGE } from '../../src/game/tuning'
import {
  addAdvice,
  adviceToQuote,
  chapterNumber,
  chapterWait,
  isChapterOpen,
  markAdviceQuoted,
  markChapterPlayed,
  newChapter,
  openNextChapter,
  latestAdvice,
  recordFestivalShow,
  refreshStory,
  setFestivalDate,
  storyProgress,
} from '../../src/model/story'
import { CHAPTER_IDS } from '../../src/storage/schema'
import { DAY1, at, doBrave, fresh, withStones } from './fixtures'

const days = (n: number, from = DAY1): Date => new Date(from.getTime() + n * 86_400_000)

describe('progress', () => {
  it('counts stones added and pitches sent since the update loaded, never before', () => {
    const d = fresh()
    withStones(d, 4)
    d.stats.sends = 5
    d.story.baseStones = 4
    d.story.baseSends = 5
    expect(storyProgress(d)).toBe(0)
    doBrave(d, days(3))
    d.stats.sends += 2
    expect(storyProgress(d)).toBe(3)
  })

  it('never goes below zero (a restored backup with fewer stones)', () => {
    const d = fresh()
    d.story.baseStones = 9
    d.story.baseSends = 9
    expect(storyProgress(d)).toBe(0)
  })
})

describe('opening chapters', () => {
  it('chapter 1 is open straight away; nothing else is', () => {
    const d = fresh()
    expect(CHAPTER_IDS.map((id) => isChapterOpen(d, id))).toEqual([true, false, false, false, false, false, false, false])
    expect(newChapter(d)).toBe('c1')
  })

  it('the next chapter needs the last one played, the progress AND the day gap', () => {
    const d = fresh()
    const need = COURAGE.chapterProgress[1]
    // Progress and days, but chapter 1 not played.
    d.stats.sends = need
    expect(refreshStory(d, days(8))).toBeNull()
    expect(chapterWait(d, days(8))).toMatchObject({ id: 'c2', needPlay: true, needProgress: 0, needDays: 0 })
    markChapterPlayed(d, 'c1', DAY1)
    // Played and progress, but only 6 days.
    expect(refreshStory(d, days(6))).toBeNull()
    expect(chapterWait(d, days(6))?.needDays).toBe(1)
    // Played and 7 days, one progress short.
    d.stats.sends = need - 1
    expect(refreshStory(d, days(7))).toBeNull()
    expect(chapterWait(d, days(7))?.needProgress).toBe(1)
    // All three.
    d.stats.sends = need
    expect(refreshStory(d, days(7))).toBe('c2')
    expect(d.story.opened.c2).toBe(days(7).toISOString())
    expect(isChapterOpen(d, 'c2')).toBe(true)
    expect(newChapter(d)).toBe('c2')
  })

  it('each gap counts from when the chapter before it opened, one chapter at a time', () => {
    const d = fresh()
    d.stats.sends = 100
    markChapterPlayed(d, 'c1', DAY1)
    expect(refreshStory(d, days(30))).toBe('c2')
    // c2 opened on day 30: c3 waits until day 37 even though it is played at once.
    markChapterPlayed(d, 'c2', days(30))
    expect(refreshStory(d, days(36))).toBeNull()
    expect(refreshStory(d, days(37))).toBe('c3')
    expect(refreshStory(d, days(60)), 'c3 not played yet').toBeNull()
  })

  it('the festival also waits for the grown-ups’ date, when there is one', () => {
    const d = fresh()
    d.stats.sends = 100
    for (const id of ['c1', 'c2', 'c3', 'c4'] as const) {
      d.story.opened[id] = DAY1.toISOString()
      markChapterPlayed(d, id, DAY1)
    }
    expect(setFestivalDate(d, '2026-11-20')).toBe(true)
    expect(refreshStory(d, at(2026, 11, 19))).toBeNull()
    expect(chapterWait(d, at(2026, 11, 19))?.needDate).toBe('2026-11-20')
    expect(refreshStory(d, at(2026, 11, 20))).toBe('festival')
  })

  it('without a date the festival opens on progress and the gap alone', () => {
    const d = fresh()
    d.stats.sends = COURAGE.chapterProgress[4]
    for (const id of ['c1', 'c2', 'c3', 'c4'] as const) {
      d.story.opened[id] = DAY1.toISOString()
      markChapterPlayed(d, id, DAY1)
    }
    expect(refreshStory(d, days(COURAGE.chapterGapDays))).toBe('festival')
    // Next up is part two's first chapter, which waits for the festival to be played.
    expect(chapterWait(d, days(8))).toMatchObject({ id: 'c5', needPlay: true })
  })

  it('part two opens after the festival is played, a week on, with its own steps, and then runs in order', () => {
    const d = fresh()
    for (const id of ['c1', 'c2', 'c3', 'c4', 'festival'] as const) d.story.opened[id] = DAY1.toISOString()
    for (const id of ['c1', 'c2', 'c3', 'c4'] as const) markChapterPlayed(d, id, DAY1)
    d.stats.sends = COURAGE.chapterProgress[5]
    // Not until the festival has had a show.
    expect(refreshStory(d, days(30))).toBeNull()
    expect(chapterWait(d, days(30))).toMatchObject({ id: 'c5', needPlay: true, needProgress: 0, needDays: 0, needDate: '' })
    recordFestivalShow(d, DAY1)
    // The festival's date never holds part two back.
    setFestivalDate(d, '2099-01-01')
    expect(refreshStory(d, days(COURAGE.chapterGapDays - 1))).toBeNull()
    expect(refreshStory(d, days(COURAGE.chapterGapDays))).toBe('c5')
    markChapterPlayed(d, 'c5', days(7))
    // Chapter 6 needs its own steps and its own week.
    expect(chapterWait(d, days(14))).toMatchObject({ id: 'c6', needProgress: COURAGE.chapterProgress[6] - COURAGE.chapterProgress[5], needDays: 0 })
    d.stats.sends = COURAGE.chapterProgress[7]
    expect(refreshStory(d, days(13))).toBeNull()
    expect(refreshStory(d, days(14))).toBe('c6')
    markChapterPlayed(d, 'c6', days(14))
    expect(refreshStory(d, days(21))).toBe('c7')
    expect(newChapter(d)).toBe('c7')
    markChapterPlayed(d, 'c7', days(21))
    expect(chapterWait(d, days(60))).toBeNull()
  })

  it('chapters are numbered without the festival, so part two runs on from 5', () => {
    expect(CHAPTER_IDS.map(chapterNumber)).toEqual([1, 2, 3, 4, 0, 5, 6, 7])
    expect(COURAGE.chapterProgress).toHaveLength(CHAPTER_IDS.length)
  })

  it('a refused date changes nothing; an empty one clears it', () => {
    const d = fresh()
    expect(setFestivalDate(d, '2026-11-20')).toBe(true)
    expect(setFestivalDate(d, 'next Tuesday')).toBe(false)
    expect(d.story.festivalOpensOn).toBe('2026-11-20')
    expect(setFestivalDate(d, '')).toBe(true)
    expect(d.story.festivalOpensOn).toBe('')
  })

  it('grown-ups can open the next chapter now, whatever the rule says', () => {
    const d = fresh()
    expect(openNextChapter(d, DAY1)).toBe('c2')
    expect(openNextChapter(d, DAY1)).toBe('c3')
    expect(isChapterOpen(d, 'c3')).toBe(true)
    expect(openNextChapter(d, DAY1)).toBe('c4')
    expect(openNextChapter(d, DAY1)).toBe('festival')
    expect(openNextChapter(d, DAY1)).toBe('c5')
    expect(openNextChapter(d, DAY1)).toBe('c6')
    expect(openNextChapter(d, DAY1)).toBe('c7')
    expect(openNextChapter(d, DAY1)).toBeNull()
  })

  it('test mode opens everything and writes nothing', () => {
    const d = fresh()
    d.testMode = true
    expect(CHAPTER_IDS.every((id) => isChapterOpen(d, id))).toBe(true)
    d.stats.sends = 100
    expect(refreshStory(d, days(60))).toBeNull()
    markChapterPlayed(d, 'c1', DAY1)
    expect(d.story.played).toEqual({})
    expect(addAdvice(d, 'c1', 'Sing to me first', DAY1)).toBeNull()
    expect(d.story.advice).toEqual([])
    d.testMode = false
    expect(CHAPTER_IDS.map((id) => isChapterOpen(d, id))).toEqual([true, false, false, false, false, false, false, false])
  })
})

describe('her advice', () => {
  it('keeps what she typed as one trimmed line; empty text is ignored', () => {
    const d = fresh()
    expect(addAdvice(d, 'c1', '   ', DAY1)).toBeNull()
    expect(addAdvice(d, 'c1', '  Look at   me,\nnot them ', DAY1)?.text).toBe('Look at me, not them')
    expect(addAdvice(d, 'c2', 'x'.repeat(500), DAY1)?.text).toHaveLength(160)
    expect(d.story.advice.map((a) => a.chapter)).toEqual(['c1', 'c2'])
  })

  it('the cairn quotes it at most once a day, taking turns', () => {
    const d = fresh()
    expect(adviceToQuote(d, DAY1), 'nothing typed').toBeNull()
    addAdvice(d, 'c1', 'First', DAY1)
    addAdvice(d, 'c2', 'Second', DAY1)
    expect(adviceToQuote(d, DAY1)?.text).toBe('First')
    markAdviceQuoted(d, DAY1)
    expect(adviceToQuote(d, at(2026, 10, 3, 18)), 'same day').toBeNull()
    expect(adviceToQuote(d, days(1))?.text).toBe('Second')
    markAdviceQuoted(d, days(1))
    expect(adviceToQuote(d, days(2))?.text).toBe('First')
  })
})

describe('part two quotes her newest words', () => {
  it('latestAdvice is the newest thing she typed, or null', () => {
    const d = fresh()
    expect(latestAdvice(d)).toBeNull()
    addAdvice(d, 'c1', 'Sing to me first', DAY1)
    addAdvice(d, 'c5', 'Hum the bits you do not know', days(1))
    expect(latestAdvice(d)).toMatchObject({ chapter: 'c5', text: 'Hum the bits you do not know' })
  })
})
