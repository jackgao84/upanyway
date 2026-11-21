/**
 * Everything the narrator says on screen for the courage update: the nerves meter, windy ledges, the
 * ranger station and camp desk, watchers, the goat's story screens and the Mountain Festival. (What
 * the goat says lives in goatLines.ts and goatStory.ts; what the helpers say in helpers.ts.)
 *
 * House rules (tests/unit/copyRules.test.ts, content.test.ts): plain words for a young climber,
 * curly apostrophes, no morals from the narrator, no scores, no timers, nothing that compares her
 * with anyone. Slots in curly brackets ({goat}, {n}) are filled with `fill()` (content/copy.ts).
 * tests/unit/review.test.ts lists every string here in REVIEW.md, grouped by feature.
 */

/** The breathing circle's words (nerves meter, windy ledges, the goat's night before). */
export const BREATH_WORDS = {
  in: 'Breathe in…',
  out: '…and out',
  label: 'A breathing circle. It grows as you breathe in and shrinks as you breathe out.',
} as const

/** 1. The nerves meter: before Big Leaps and Looks Scary moments. Never blocks a leap. */
export const NERVES_COPY = {
  /** Over the heart while it fills. */
  title: 'Thump, thump',
  label: 'Your heart is thumping. You can leap whenever you like.',
  excited: 'I’m excited!',
  breathe: 'Breathe',
  /** After "I'm excited!": the aiming line glows warm. */
  excitedDone: 'Jump power!',
  /** After a whole breath: the aiming line glows cool. */
  calmDone: 'Steady feet.',
  /** Under either: what changed. */
  helpNote: 'Your aiming line shows more of the leap.',
  done: 'Done',
  close: 'Close',
} as const

/** 2. Windy ledges: gusts that a breath settles. No timer, nothing to fail. */
export const WINDY_COPY = {
  title: 'Windy ledge',
  label: 'A windy ledge. The wind can’t move you. Breathe with the circle and it settles.',
  breathe: 'Breathe',
  /** After a whole breath. */
  calm: 'The wind settled down.',
  done: 'Done',
  close: 'Close',
} as const
