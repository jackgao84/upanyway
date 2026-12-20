/**
 * The goat's stage fright (courage update, part 5): a story in four chapters at camp, then the
 * Mountain Festival (part 6). The goat (the name she gave it, {goat}) has been asked to sing at the
 * Mountain Festival, and it is scared of all the other goats watching. She coaches it: at each turn she
 * picks one of three things to say, or types her own. What she types is kept (SaveData.story.advice) and
 * quoted back to her at the cairn and before the festival.
 *
 * The rule (the owner's reject): the goat's fear is never solved by being told not to be scared. None
 * of her choices says that, and every reply keeps the fear in the room: still scared, and going anyway.
 * What she types gets a reply that thanks her and keeps the fear honest too, whatever she wrote.
 *
 * At camp the goat stays in her backpack until Sky Lake, like everywhere else (Decision 54). The one
 * exception is the festival itself: it climbs out and stands on the stage by itself to sing, with her
 * drumming beside it (the owner's choice; the backpack rule is about climbing).
 *
 * Part two, "A new song" (chapters 5–7, after the festival): the goat writes a new song and won't sing
 * it because "it isn't ready yet". She coaches it to sing it unfinished, to people it knows. On
 * Campfire Night it forgets a word, someone notices, it keeps singing, and it is still fine and worth
 * doing. The ending is wobbly on purpose: a perfect performance would teach the wrong lesson. Before it
 * goes up, the goat quotes her own words back to her (a RecallBeat), never a promise that it will go well.
 *
 * Goat lines ≤ 12 words with {goat} filled (tests/unit/goatStory.test.ts); written with straight
 * apostrophes, shown curly (goatVoice.typeset). REVIEW.md §4.5 and §4.6 list every line.
 */
import type { ChapterId } from '../storage/schema'
import type { GoatMood } from '../ui/goatBubble'

/** Someone says something (the goat, Fern at the festival desk), or a line sets the scene. */
export interface SayBeat {
  who: 'goat' | 'helper' | 'scene'
  text: string
  mood?: GoatMood
}

/** Her turn: three things she could say, the goat's reply to each, and its reply to her own words. */
export interface CoachBeat {
  ask: string
  options: readonly { says: string; reply: string }[]
  /** The goat's reply when she types her own advice (it is kept and quoted back later). */
  own: string
}

/** The breathing circle, with the goat (chapter 4): optional, she can tap Done any time. */
export interface BreatheBeat {
  breathe: true
  /** The goat after a whole breath. */
  after: string
}

/**
 * The goat quotes her own words back to her (part two): `intro` from the goat, then the newest advice
 * she typed for it, shown as hers. When she never typed any (or in test mode), the goat says `none`.
 */
export interface RecallBeat {
  recall: true
  intro: string
  none: string
}

export type Beat = SayBeat | CoachBeat | BreatheBeat | RecallBeat

export interface Chapter {
  id: Exclude<ChapterId, 'festival'>
  title: string
  /** One line under the title on the story screen. */
  blurb: string
  beats: readonly Beat[]
  /** The last line on the chapter's closing card (from the goat). */
  close: string
}

