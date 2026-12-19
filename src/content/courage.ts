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

/**
 * 4. Watchers: the guess before the pitch, the reveal after it, and the Weather Station's tally.
 * Nobody ever laughs, so "really" is always 0, and the words say so plainly.
 */
export const WATCHERS_COPY = {
  title: 'Watchers!',
  intro: 'Climbers and animals are on the ledges nearby. If you fall, how many will laugh?',
  guessLabel: 'How many will laugh?',
  go: 'Let’s climb',
  revealTitle: 'What were they really doing?',
  /** Like the Fear Forecast's "Forecast 7. Really 2." */
  compare: 'Guessed {n}. Really 0.',
  /** A pitch with watchers out and no guess on record (a run started before they came). */
  nobody: 'Nobody laughed.',
  own: '{n} on their own climbs',
  ownOne: '1 on their own climb',
  away: '{n} not looking',
  awayOne: '1 not looking',
  cheer: '{n} cheering for you',
  cheerOne: '1 cheering for you',
  keepGoing: 'Keep going',
  /** What each one was doing (the reveal's labels). */
  doing: {
    climbing: 'Busy with their own climb',
    map: 'Reading a trail map. Not looking.',
    munching: 'Munching a seed. Not looking.',
    preening: 'Fluffing its feathers. Not looking.',
    napping: 'Having a nap. Not looking.',
    cheering: 'Cheering for you!',
  },
  /** For screen readers: who each one is. */
  kind: { climber: 'A climber', marmot: 'A marmot', bird: 'A bird', pika: 'A pika' },
  /** The Weather Station's tally. */
  tallyTitle: 'Guessed vs really',
  tallyCaption: 'How many you guessed would laugh if you fell, and how many really did.',
  tallyEmpty: 'Climb a pitch with watchers out, and your guesses show up here.',
  tallyPitch: 'Pitch {n}',
  tallyGuessed: 'Guessed {n}',
  tallyReally: 'Really 0',
  tallyTotals: 'Guessed, all together: {n}. Really, all together: 0.',
} as const

/** 5. The goat's stage fright: the story screens around the chapters (content/goatStory.ts). */
export const GOAT_STORY_COPY = {
  /** Camp's tile and the story screen's title. */
  title: '{goat}’s big song',
  intro: '{goat} has been asked to sing at the Mountain Festival. It’s excited, and it’s scared.',
  chapter: 'Chapter {n}',
  read: 'Read it',
  again: 'Read it again',
  newTag: 'New!',
  doneTag: 'Read',
  notYet: 'This part of the story is still on its way.',
  /** Camp's tile notes. */
  tileNew: 'A new chapter!',
  tileFestival: 'The festival is open!',
  ownWay: 'Say it my own way',
  ownLabel: 'Your words for {goat}',
  ownHint: 'Type it here',
  say: 'Tell {goat}',
  breatheDone: 'Done',
  closeTitle: 'End of chapter {n}',
  next: 'Next chapter',
  backToStory: 'Back to the story',
  camp: 'Back to camp',
  you: 'You',
  sceneLabel: 'You at camp, with {goat} peeking out of the backpack beside you.',
  /** Quoting her own words back (at the cairn after a brave thing, and before the festival). */
  remember: 'Remember what you told {goat}?',
  /** Part two's heading on the story screen, over chapter 5 (after the festival). */
  partTwo: 'Part two: A new song',
  partTwoBlurb: 'After the festival, {goat} writes a song of its own.',
} as const

/**
 * 6. The Mountain Festival: the goat sings, she taps the beat on a drum. No score of any kind: a missed
 * beat costs nothing, nothing is counted, and the show only ends early if she stops it.
 */
