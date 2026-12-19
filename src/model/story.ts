/**
 * The goat's stage fright (chapters 1–4 at camp), its finale the Mountain Festival, and part two,
 * "A new song" (chapters 5–7, after the festival): when each
 * part opens, what she has played, and the advice she typed for the goat.
 *
 * Opening rule (the owner's): progress = stones added to the cairn + pitches sent (stats.sends) since
 * this update first loaded (`story.since`, with the baselines the v3 → v4 migration saved). Chapter 1
 * is open from the start. Each later part opens once ALL of these hold:
 * - the part before it has been played (the story goes in order),
 * - progress ≥ COURAGE.chapterProgress[i],
 * - at least COURAGE.chapterGapDays days since the part before it opened,
 * - the festival only: today is on or after the grown-ups' optional "festival opens on" date.
 * A part is opened (its time saved) the first time the rule holds when the game looks (refreshStory, at
 * camp and on the story screen), so the next gap counts from then. Grown-ups can open the next part now
 * (openNextChapter), whatever the rule says. Once open, a part stays open; the festival replays freely.
 *
 * Test mode opens every part (a read-time override) and nothing played in test mode is saved.
 * Camp is never climbing time: none of this touches the daily sun.
 */
import { COURAGE } from '../game/tuning'
import { CHAPTER_IDS, MAX_ADVICE_CHARS, type ChapterId, type SaveData, type StoryAdvice } from '../storage/schema'
import { dayKey } from './clock'
import { totalStones } from './stones'

const DAY_MS = 24 * 60 * 60 * 1000

export const chapterIndex = (id: ChapterId): number => CHAPTER_IDS.indexOf(id)

/**
 * The number a chapter shows ("Chapter 5"): its place among the chapters, not counting the festival,
 * so part two runs on from 5. The festival itself has no number (0).
 */
export const chapterNumber = (id: ChapterId): number =>
  id === 'festival' ? 0 : CHAPTER_IDS.filter((c) => c !== 'festival').indexOf(id) + 1

/** The newest advice she typed for the goat (part two's Campfire Night quotes it back), or null. */
export function latestAdvice(d: SaveData): StoryAdvice | null {
  return d.story.advice.length ? d.story.advice[d.story.advice.length - 1] : null
}

/** Stones added + pitches sent since this update first loaded (never below 0). */
export function storyProgress(d: SaveData): number {
  const stones = Math.max(0, totalStones(d) - d.story.baseStones)
  const sends = Math.max(0, d.stats.sends - d.story.baseSends)
  return stones + sends
}

/** Open (playable) now. Test mode opens every part. */
export function isChapterOpen(d: SaveData, id: ChapterId): boolean {
  return d.testMode || !!d.story.opened[id]
}

export function isChapterPlayed(d: SaveData, id: ChapterId): boolean {
  return !!d.story.played[id]
}

/** The first part not opened yet, or null once the festival is open. */
export function nextClosedChapter(d: SaveData): ChapterId | null {
  return CHAPTER_IDS.find((id) => !d.story.opened[id]) ?? null
}

/** What still holds the next part back (all false = it opens on the next look). */
export interface ChapterWait {
  id: ChapterId
  /** The part before hasn't been played yet. */
  needPlay: boolean
  /** Progress still to go (0 = enough). */
  needProgress: number
  /** Whole days still to wait for the gap (0 = enough). */
  needDays: number
  /** The festival's date, when it is still ahead ('' = none or reached). */
  needDate: string
}

export function chapterWait(d: SaveData, now: Date): ChapterWait | null {
  const id = nextClosedChapter(d)
  if (!id) return null
  const i = chapterIndex(id)
  const prev = CHAPTER_IDS[i - 1]
  const prevOpened = Date.parse(d.story.opened[prev] ?? '')
  const gapMs = COURAGE.chapterGapDays * DAY_MS
  const elapsed = Number.isFinite(prevOpened) ? now.getTime() - prevOpened : 0
  const date = id === 'festival' ? d.story.festivalOpensOn : ''
  return {
    id,
    needPlay: !d.story.played[prev],
    needProgress: Math.max(0, (COURAGE.chapterProgress[i] ?? Infinity) - storyProgress(d)),
    needDays: elapsed >= gapMs ? 0 : Math.ceil((gapMs - elapsed) / DAY_MS),
    needDate: date && dayKey(now) < date ? date : '',
  }
}