export const CHAPTERS: readonly Chapter[] = [
  {
    id: 'c1',
    title: 'The poster',
    blurb: 'Something new on the camp notice board.',
    beats: [
      { who: 'scene', text: 'A new poster is up on the camp notice board: MOUNTAIN FESTIVAL. Songs by the lake. Singers wanted!' },
      { who: 'goat', text: 'A festival! With singing! I LOVE singing.', mood: 'happy' },
      { who: 'goat', text: 'Wait. Singing means standing up there. With everyone looking.', mood: 'scared' },
      { who: 'goat', text: 'All those goats. All those eyes. My tummy is doing flips.', mood: 'wobbly' },
      { who: 'goat', text: "I want to sing. I'm scared to sing. Both at once!", mood: 'wobbly' },
      // Before her first advice: what she tells the goat can be read by her grown-ups (the grown-ups'
      // story page lists it), so they can cheer her on too. Said warmly, once, here.
      { who: 'goat', text: "Psst! Your grown-ups can read what you tell me. They'll cheer too!", mood: 'happy' },
      {
        ask: 'What could help {goat} when it feels like everyone is looking?',
        options: [
          { says: 'Practise in front of just me first.', reply: 'Just you? I can do just you. Baa-la-la!' },
          { says: 'Find one friendly face and sing to them.', reply: "One friendly face. I'll pick yours. Or a kind marmot." },
          { says: 'You can feel wobbly and still sing.', reply: 'Wobbly AND singing. My two best things. Okay!' },
        ],
        own: "I'm keeping that in the backpack with me. Thank you.",
      },
      { who: 'goat', text: "I'm still scared. But I'm going to sign up. Gulp!", mood: 'wobbly' },
      { who: 'scene', text: '{goat} writes its name on the poster, very small, at the bottom.' },
    ],
    close: 'My name is on the poster. My knees know it.',
  },
  {
    id: 'c2',
    title: 'The squeak',
    blurb: 'Practice time, with an audience of marmots.',
    beats: [
      { who: 'scene', text: 'Practice time by the fire. Three marmots wander over to listen.' },
      { who: 'goat', text: 'An audience already? Eek. Okay. Here goes.', mood: 'scared' },
      { who: 'goat', text: 'La la laaa, la la la-SQUEAK!', mood: 'giggly' },
      { who: 'goat', text: 'I squeaked. Right in the middle. Everyone heard.', mood: 'wobbly' },
      { who: 'goat', text: 'My face is hot. I want to hide in the backpack.', mood: 'scared' },
      {
        ask: 'What could {goat} do after a squeak?',
        options: [
          { says: 'Say “oops” and keep singing.', reply: 'Oops! And… keep going. La la laaa. Still singing!' },
          { says: 'Start that line again, nice and slow.', reply: 'Start again. Slowly. La… la… laaa. My knees liked that.' },
          { says: 'Squeaks happen to everyone. Try the next bit.', reply: 'Next bit. La la LA! My ears are still pink.' },
        ],
        own: "I'll try that. My ears are still hot, though.",
      },
      { who: 'scene', text: 'The marmots are still munching. One of them claps a tiny paw.' },
      { who: 'goat', text: "They didn't even mind. I'm still scared of squeaking.", mood: 'calm' },
    ],
    close: 'I squeaked and kept singing. Scared the whole time.',
  },
  {
    id: 'c3',
    title: 'The festival desk',
    blurb: 'A question for the grown-up at the desk.',
    beats: [
      { who: 'scene', text: 'The festival has a desk by the lake. Fern from the camp desk is helping out.' },
      { who: 'goat', text: 'I want to try the real stage before the festival.', mood: 'calm' },
      { who: 'goat', text: "But I'd have to ask at the desk. A grown-up!", mood: 'scared' },
      { who: 'goat', text: 'What if Fern is busy? What if I say it wrong?', mood: 'wobbly' },
      {
        ask: 'What could {goat} say at the desk?',
        options: [
          { says: '“Excuse me. Could I try the stage, please?”', reply: 'Excuse me… could I try the stage, please? I said it!' },
          { says: '“Hi! I’m singing at the festival. Can I practise up there?”', reply: "Hi! I'm singing at the… can I practise up there? Phew." },
          { says: 'Wave hello first, then ask.', reply: 'Wave first. Hello! Um… could I try the stage?' },
        ],
        own: "I'll say it like you said. Here I go, knees and all.",
      },
      { who: 'helper', text: 'I’m so glad you asked! Lots of singers like a practice first.' },
      { who: 'helper', text: 'The stage is free after lunch. It’s all yours.' },
      { who: 'goat', text: 'Fern was glad I asked! My knees are still knocking.', mood: 'happy' },
    ],
    close: 'Asking was scary. Now I get a practice on the stage.',
  },
  {
    id: 'c4',
    title: 'The night before',
    blurb: 'The festival is tomorrow.',
    beats: [
      { who: 'scene', text: 'The night before the festival. Stars over camp. Nobody is asleep yet.' },
      { who: 'goat', text: 'Festival tomorrow. My heart is going boom boom boom.', mood: 'wobbly' },
      { who: 'goat', text: "Is that scared? Or excited? They feel the same!", mood: 'scared' },
      {
        ask: 'What could {goat} do with a boom-boom heart?',
        options: [
          { says: 'Call it excited. It’s singing power!', reply: 'EXCITED! Boom boom means ready. Still a bit scared too.' },
          { says: 'Breathe with me: in slowly, out slower.', reply: "Okay. Let's breathe. You go first?" },
          { says: 'Remember the squeak? You kept going.', reply: 'I squeaked and kept going. I can do that again.' },
        ],
        own: "I'll take that with me to the festival.",
      },
      { breathe: true, after: 'In… and out. Heart still booming, just a bit slower.' },
      { who: 'goat', text: 'Will you tap the beat for me tomorrow? Up on the stage?', mood: 'calm' },
    ],
    close: "Tomorrow we sing. I'm scared. I'm going anyway.",
  },
  // Part two: "A new song" (after the festival).
  {
    id: 'c5',
    title: 'Not ready yet',
    blurb: 'A new song in a little songbook.',
    beats: [
      { who: 'scene', text: 'The festival is over. By the fire, {goat} is scribbling in a little songbook.' },
      { who: 'goat', text: "I'm writing a NEW song. My very own!", mood: 'happy' },
      { who: 'helper', text: 'Campfire Night is next week. Would anyone like to sing?' },
      { who: 'goat', text: "Me? My new song? But it isn't ready yet!", mood: 'scared' },
      { who: 'goat', text: 'The middle is wobbly. The end has no words.', mood: 'wobbly' },
      { who: 'goat', text: 'What if everyone hears the wobbly bits?', mood: 'wobbly' },
      {
        ask: '{goat} says the song isn’t ready yet. What could you say?',
        options: [
          { says: 'Sing the bits you have. Hum the rest.', reply: 'Hum the rest. Hmm-hmm. My tummy still flips, though.' },
          { says: 'Songs get ready by being sung.', reply: 'Ready comes after singing? Not before? My ears went pink.' },
          { says: 'Show it to just me first, wobbly bits and all.', reply: 'Just you. Wobbly bits and all. Gulp. Okay.' },
        ],
        own: "I'll keep that in my songbook. My knees are listening.",
      },
      { who: 'goat', text: "I'll sing it at Campfire Night. Not ready. Still scared.", mood: 'wobbly' },
      { who: 'scene', text: '{goat} writes CAMPFIRE NIGHT at the top of the page, with a big wobbly star.' },
    ],
    close: "My song isn't ready. I said yes anyway. Knees knocking.",
  },
  {
    id: 'c6',
    title: 'The hum in the middle',
    blurb: 'A first try, with the ending still missing.',
    beats: [
      { who: 'scene', text: 'Practice by the fire. The three marmots are back, and Fern is listening too.' },
      { who: 'goat', text: "Here's my new song. The ending isn't written yet.", mood: 'scared' },
      { who: 'goat', text: 'La la laaa, la la… hmm-hmm-hmm… la!', mood: 'giggly' },
      { who: 'scene', text: 'One marmot tilts its head. It noticed the hum.' },
      { who: 'goat', text: "It noticed! It knows my song isn't finished!", mood: 'wobbly' },
      { who: 'helper', text: 'I noticed the hum too. I liked that bit.' },
      {
        ask: 'Someone noticed the unfinished bit. What could {goat} think?',
        options: [
          { says: 'They noticed, and they’re still smiling.', reply: 'Still smiling. Huh. Being noticed was okay.' },
          { says: 'An unfinished song is still a song.', reply: 'Still a song. A hummy one. My face is hot, though.' },
          { says: 'Practise singing it, not fixing it.', reply: 'Singing, not fixing. My hooves want to fix it. Okay.' },
        ],
        own: "I'll try thinking that. My ears are still pink.",
      },
      { who: 'goat', text: 'No more changes after the full moon. Then I just practise.', mood: 'calm' },
      { who: 'scene', text: 'The marmots hum along with the middle. Nobody minds that it’s a hum.' },
    ],
    close: "Someone noticed. I'm still scared. The song is still mine.",
  },
  {
    id: 'c7',
    title: 'Campfire Night',
    blurb: 'The new song, for everyone it knows.',
    beats: [
      { who: 'scene', text: 'Campfire Night. Stars out. Fern, the marmots and the other goats sit round the fire.' },
      { who: 'goat', text: 'They all know me. That makes it scarier, somehow.', mood: 'scared' },
      { who: 'goat', text: "What if I forget a word? They'll all hear.", mood: 'wobbly' },
      { recall: true, intro: 'You told me something once. I kept it in my songbook.', none: 'You helped me practise. I kept every bit of it.' },
      {
        ask: 'What could {goat} do if it forgets a word?',
        options: [
          { says: 'Hum that bit and keep going.', reply: 'Hum and keep going. Like the middle. I can do that.' },
          { says: 'Look at one friendly face, then carry on.', reply: 'One friendly face. Yours. Then carry on. Okay.' },
          { says: 'A slip doesn’t stop the song.', reply: 'The song keeps going. My knees keep knocking. Both!' },
        ],
        own: "I'll take that up with me. Knees and all.",
      },
      { breathe: true, after: 'In… and out. Still scared. Ready enough.' },
      { who: 'goat', text: 'Here goes. Scared and singing, at Campfire Night.', mood: 'scared' },
      { who: 'goat', text: 'La la laaa… la la… um… hmm-hmm… la!', mood: 'giggly' },
      { who: 'scene', text: '{goat} forgot a word in the middle. A marmot noticed, and blinked.' },
      { who: 'goat', text: 'I forgot a word! Everyone heard. I kept singing!', mood: 'wobbly' },
      { who: 'scene', text: 'The song ends, a little wobbly. Everyone stomps their hooves and paws.' },
      { who: 'helper', text: 'I heard the slip, and I loved the song. Both are true.' },
      { who: 'goat', text: "It wasn't perfect. It was mine. And I sang it.", mood: 'happy' },
    ],
    close: 'Not ready, still scared, and I sang it anyway.',
  },
]