export const FESTIVAL_COPY = {
  title: 'The Mountain Festival',
  blurb: '{goat} sings by the lake. You tap the beat.',
  go: 'Go to the festival',
  again: 'Sing again',
  intro: 'Up on the stage by the lake, with all the goats watching. {goat} sings, and you tap the beat on your drum.',
  start: 'Start the song',
  tune: 'Tune the taps',
  tuneTitle: 'Tune the taps',
  tuneText: 'Tap the drum each time you hear a click. It helps the beat line up on this device.',
  tuneStart: 'Start the clicks',
  tuneAgain: 'Try again',
  tuneDone: 'Tuned!',
  tuneMissed: 'The clicks went by without enough taps. Try again any time.',
  tuneNoSound: 'Turn the sound on to hear the clicks.',
  tuneSkip: 'Not now',
  pad: 'Tap the beat',
  padLabel: 'The drum. Tap it in time with the music.',
  countIn: 'Get ready…',
  stop: 'Stop the show',
  soundOff: 'The sound is off. Tap the speaker at the top to hear the song.',
  endTitle: '{goat} sang the whole song!',
  endText: 'You tapped along on your drum, up on the stage.',
  keptGoingText: 'Some beats slipped by, and you kept drumming to the end.',
  stoppedTitle: 'The show stopped',
  stoppedText: 'You can sing again any time.',
  story: 'Back to the story',
  camp: 'Back to camp',
  sceneLabel: 'The festival stage by the lake: {goat} out of the backpack, singing, and you drumming beside it, with goats watching.',
} as const

/**
 * Campfire Night's show (after chapter 7): the festival's drum and tuning, with its own words. Words not
 * here are the festival's (the drum, the tuning, the sound note).
 */
export const CAMPFIRE_COPY = {
  title: 'Campfire Night',
  blurb: '{goat} sings its new song by the fire. You tap the beat.',
  go: 'Play Campfire Night',
  again: 'Sing it again',
  intro: 'Round the fire, with friends watching. {goat} sings its new song, and you tap the beat on your drum.',
  endTitle: '{goat} sang its new song!',
  endText: 'You drummed along by the fire, wobbly bits and all.',
  stoppedText: 'You can sing it again any time.',
  sceneLabel: 'Campfire Night: {goat} singing its new song by the fire from the backpack beside you, and you drumming, with friends watching.',
} as const

/** The scrappy sign (v6): a minute's drawing with no undo, hung at camp exactly as drawn. */
export const SIGN_COPY = {
  tile: 'Scrappy sign',
  title: 'Scrappy sign',
  intro: 'Draw a sign for camp. You have about a minute, and there’s no rubbing out: it goes up just as you draw it.',
  canvasLabel: 'Your sign. Draw on it with your finger.',
  colours: 'Colours',
  colour: (n: number) => `Colour ${n}`,
  ringLabel: 'About how long is left to draw',
  hang: 'Hang it up',
  hungTitle: 'Your sign is up at camp',
  another: 'Draw another sign',
  camp: 'Back to camp',
  boardTitle: 'Signs at camp',
  boardEmpty: 'No signs yet. Yours will hang here.',
  signLabel: 'A scrappy sign',
  cantHang: 'This sign couldn’t be hung on this device. You can draw another one.',
} as const

/**
 * The trail call (v6, held back until February or a grown-up opens it, and offered after two scrappy
 * signs): one short hum or sung line, one take, no retake. The sound stays on this device.
 */
export const TRAIL_CALL_COPY = {
  tile: 'Trail call',
  title: 'Trail call',
  intro: 'Record one short hum or a line of a song, about ten seconds. One take, no retake: it plays at camp just as it comes out.',
  record: 'Record my trail call',
  recording: 'Recording…',
  stop: 'Done',
  ringLabel: 'How much of the ten seconds is used',
  play: 'Play my trail call',
  made: 'Your trail call is ready at camp.',
  noMic: 'This device can’t record right now, so nothing was saved. You can try again any time.',
  missing: 'Your trail call was made on another device, or this one has lost it. You can record one here.',
  camp: 'Back to camp',
} as const
