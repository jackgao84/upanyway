/**
 * Something hard (Decision 107): what this visit holds in memory, and which box it keeps things in.
 *
 * - `draft`: words she hasn't decided about yet. Memory only, so a swipe back doesn't lose them and a reload
 *   forgets them. They belong to one game: after "Start over" (in this tab or another) or another game's
 *   backup, the save's `createdAt` differs and they are dropped, never offered to the next climber.
 * - `saving`: a keep still on its way, so the list can wait for it.
 * - Test mode has its own session and box, in memory, emptied whenever the switch moves (like the other
 *   test-mode memories): hers never show there, and a test note never shows up later.
 */
import { hardThings, memoryBox, type HardBox } from '../storage/hardThings'
import type { SaveData } from '../storage/schema'

export interface HardSession {
  readonly box: HardBox
  readonly test: boolean
  draft: string
  saving: Promise<unknown> | null
  /**
   * She has made a card and hasn't said the iPad is back with her: every way to her words asks that first,
   * even after a swipe took the card away.
   */
  handed: boolean
  /** What just happened, for the goat to answer on #/hard. */
  news: 'hardKept' | 'hardLetGo' | null
}

const fresh = (box: HardBox, test: boolean): HardSession => ({ box, test, draft: '', saving: null, handed: false, news: null })

let owner = ''
let hers = fresh(hardThings, false)
let test = fresh(memoryBox(), true)

export function hardSession(d: SaveData): HardSession {
  if (d.testMode) return test
  if (d.createdAt !== owner) {
    owner = d.createdAt
    hers = fresh(hardThings, false)
  }
  return hers
}

/** Words waiting for her to decide, or still being kept: a reload now would lose them. */
export function hasHardDraft(d: SaveData): boolean {
  const s = hardSession(d)
  return s.draft.trim() !== '' || s.saving !== null
}

/** Test mode's memory, cleared with the other test-mode memories. */
export function clearTestHard(): void {
  test = fresh(memoryBox(), true)
}