/** The Mountain Festival (part 6): what the goat says around the song. */
export const FESTIVAL_GOAT = {
  /** On the festival's first screen, before she taps Start. */
  before: [
    "Everyone's here. All the goats. My knees are jelly.",
    "I'm going up anyway. Tap the beat with me?",
  ],
  /** Up on the stage, just before the first note. */
  start: 'Here we go. Scared and singing!',
  /** The song is over. */
  end: [
    'I sang! I was scared the whole song. I sang anyway!',
    'Did you hear them stomp? That means they liked it!',
  ],
  /** Instead of end[1], when some beats slipped by and she kept drumming anyway. */
  keptGoing: 'Some beats slipped by. We kept going, and the song went on!',
  /** She stopped the show early (that's allowed). */
  stopped: "We stopped. That's allowed. The stage will still be here.",
  /** A replay, before Start. */
  again: 'Again? My knees are still a bit wobbly. Yes!',
} as const

/**
 * Campfire Night's show (part two's playable ending, after chapter 7): the goat's new song, round the
 * fire. In the middle it forgets a word, hums, and keeps going; the song ends a little wobbly.
 */
export const CAMPFIRE_GOAT = {
  /** Before she taps Start. */
  before: ['My new song, at Campfire Night. It still feels unfinished.', 'Tap the beat with me? Slips and all.'],
  /** Just before the first note. */
  start: 'Here goes my new song. Scared and singing!',
  /** The bar it forgets: said as it hums. */
  forgot: 'I forgot a word! Hmm-hmm. Keep the beat going!',
  /** The song is over. */
  end: ['It was wobbly. It was mine. And I sang it!', 'A slip, a hum, and the song went on.'],
  /** Instead of end[1], when some of her beats slipped by too and she kept drumming. */
  keptGoing: 'Some beats slipped by for you too. We both kept going!',
  /** She stopped the show early (that's allowed). */
  stopped: "We stopped. That's allowed. The fire will still be here.",
  /** A replay, before Start. */
  again: "Again? It still isn't perfect. Let's sing it anyway!",
} as const

/** The scrappy sign at camp (v6): drawn for about a minute with no undo, hung as drawn. */
export const SIGN_GOAT = {
  before: 'Signs at camp are meant to be scrappy. Wobbly lines welcome!',
  after: "It's up! Scrappy and real. Everyone at camp can see it.",
} as const

/** The trail call at camp (v6): one short hum or sung line, one take, no retake. */
export const TRAIL_CALL_GOAT = {
  before: "One hum, one take. However it comes out, it's yours.",
  after: "That's your trail call. It plays at camp now.",
} as const

export function chapterById(id: ChapterId): Chapter | undefined {
  return CHAPTERS.find((c) => c.id === id)
}

export function isCoach(b: Beat): b is CoachBeat {
  return 'ask' in b
}

export function isBreathe(b: Beat): b is BreatheBeat {
  return 'breathe' in b
}

export function isRecall(b: Beat): b is RecallBeat {
  return 'recall' in b
}
