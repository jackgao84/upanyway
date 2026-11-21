/**
 * The ranger station and the camp desk (courage update, part 3): practice asking a grown-up for help.
 *
 * Every helper is staff at a desk or a station (never a stranger on the trail), kind, and glad she
 * asked. She picks what to say from three ways of saying it, or types it her own way; whatever she
 * picks, the helper answers warmly and specifically, then gives the beta.
 *
 * Misty sections: a stretch of a pitch hidden in mist from below (it "can't be read from the
 * ground"), from the camp under it up to the next camp. The mist is only drawn: the ledges and holds
 * are where they always are, the validator is unchanged, and she can still leap into it. Asking a
 * helper lifts it for good (`SaveData.helpers.read`). The steps of the beta are worked out from the
 * level data (stepWords), so they always match the rock.
 *
 * Slots: {n} (a pitch number). Curly apostrophes on screen. REVIEW.md §4.3 lists every line.
 */
import type { Level, LevelElement, LevelId } from '../game/types'

export type HelperId = 'ranger' | 'desk'

export interface Helper {
  id: HelperId
  /** Her name on the screen's bubbles. */
  name: string
  /** The place (the screen's title). */
  place: string
  /** Hello, when she arrives. */
  greet: string
}

export const HELPERS: Record<HelperId, Helper> = {
  ranger: {
    id: 'ranger',
    name: 'Ranger Maple',
    place: 'Ranger station',
    greet: 'Hello there, climber! Welcome to the ranger station. What can I help with?',
  },
  desk: {
    id: 'desk',
    name: 'Fern',
    place: 'Camp desk',
    greet: 'Hi! I’m Fern, at the camp desk. Ask me anything about the trails.',
  },
}

export interface MistSection {
  /** `<pitch>:<camp>`, kept in SaveData.helpers.read once asked about. */
  id: string
  level: LevelId
  /** The camp she stands on when the mist hides the way up (the stretch starts above it). */
  belowCamp: string
  /** Who knows the way. */
  helper: HelperId
}

/**
 * Which stretches are misty, and who to ask. Pitches 1–3 have one each, so it comes straight away.
 * Never Cloud Steps (fog of its own), never a Looks Scary or Big Leap stretch, never a windy ledge
 * (tests/unit/helpers.test.ts).
 */
export const MIST_SECTIONS: readonly MistSection[] = [
  { id: 'p01:c2', level: 'p01', belowCamp: 'c2', helper: 'desk' },
  { id: 'p02:c3', level: 'p02', belowCamp: 'c3', helper: 'ranger' },
  { id: 'p03:c3', level: 'p03', belowCamp: 'c3', helper: 'ranger' },
  { id: 'p04:c3', level: 'p04', belowCamp: 'c3', helper: 'desk' },
  { id: 'p06:c3', level: 'p06', belowCamp: 'c3', helper: 'desk' },
  { id: 'p10:c2', level: 'p10', belowCamp: 'c2', helper: 'ranger' },
  { id: 'p12:c2', level: 'p12', belowCamp: 'c2', helper: 'desk' },
  { id: 'p16:c3', level: 'p16', belowCamp: 'c3', helper: 'ranger' },
]

export function mistSectionById(id: string): MistSection | undefined {
  return MIST_SECTIONS.find((s) => s.id === id)
}

/** The route elements a section hides: everything after its camp, up to (not including) the next camp. */
export function mistCovers(level: Level, section: MistSection): LevelElement[] {
  const i = level.route.indexOf(section.belowCamp)
  const out: LevelElement[] = []
  for (const id of level.route.slice(i + 1)) {
    const el = level.elements.find((e) => e.id === id)
    if (!el || (el.kind === 'ledge' && el.camp)) break
    out.push(el)
  }
  return out
}

/** The camp at the top of the stretch (where the beta's last step lands). */
export function mistTop(level: Level, section: MistSection): LevelElement | undefined {
  const i = level.route.indexOf(section.belowCamp) + mistCovers(level, section).length + 1
  return level.elements.find((e) => e.id === level.route[i])
}

/** Her ways to ask, and how the helper answers each (the first line of the answer). */
export interface AskChoice {
  says: string
  reply: string
}

