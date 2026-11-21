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

/**
 * 3. The ranger station and the camp desk: the screen around the conversation, the climb's Ask
 * button, and the moved trail's card. (What the helpers say, and her choices, are in helpers.ts.)
 */
export const ASK_COPY = {
  /** Screen titles come from the helper (helpers.ts HELPERS: "Ranger station", "Camp desk"). */
  back: 'Back',
  topics: 'What would you like to ask about?',
  topicMist: 'The misty bit on Pitch {n}',
  topicTrail: 'Where did the trail to Pitch {n} go?',
  topicAgain: 'The misty bit on Pitch {n} (asked before)',
  pickLine: 'What will you say?',
  ownWay: 'Say it my own way',
  ownLabel: 'What you’d say',
  ownHint: 'Type it here',
  say: 'Say it',
  you: 'You',
  thanksPrompt: 'Say thanks?',
  betaTitle: 'The way up, Pitch {n}',
  step: 'Step {n}',
  sketchLabel: 'A sketch map: the way up past the mist, one numbered step at a time.',
  trailTitle: 'The new trail to Pitch {n}',
  trailSketchLabel: 'A sketch map: the old trail blocked by a fallen tree, and the new one round by the waterfall.',
  backToPitch: 'Back to Pitch {n}',
  climbPitch: 'Climb Pitch {n}',
  camp: 'Back to camp',
  /** The climb's button at the camp under a misty stretch. */
  askRanger: 'Ask at the ranger station',
  askDesk: 'Ask at the camp desk',
  /** The Trail Map's way to the ranger station, and camp's tile for the desk. */
  rangerStation: 'Ranger station',
  campDesk: 'Camp desk',
} as const

/** The moved trail: the card in place of the climb until she has asked where it went. */
export const TRAIL_COPY = {
  sign: 'TRAIL CLOSED',
  title: 'The trail has moved',
  text: 'The trail to Pitch {n} is closed, and the path you know is blocked.',
  ask: 'Ask at the camp desk',
  camp: 'Back to camp',
  label: 'A wooden sign across the path says Trail closed. A fallen tree lies behind it.',
} as const
