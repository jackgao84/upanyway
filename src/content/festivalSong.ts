/**
 * The goat's festival song (courage update, part 6): an original tune written for this game, in G
 * major pentatonic (G A B D E) over four friendly chords, 4/4 at COURAGE.festivalBpm. One bar of
 * count-in clicks, an eight-bar verse, an eight-bar chorus and a two-bar ending: 76 beats, about 52 s.
 *
 * Notes are [midi, beats]; midi 0 is a rest. Every bar adds up to 4 beats (tests). The goat sings the
 * melody (audio/festival.ts), soft chords and a gentle pulse play under it, and she taps every beat.
 */

export type Note = readonly [midi: number, beats: number]

/** The chord for each bar of the song (after the count-in), as midi notes for the pad. */
const G = [55, 59, 62] as const
const D = [50, 54, 57] as const
const Em = [52, 55, 59] as const
const C = [48, 52, 55] as const

export interface Bar {
  melody: readonly Note[]
  chord: readonly number[]
  /** The goat hums this bar softly instead of singing it (the forgotten word in Campfire Night). */
  hum?: boolean
  /** The last notes sag a little and wobble (Campfire Night's ending: a little wobbly, still a song). */
  wobble?: boolean
}

const B4 = 71
const A4 = 69
const G4 = 67
const D5 = 74
const E5 = 76
const G5 = 79

export const SONG: readonly Bar[] = [
  // Verse
  { melody: [[B4, 1], [A4, 1], [G4, 2]], chord: G },
  { melody: [[A4, 1], [B4, 1], [D5, 2]], chord: D },
  { melody: [[E5, 1], [D5, 1], [B4, 1], [A4, 1]], chord: Em },
  { melody: [[G4, 3], [0, 1]], chord: G },
  { melody: [[B4, 1], [D5, 1], [E5, 2]], chord: Em },
  { melody: [[D5, 1], [B4, 1], [A4, 2]], chord: D },
  { melody: [[G4, 1], [A4, 1], [B4, 1], [A4, 1]], chord: C },
  { melody: [[G4, 3], [0, 1]], chord: G },
  // Chorus
  { melody: [[D5, 1], [D5, 1], [E5, 1], [G5, 1]], chord: G },
  { melody: [[E5, 2], [D5, 2]], chord: C },
  { melody: [[B4, 1], [D5, 1], [E5, 1], [D5, 1]], chord: Em },
  { melody: [[B4, 2], [A4, 2]], chord: D },
  { melody: [[D5, 1], [D5, 1], [E5, 1], [G5, 1]], chord: G },
  { melody: [[G5, 2], [E5, 2]], chord: C },
  { melody: [[D5, 1], [B4, 1], [A4, 1], [B4, 1]], chord: D },
  { melody: [[G4, 4]], chord: G },
  // Ending
  { melody: [[B4, 1], [A4, 1], [B4, 1], [D5, 1]], chord: G },
  { melody: [[G4, 4]], chord: G },
]

export const BEATS_PER_BAR = 4
/** Count-in clicks before the singing starts (she can tap them too; nothing is counted either way). */
export const COUNT_IN = 4

/** Every beat she can tap, counting from the first count-in click (0) to the song's last beat. */
export function songBeats(song: readonly Bar[] = SONG): number {
  return COUNT_IN + song.length * BEATS_PER_BAR
}

export function midiHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}