export const ASK = {
  /** About a misty section ({n} = the pitch). */
  mist: [
    { says: 'Excuse me. I can’t see the way up on Pitch {n}. Can you help?', reply: 'Of course I can! I’m really glad you asked.' },
    { says: 'Hi! Do you know how to get past the misty bit on Pitch {n}?', reply: 'I do! Thanks for coming to ask.' },
    { says: 'Um… sorry to bother you. I’m stuck in the mist on Pitch {n}.', reply: 'You’re not bothering me one bit. I’m glad you came!' },
  ] as readonly AskChoice[],
  /** After her own words, about a misty section. */
  mistOwn: 'Thanks for asking! I’m glad you came to me.',
  /** Then the beta. */
  mistIntro: 'That stretch hides in the mist from below. Here’s the way up:',

  /** The moved trail ({n} = the pitch it leads to). Only at the camp desk. */
  trail: [
    { says: 'Excuse me. The trail to Pitch {n} is closed. Where did it go?', reply: 'Ah, yes! I’m so glad you asked.' },
    { says: 'Hi! I can’t find the trail to Pitch {n}. Has it moved?', reply: 'It has! Good thing you came to ask.' },
    { says: 'Um… the trail I always take is blocked. Can you help?', reply: 'Of course I can. I’m glad you came to me.' },
  ] as readonly AskChoice[],
  trailOwn: 'Thanks for asking! Let me show you.',
  trailWhy: 'A tree came down in the last storm, so we moved the trail. It goes round by the waterfall now.',
  trailWay: 'Follow the blue flags past the waterfall, then up the wooden steps to Pitch {n}.',

  /** Saying thanks (optional: she can just go). */
  thanks: ['Thank you!', 'Thanks, that really helps!'] as readonly string[],
  thanksReply: 'You’re very welcome. Come back any time you have a question.',
  /** Asked again about a stretch she has asked about before. */
  again: 'Happy to go over it again! Here’s the way up:',
  /** Nothing to ask about here right now. */
  nothing: {
    ranger: 'All the trails are clear today. If anything looks tricky, come and ask me.',
    desk: 'Nothing’s closed and nothing’s misty right now. My desk is here whenever you need it.',
  } as Record<HelperId, string>,
} as const

/**
 * One step of the beta, in plain words, from where she leaps to where she lands: how big a leap
 * ("a small hop", "a leap", "a long leap"), which way ("straight up", "up and to the left", "across to
 * the right") and what she lands on ("a ledge", "a hold to hang from", "the next camp").
 */
export const STEP_WORDS = {
  size: { small: 'A small hop', mid: 'A leap', long: 'A long leap' },
  way: { up: 'straight up', upLeft: 'up and to the left', upRight: 'up and to the right', left: 'across to the left', right: 'across to the right' },
  to: { ledge: 'to a ledge', hold: 'to a hold to hang from', camp: 'to the next camp' },
} as const

export function stepWords(from: LevelElement, to: LevelElement): string {
  const fx = from.kind === 'ledge' ? from.x + from.w / 2 : from.x
  const tx = to.kind === 'ledge' ? to.x + to.w / 2 : to.x
  const dx = tx - fx
  const dy = to.y - from.y
  const dist = Math.hypot(dx, dy)
  const w = STEP_WORDS
  const size = dist < 130 ? w.size.small : dist < 210 ? w.size.mid : w.size.long
  const way = Math.abs(dx) < 35 ? w.way.up : dy < 40 ? (dx < 0 ? w.way.left : w.way.right) : dx < 0 ? w.way.upLeft : w.way.upRight
  const onto = to.kind === 'hold' ? w.to.hold : to.camp ? w.to.camp : w.to.ledge
  return `${size} ${way}, ${onto}.`
}

/** The whole beta for a section: one line per leap, from its camp to the camp above. */
export function sectionSteps(level: Level, section: MistSection): string[] {
  const chain = [level.elements.find((e) => e.id === section.belowCamp), ...mistCovers(level, section), mistTop(level, section)].filter(
    (e): e is LevelElement => !!e,
  )
  const out: string[] = []
  for (let i = 0; i + 1 < chain.length; i++) out.push(stepWords(chain[i], chain[i + 1]))
  return out
}
