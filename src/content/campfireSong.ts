/**
 * The goat's new song for Campfire Night (part two of the story, chapter 7): a second original tune
 * written for this game, gentler and a little slower than the festival song (COURAGE.campfireBpm), in
 * D major pentatonic (D E F# A B) over D, G, A and Bm. One bar of count-in clicks, an eight-bar verse,
 * a four-bar chorus and a two-bar ending: 60 beats, about 47 s.
 *
 * Bar CAMPFIRE_FORGOT_BAR is the word the goat forgets: it hums that bar softly while the chords and the
 * pulse carry on, and then picks the song back up. The ending sags and wobbles a little. Both are on
 * purpose: a slip someone can hear, and a song that is still a song.
 */
import type { Bar } from './festivalSong'

const D = [50, 54, 57] as const
const G = [55, 59, 62] as const
const A = [57, 61, 64] as const
const Bm = [47, 50, 54] as const

const D4 = 62
const E4 = 64
const Fs4 = 66
const A4 = 69
const B4 = 71
const D5 = 74
const E5 = 76

export const CAMPFIRE_SONG: readonly Bar[] = [
  // Verse
  { melody: [[A4, 1], [Fs4, 1], [A4, 2]], chord: D },
  { melody: [[B4, 1], [A4, 1], [Fs4, 2]], chord: G },
  { melody: [[E4, 1], [Fs4, 1], [A4, 1], [B4, 1]], chord: Bm },
  { melody: [[A4, 3], [0, 1]], chord: A },
  { melody: [[D5, 1], [B4, 1], [A4, 2]], chord: D },
  { melody: [[B4, 2], [D5, 2]], chord: G },
  // The forgotten word: hummed, not sung.
  { melody: [[E5, 1], [D5, 1], [B4, 1], [A4, 1]], chord: A, hum: true },
  { melody: [[A4, 3], [0, 1]], chord: D },
  // Chorus
  { melody: [[B4, 1], [D5, 1], [E5, 2]], chord: G },
  { melody: [[D5, 1], [B4, 1], [A4, 2]], chord: D },
  { melody: [[Fs4, 1], [A4, 1], [B4, 1], [A4, 1]], chord: Bm },
  { melody: [[E4, 2], [Fs4, 2]], chord: A },
  // Ending: a little wobbly.
  { melody: [[A4, 1], [B4, 1], [A4, 1], [Fs4, 1]], chord: G },
  { melody: [[E4, 1], [D4, 3]], chord: D, wobble: true },
]

/** The bar (0-based, after the count-in) where the goat forgets a word and hums. */
export const CAMPFIRE_FORGOT_BAR = CAMPFIRE_SONG.findIndex((b) => b.hum)
