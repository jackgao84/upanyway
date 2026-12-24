/**
 * One extra question a time (the simpler log, Decision 105). Logging a brave thing used to ask every
 * optional question it had, up to thirteen screens; now it asks ONE, and they take turns, so over a few
 * brave things she still meets them all:
 *
 * - "I'll do it later" → one question looking ahead, kept on the plan: the hardest part, how finished it
 *   feels, or whether anyone will notice a slip.
 * - "I already did it!" (or "I did it!" on a plan) → one question looking back: what she'd change, did
 *   anyone notice a slip, what she'd tell a friend (only after a slip), or how finished it felt (only
 *   when she hasn't said).
 * - A plan with a guess about who will notice always gets "Did anyone notice a slip?", so the guess meets
 *   what really happened (the Weather Station pairs them).
 *
 * - Showing a project (Decision 106) asks how finished it feels, so she can see later that unfinished went
 *   fine; once she has said, the others take their turns.
 *
 * Which one is next is worked out from how many things she has logged, never stored and never random, and
 * it never looks at her numbers. Every one of them is optional and none changes a reward.
 */
import type { BraveOutcome, BraveWillNotice, SaveData } from '../storage/schema'

export type AheadQuestion = 'worry' | 'howFinished' | 'willNotice'
export type BackQuestion = 'learned' | 'noticed' | 'friend' | 'howFinished'

export const AHEAD_QUESTIONS: readonly AheadQuestion[] = ['worry', 'howFinished', 'willNotice']
export const BACK_QUESTIONS: readonly BackQuestion[] = ['learned', 'noticed', 'friend', 'howFinished']

/** A slip to be kind about: it went wobbly or flopped. */
export function wasSlip(outcome: BraveOutcome | null): boolean {
  return outcome === 'wobbly' || outcome === 'flopped'
}

/** The one question for a thing she is saving for later. */
export function aheadQuestion(d: SaveData, project = false): AheadQuestion {
  if (project) return 'howFinished'
  return AHEAD_QUESTIONS[d.brave.length % AHEAD_QUESTIONS.length]
}

/** What is already known about the thing she just did. */
export interface DoneSoFar {
  outcome: BraveOutcome | null
  /** Her guess when she planned it (null: none). */
  willNotice: BraveWillNotice | null
  /** She has already said how finished it felt. */
  saidFinished: boolean
  /** It is one of her projects. */
  project?: boolean
}

/** The one question for a thing she has done. */
export function backQuestion(d: SaveData, so: DoneSoFar): BackQuestion {
  if (so.willNotice) return 'noticed'
  if (so.project && !so.saidFinished) return 'howFinished'
  const fits = BACK_QUESTIONS.filter((q) => (q !== 'friend' || wasSlip(so.outcome)) && (q !== 'howFinished' || !so.saidFinished))
  const done = d.brave.filter((b) => b.status === 'done').length
  return fits[done % fits.length]
}
