/**
 * Words on the Trail Map. Narrator copy: plain, warm, no morals, no clocks, no counts except the
 * stones a hidden part of the trail still needs. A hidden part of the trail says exactly what opens
 * it, with the number (Decision 89, the owner's change to the brief's "Add a stone to your cairn to
 * find the way."): "1 more stone opens this trail.", "Climb Pitch 4 to open this trail.", or both in
 * one sentence (the owner's rule, Decision 5). The trailhead card (map/trailhead.ts), the climb
 * screen's hidden-trail card and the Beta Map use the same words. The sunset card is the goat's own
 * line (content/goatLines.ts).
 */
import type { ZoneId } from '../../game/types'

export const ZONE_NAMES: Record<ZoneId, string> = {
  meadow: 'Meadow Slopes',
  hollow: 'Firefly Hollow',
  crumble: 'Crumble Cliffs',
  ridge: 'Gusty Ridge',
  cloud: 'Cloud Steps',
  summit: 'The Summit',
}

/** A title as the end of a sentence: no extra full stop after its own "?" or "!". */
const end = (title: string): string => (/[.!?…]$/.test(title) ? title : `${title}.`)

const HIDDEN = 'The trail ahead is hidden.'

const stonesWord = (n: number): string => `${n} more stone${n === 1 ? '' : 's'}`

/**
 * Exactly what opens a hidden part of the trail: `stones` more stones (0 = enough already) and/or
 * climbing Pitch `below` (0 = already sent). `target` names what opens ("this trail", "Pitch 3").
 * Digits, so the number can't be missed.
 */
function opens(stones: number, below: number, target: string): string {
  if (!below) return `${stonesWord(stones)} ${stones === 1 ? 'opens' : 'open'} ${target}.`
  if (!stones) return `Climb Pitch ${below} to open ${target}.`
  return `Climb Pitch ${below} and add ${stonesWord(stones)} to open ${target}.`
}

export const MAP_COPY = {
  title: 'Trail Map',
  /** Under the title; "pitch" is a glossary word (its first mention shows the definition). */
  introBefore: 'Tap a glowing ',
  introAfter: ' to climb it.',
  introNight: 'By moonlight, every part of the trail is open.',
  day: 'Day',
  night: 'Night',
  toggleLabel: 'Climb by day or by night',
  sceneLabel: (mountain: string) => `A map of ${mountain}, with Sky Lake at the very top.`,
  climb: (n: number) => `Climb Pitch ${n}`,
  climbNight: (n: number) => `Climb Pitch ${n} by moonlight`,
  replay: 'Watch the Sky Lake ending again',
  camp: 'Camp',
  skyLake: 'Sky Lake',
  youAreHere: 'You are here',
  marker: {
    sent: (n: number, title: string) => `Pitch ${n}, ${end(title)} Sent! Tap to climb it again.`,
    open: (n: number, title: string) => `Pitch ${n}, ${end(title)} Tap to climb.`,
    nightSent: (n: number, title: string) => `Pitch ${n}, ${end(title)} Sent by moonlight. Tap to climb it again.`,
    night: (n: number, title: string) => `Pitch ${n}, ${end(title)} Tap to climb by moonlight.`,
    hidden: (n: number) => `Pitch ${n}, hidden in the fog.`,
  },
  locked: {
    title: HIDDEN,
    /** The trailhead's headline: exactly what is missing ("1 more stone opens this trail."). */
    headline: (stones: number, below: number, target = 'this trail') => opens(stones, below, target),
    /** Under the headline, beside the row of stones: how many she has of how many it needs. */
    count: (have: number, need: number) => `This trail needs ${need} stone${need === 1 ? '' : 's'}. Your cairn has ${have}.`,
    how: 'Every real brave thing you do adds a stone.',
    cairn: 'Go to my cairn',
    climbBelow: (n: number) => `Climb Pitch ${n}`,
    ideas: 'Brave ideas to try',
    /** An idea button's accessible name. */
    idea: (text: string) => `Log this brave thing: ${text}`,
    ok: 'Not now',
    /** The map's big button when every open pitch is sent and the next one is hidden. */
    next: (n: number) => `What opens Pitch ${n}?`,
  },
} as const