/**
 * Open the next part if the rule holds now (one part at a time: the next one also needs this one
 * played). Returns the part it opened, or null. Never in test mode (it writes nothing there).
 */
export function refreshStory(d: SaveData, now: Date): ChapterId | null {
  if (d.testMode) return null
  const w = chapterWait(d, now)
  if (!w || w.needPlay || w.needProgress > 0 || w.needDays > 0 || w.needDate) return null
  d.story.opened[w.id] = now.toISOString()
  return w.id
}

/** Grown-ups' "Open the next chapter now". Returns the part it opened (null: everything is open). */
export function openNextChapter(d: SaveData, now: Date): ChapterId | null {
  const id = nextClosedChapter(d)
  if (!id) return null
  d.story.opened[id] = now.toISOString()
  return id
}

/** She finished a chapter (or the festival's show). Test mode saves nothing. */
export function markChapterPlayed(d: SaveData, id: ChapterId, now: Date): void {
  if (d.testMode) return
  if (!d.story.played[id]) d.story.played[id] = now.toISOString()
}

/** Keep what she typed for the goat (trimmed, one line). Empty text is ignored; test mode saves nothing. */
export function addAdvice(d: SaveData, chapter: ChapterId, text: string, now: Date): StoryAdvice | null {
  const clean = text.replace(/\s+/g, ' ').trim().slice(0, MAX_ADVICE_CHARS)
  if (!clean || d.testMode) return null
  const a: StoryAdvice = { chapter, text: clean, at: now.toISOString() }
  d.story.advice.push(a)
  return a
}

/**
 * Her advice to quote at the cairn after she logs a brave thing: one a day at most, taking turns
 * through everything she has typed. Null when there is none or one was quoted today already.
 */
export function adviceToQuote(d: SaveData, now: Date): StoryAdvice | null {
  const list = d.story.advice
  if (!list.length || d.story.quotedOn === dayKey(now)) return null
  return list[d.story.quoteNext % list.length]
}

export function markAdviceQuoted(d: SaveData, now: Date): void {
  d.story.quotedOn = dayKey(now)
  d.story.quoteNext = (d.story.quoteNext + 1) % Math.max(1, d.story.advice.length)
}

/** The grown-ups' festival date: '' clears it; anything but a YYYY-MM-DD day is refused (false). */
export function setFestivalDate(d: SaveData, day: string): boolean {
  if (day !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false
  d.story.festivalOpensOn = day
  return true
}

/** The newest part open and not played yet (camp's tile marks it), or null. */
export function newChapter(d: SaveData): ChapterId | null {
  if (d.testMode) return null
  return CHAPTER_IDS.find((id) => !!d.story.opened[id] && !d.story.played[id]) ?? null
}

// ---------------------------------------------------------------------------------------------
// The Mountain Festival (part 6)

/** A show started: the festival is played (the First Show badge's count). Test mode writes nothing. */
export function recordFestivalShow(d: SaveData, now: Date): void {
  if (d.testMode) return
  d.stats.festivals++
  markChapterPlayed(d, 'festival', now)
}

/** Tap-along calibration made in test mode: this visit only. */
let testLatency: number | null = null

/** How late her taps land after the beat on this device (ms), or null before "Tune the taps". */
export function festivalLatency(d: SaveData): number | null {
  return d.testMode && testLatency !== null ? testLatency : d.festival.latencyMs
}

export function setFestivalLatency(d: SaveData, ms: number): void {
  const v = Math.round(Math.min(COURAGE.latencyMaxMs, Math.max(COURAGE.latencyMinMs, ms)))
  if (d.testMode) testLatency = v
  else d.festival.latencyMs = v
}

export function clearTestLatency(): void {
  testLatency = null
}

/** Campfire Night's show is open once chapter 7 has been played (test mode: always). It records nothing. */
export function isCampfireOpen(d: SaveData): boolean {
  return d.testMode || isChapterPlayed(d, 'c7')
}
