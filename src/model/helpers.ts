/**
 * The ranger station and the camp desk (courage update, part 3): which misty sections she has asked
 * about, the moved trail, and what each helper can be asked about now.
 *
 * Test mode plays all of it and writes none of it: what she asks in test mode is remembered for this
 * visit only (so the mist lifts and the trail opens while she tries it out), never in her save.
 */
import { MIST_SECTIONS, mistSectionById, type HelperId, type MistSection } from '../content/helpers'
import type { LevelId } from '../game/types'
import type { SaveData } from '../storage/schema'
import { isPitchOpen } from './unlocks'

/** Asked in test mode: this visit only. */
const testAsked = new Set<string>()
const TRAIL = 'trail'

export function isSectionRead(d: SaveData, id: string): boolean {
  return d.helpers.read.includes(id) || (d.testMode && testAsked.has(id))
}

export function sectionsOn(levelId: LevelId): MistSection[] {
  return MIST_SECTIONS.filter((s) => s.level === levelId)
}

/** The misty section above this camp, if she hasn't asked about it yet. */
export function unreadSectionAbove(d: SaveData, levelId: LevelId, campId: string): MistSection | null {
  return sectionsOn(levelId).find((s) => s.belowCamp === campId && !isSectionRead(d, s.id)) ?? null
}

/** The moved trail still blocks this pitch (by day). Never in test mode, never once she has asked. */
export function isTrailClosed(d: SaveData, levelId: LevelId): boolean {
  return !d.testMode && d.helpers.closedTrail === levelId && !d.helpers.trailAsked
}

/** The moved trail, for the camp desk's topics (in test mode too, so it can be tried out). */
export function movedTrail(d: SaveData): LevelId | null {
  const id = d.helpers.closedTrail
  if (!id) return null
  if (d.testMode) return testAsked.has(TRAIL) ? null : id
  return d.helpers.trailAsked ? null : id
}

export type AskTopic = { kind: 'mist'; section: MistSection; again: boolean } | { kind: 'trail'; pitch: LevelId }

/**
 * What she can ask this helper about now, most useful first: the moved trail (the desk), misty
 * sections on open pitches she hasn't asked about, then ones she has (asking again is always fine).
 */
export function topicsFor(d: SaveData, helper: HelperId): AskTopic[] {
  const out: AskTopic[] = []
  const trail = movedTrail(d)
  if (helper === 'desk' && trail && isPitchOpen(d, trail)) out.push({ kind: 'trail', pitch: trail })
  const mine = MIST_SECTIONS.filter((s) => s.helper === helper && isPitchOpen(d, s.level))
  for (const s of mine) if (!isSectionRead(d, s.id)) out.push({ kind: 'mist', section: s, again: false })
  for (const s of mine) if (isSectionRead(d, s.id)) out.push({ kind: 'mist', section: s, again: true })
  return out
}

/** The topic a link names (`?about=p02:c3` or `?about=trail`), if this helper can answer it. */
export function topicFromParam(d: SaveData, helper: HelperId, about: string | null): AskTopic | null {
  if (!about) return null
  if (about === TRAIL) {
    const pitch = d.helpers.closedTrail
    return helper === 'desk' && pitch ? { kind: 'trail', pitch } : null
  }
  const section = mistSectionById(about)
  if (!section || section.helper !== helper) return null
  return { kind: 'mist', section, again: isSectionRead(d, section.id) }
}

/**
 * She asked. Her question counts (the First Question badge), the mist on that section lifts for good,
 * or the moved trail is open. Test mode: remembered for this visit only, nothing written.
 */
export function recordAsk(d: SaveData, topic: AskTopic, now: Date): void {
  if (d.testMode) {
    testAsked.add(topic.kind === 'trail' ? TRAIL : topic.section.id)
    return
  }
  d.stats.questions++
  if (topic.kind === 'trail') {
    if (!d.helpers.trailAsked) d.helpers.trailAsked = now.toISOString()
  } else if (!d.helpers.read.includes(topic.section.id)) {
    d.helpers.read.push(topic.section.id)
  }
}

/** Forget this visit's test-mode asking (tests; switching test mode). */
export function clearTestAsked(): void {
  testAsked.clear()
}
