/**
 * Showing things before they feel finished (the improvement list), read from her own answers on done
 * brave things. Each is a list of her own things in her own words, newest first: never a total, a
 * percentage, a score or a streak, and rewards never read them.
 *
 * - unfinishedShown: things she did when they felt less than finished (`finished` 0–UNFINISHED_UP_TO),
 *   with how they went, so she can see for herself that unfinished things went OK.
 * - noticeGuesses: her guess before ("If you slip, will anyone notice?") beside what she said after
 *   ("Did anyone notice a slip?"), so real people join the game's watchers in Guessed vs really.
 */
import type { BraveNoticed, BraveOutcome, BraveThing, BraveWillNotice, SaveData } from '../storage/schema'

/** "Less than finished": up to 7 out of 10. */
export const UNFINISHED_UP_TO = 7

export interface UnfinishedShown {
  id: string
  text: string
  finished: number
  outcome: BraveOutcome
  noticed?: BraveNoticed
  doneAt: string
}

const doneNewestFirst = (d: SaveData): BraveThing[] =>
  d.brave.filter((b) => b.status === 'done' && b.outcome && b.doneAt).sort((a, b) => (b.doneAt ?? '').localeCompare(a.doneAt ?? ''))

export function unfinishedShown(d: SaveData): UnfinishedShown[] {
  return doneNewestFirst(d)
    .filter((b) => typeof b.finished === 'number' && b.finished <= UNFINISHED_UP_TO)
    .map((b) => ({
      id: b.id,
      text: b.text,
      finished: b.finished as number,
      outcome: b.outcome as BraveOutcome,
      ...(b.noticed ? { noticed: b.noticed } : {}),
      doneAt: b.doneAt as string,
    }))
}

export interface NoticeGuess {
  id: string
  text: string
  guess: BraveWillNotice
  really: BraveNoticed
  doneAt: string
}

/** Done things with both her guess and her answer afterwards ("I'm not sure" either side included). */
export function noticeGuesses(d: SaveData): NoticeGuess[] {
  return doneNewestFirst(d)
    .filter((b) => b.willNotice && b.noticed)
    .map((b) => ({ id: b.id, text: b.text, guess: b.willNotice as BraveWillNotice, really: b.noticed as BraveNoticed, doneAt: b.doneAt as string }))
}
