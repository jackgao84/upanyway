/**
 * Everything the goat says. The goat is a young mountain goat who is scared of heights and
 * rides along in her backpack: it IS the fear, coming along and saying so out loud, while the climb
 * goes on anyway. Dry, funny, a bit dramatic, and on her side. Written for an older kid: it says
 * "nervous", "pressure" and "big moment" more than "scared", and no baby talk (Decision 104).
 *
 * Voice rules (PROGRESS.md "Story/voice rules", checked by tests/unit/goatVoice.test.ts):
 * - Scared is allowed and named; going anyway is the move. Never tell her the feeling is wrong.
 * - No generic praise: say what the try actually was ("Try number 4 did it!").
 * - No disappointment, no "you failed", no telling her what she should do. Hints are offers.
 * - Every line ≤ 12 words with its slots filled. Plain English for a young climber (audience and reading level: see .brief/).
 * - Morals (`moral: true`) only at a camp, and the line picker allows at most one per camp arrival.
 *
 * Authoring: write apostrophes straight ('); the line picker (model/goatVoice.ts) turns them into
 * curly ones (’) for display. Use "…" for a trailing-off pause.
 *
 * Slots: {pose} (the fall pose's name), {n} (a count, only said when it is 2 or more), {goat} and
 * {mountain} (the names she typed), {thing} (the brave thing whose stone just went on, cut to its
 * first few words; write it inside “curly quotes”). A line whose slot has no value is skipped, so
 * every group also has slot-free lines.
 *
 * Teach by doing: outside the tagged `moral` camp lines, a line talks about THIS try (the chalk, the
 * rope, the goat's ears) and never states a general lesson ("attempts are how mountains get
 * climbed", "tricky means we're learning"). Never tell her a feeling is wrong or to ignore it.
 *
 * Tags narrow when a line can be said (lines without a tag can always be said):
 * - zone: only in that zone · scary: only at that Looks Scary moment · whipper: only for that kind
 *   of fall (rope catch, slip onto a lower spot, crumble)
 * - pack: talks from inside the backpack, so it is skipped while the goat climbs beside her (night)
 * - out: only while the goat climbs beside her
 * - scripted: one of the SCRIPTED story beats, said at its fixed moment through scriptedLine(); the
 *   picker never draws it, so a group's other lines are its variations
 */
import type { WhipperKind } from '../game/events'
import type { LooksScaryKind, ZoneId } from '../game/types'
import type { GoatMood } from '../ui/goatBubble'

export type GoatMoment =
  | 'aim'
  | 'aimBigLeap'
  | 'land'
  | 'bigLeapLanded'
  | 'bigLeapMissed'
  | 'fall'
  | 'repeatFall'
  | 'hintShort'
  | 'hintLong'
  | 'hintSteep'
  | 'hintFlat'
  | 'hintBumped'
  | 'hintGust'
  | 'hintCrumbled'
  | 'ghost'
  | 'looksScaryBefore'
  | 'looksScaryAfter'
  | 'campIdle'
  | 'campReached'
  | 'stoneAdded'
  | 'stoneWaiting'
  | 'cairnVisit'
  | 'cairnEmpty'
  | 'flopLogged'
  | 'notToday'
  | 'summit'
  | 'rope'
  | 'lesson'
  | 'meet'
  | 'hiddenHold'
  | 'sunset'
  | 'send'
  | 'firstCamp'
  | 'crumbleFound'
  | 'gustSoon'
  | 'hop'
  | 'betaOffer'
  | 'smaller'
  | 'planSaved'
  | 'projectStarted'
  | 'goLogged'
  // Something hard.
  | 'hardWritten'
  | 'hardKept'
  | 'hardLetGo'
  // The courage update.
  | 'nervesMeter'
  | 'nervesExcited'
  | 'nervesBreath'
  | 'windyLedge'
  | 'windCalm'
  | 'mistAhead'
  | 'askedHelper'
  | 'watchersBefore'
  | 'watchersAfter'
  | 'watchersFall'

export interface GoatLine {
  text: string
  /** A gentle one-line moral. Camp moments only; at most one per camp arrival. */
  moral?: true
  /** The bubble mood for this line (default: MOMENT_MOOD of its group). */
  mood?: GoatMood
  zone?: ZoneId
  scary?: LooksScaryKind
  whipper?: WhipperKind
  pack?: true
  out?: true
  scripted?: true
}

/**
 * Lines said at one fixed point of the story, in order. Screens read them through
 * `scriptedLine()` (model/goatVoice.ts), which adds the mood and curly apostrophes.
 */
export const SCRIPTED = {
  /** First run: the goat peeks out of the backpack (tap Next between lines). */
  meet: [
    "Oh. Hi. I'm a young mountain goat.",
    "Awkward fact about me: I'm scared of heights.",
    'I still want to see the top. Mind if I come anyway?',
  ],
  /** She has named the goat. */
  named: '{goat}. Yeah, that works.',
  /** She is naming her mountain. */
  mountain: "That's tall. My knees have opinions already.",
  /** The lesson's first step (and what the goat repeats if she waits). */
  lessonLeap: "Drag back, then let go. That's a leap.",
  /** The lesson's first leap landed. */
  lessonLanded: "First leap. Okay, I didn't hate that.",
  /** The lesson's fall practice: nothing is reachable from here, so every leap is a fall. */
  lessonFall: 'Now we practise falling. Leap anywhere you like.',
  /** The first time the rope ever catches her: why the rope is there. */
  ropeFirst: "The rope catches us. That's why climbers can try hard moves.",
  /** First run: brave means safe but scary. */
  brave: 'Like me in your backpack: nervous, but safe.',
  /** First run, last screen: off to Pitch 1. */
  cheer: "My knees are knocking. Going up anyway.",
  /** Her first visit to camp: where they are going. */
  firstCamp: "See the very top? That's Sky Lake. That's where we're going.",
  /** A plan gets "Not today". Exactly the brief's words. */
  notToday: "Not today. That's allowed.",
  /** A stone over the day's cap waits beside the cairn. */
  stoneWaiting: "The cairn's full for today. This stone goes on tomorrow.",
  /** The same, when more stones are already waiting and this one can't go on tomorrow. */
  stoneWaitingLater: "The cairn's full for today. This stone waits its turn.",
  /** The day's climbing time is used up. */
  sunset: "The sun's going down. The mountain will be here tomorrow.",
  /** A hidden hold showed up during a fall. */
  hiddenHold: 'Spotted a hold on the way down!',
  /** The Sky Lake finale, in order: arrive, the goat's own leap, the splash, both laughing. */
  finale: [
    'Sky Lake. We made it. I can see everything.',
    "My turn. Legs shaking. I'm going anyway.",
    'SPLASH. Straight in. Best flop I have ever done.',
    'Nervous the whole way up. Came anyway. Both of us.',
  ],
  /** Night summit send: the short ending, both splash in. */
  nightSplash: 'Both of us this time. Three, two, one… SPLASH!',
} as const

export type ScriptedKey = keyof typeof SCRIPTED

/** The bubble mood for each scripted line (one per line for the lists). */
export const SCRIPTED_MOOD: {
  [K in ScriptedKey]: (typeof SCRIPTED)[K] extends string ? GoatMood : readonly GoatMood[]
} = {
  meet: ['happy', 'scared', 'happy'],
  named: 'giggly',
  mountain: 'wobbly',
  lessonLeap: 'happy',
  lessonLanded: 'giggly',
  lessonFall: 'wobbly',
  ropeFirst: 'calm',
  brave: 'calm',
  cheer: 'wobbly',
  firstCamp: 'happy',
  notToday: 'calm',
  stoneWaiting: 'calm',
  stoneWaitingLater: 'calm',
  sunset: 'calm',
  hiddenHold: 'happy',
  finale: ['happy', 'wobbly', 'giggly', 'happy'],
  nightSplash: 'giggly',
}

/** The default bubble mood of each moment. */
export const MOMENT_MOOD: Record<GoatMoment, GoatMood> = {
  aim: 'wobbly',
  aimBigLeap: 'scared',
  land: 'happy',
  bigLeapLanded: 'happy',
  bigLeapMissed: 'giggly',
  fall: 'giggly',
  repeatFall: 'giggly',
  hintShort: 'calm',
  hintLong: 'calm',
  hintSteep: 'calm',
  hintFlat: 'calm',
  hintBumped: 'calm',
  hintGust: 'calm',
  hintCrumbled: 'calm',
  ghost: 'calm',
  looksScaryBefore: 'scared',
  looksScaryAfter: 'giggly',
  campIdle: 'calm',
  campReached: 'happy',
  stoneAdded: 'happy',
  stoneWaiting: 'calm',
  cairnVisit: 'calm',
  cairnEmpty: 'calm',
  flopLogged: 'calm',
  notToday: 'calm',
  summit: 'happy',
  rope: 'calm',
  lesson: 'happy',
  meet: 'happy',
  hiddenHold: 'happy',
  sunset: 'calm',
  send: 'happy',
  firstCamp: 'happy',
  crumbleFound: 'scared',
  gustSoon: 'wobbly',
  hop: 'giggly',
  betaOffer: 'calm',
  smaller: 'happy',
  planSaved: 'happy',
  projectStarted: 'happy',
  goLogged: 'calm',
  hardWritten: 'calm',
  hardKept: 'calm',
  hardLetGo: 'calm',
  nervesMeter: 'wobbly',
  nervesExcited: 'happy',
  nervesBreath: 'calm',
  windyLedge: 'wobbly',
  windCalm: 'calm',
  mistAhead: 'calm',
  askedHelper: 'happy',
  watchersBefore: 'scared',
  watchersAfter: 'happy',
  watchersFall: 'giggly',
}

const S = SCRIPTED
const M = SCRIPTED_MOOD
/** A scripted story beat inside its group (counted with the group; never drawn by the picker). */
const sc = (text: string, mood: GoatMood): GoatLine => ({ text, mood, scripted: true })

export const GOAT_LINES: Record<GoatMoment, GoatLine[]> = {
  // Aiming: she is dragging back. The goat is scared and coming anyway.
  aim: [
    { text: "Legs not totally on board. Let's go anyway?" },
    { text: "Okay. Nervous, and coming." },
    { text: "Stomach's doing something weird. Still coming." },
    { text: 'Ears back. Here we go.' },
    { text: "If I yelp, that's just my nerves tagging along.", mood: 'giggly' },
    { text: "Nervous and ready at the same time. Apparently allowed." },
    { text: "You aim. I'll handle the worrying.", mood: 'giggly' },
    { text: "Deep breath. Mine's a bit shaky." },
    { text: "Eyes open… mostly. Go." },
    { text: "Your call. I'll watch through my hooves.", mood: 'happy' },
    { text: "That looks far. Let's find out anyway?" },
    { text: "Heart's pounding. Fine. Let's leap." },
    { text: "I'm gripping the backpack with all four hooves.", pack: true, mood: 'scared' },
    { text: "Even the daisies look high from here. Let's go anyway.", zone: 'meadow' },
    { text: "Dark in here. I'm sticking close.", zone: 'hollow', mood: 'scared' },
    { text: "Some ledges here crumble. We'll find out which.", zone: 'crumble' },
    { text: 'So windy. My ears are basically flags now.', zone: 'ridge', mood: 'giggly' },
    { text: "I can't see the bottom. Somehow that helps?", zone: 'cloud' },
    { text: 'Nearly at the top. My legs have stopped cooperating.', zone: 'summit' },
    { text: 'My own hooves on the rock. Still shaky. Going anyway.', out: true },
  ],

  // Aiming at a Big Leap: the camera pulls back, her knees wobble, the goat gulps.
  aimBigLeap: [
    { text: "That's a big gap. I'm not looking. Go." },
    { text: "Big leap. Lots of pressure. Going anyway." },
    { text: "Tell me when we're across. I'm not watching." },
    { text: "My heart's doing a drum solo. Leap anyway?", mood: 'wobbly' },
    { text: 'Trying this one counts, landed or not. Ready?', mood: 'calm' },
    { text: 'Hooves over eyes. Okay. Go.' },
    { text: "Nerves are coming with us. Leap anyway?", mood: 'wobbly' },
    { text: "Biggest gulp of my life. Okay. Go.", mood: 'giggly' },
    { text: "The rope's got us either way. Big breath. Leap.", mood: 'calm' },
    { text: 'This is where I make a weird noise. Ready?', mood: 'giggly' },
    { text: "It's far. Don't tell me how far. Just go." },
    { text: "A big leap into fog. Bold. Let's do it.", zone: 'cloud', mood: 'wobbly' },
  ],

  // A leap that landed where she was heading. Name what happened, not "good job".
  land: [
    { text: "We're on. Legs still shaking, but we're on." },
    { text: 'Landed. I opened one eye just in time.', mood: 'giggly' },
    { text: "Feet down. My stomach's still catching up.", mood: 'giggly' },
    { text: 'Huh. That was closer than it looked.', mood: 'calm' },
    { text: 'We did that one nervous, and here we are.' },
    { text: 'Up we go. I only yelped a little.', mood: 'giggly' },
    { text: 'Made it. My ears are still recovering.' },
    { text: 'Higher than before. Still nervous. Still here.', mood: 'wobbly' },
    { text: "Look how high we are! Actually, don't. Okay, peek.", mood: 'giggly' },
    { text: 'Try number {n} did it. The chalk showed us how.' },
    { text: "{n} tries at that one, and now we're up." },
    { text: 'That one took {n} goes. Worth it.' },
    { text: 'We got here, and my nerves came along too.', mood: 'calm' },
    { text: "Got it. I may have dented the backpack.", pack: true },
    { text: 'Got it. The fireflies seem impressed. I think.', zone: 'hollow', mood: 'giggly' },
    { text: 'Solid ground in the clouds! Mostly solid. Solid-ish.', zone: 'cloud', mood: 'giggly' },
    { text: 'We both made it. Me on my own hooves.', out: true },
  ],

  // A Big Leap that landed on its target.
  bigLeapLanded: [
    { text: 'Big leap, done. I peeked halfway. Worth it.' },
    { text: 'We flew over the whole gap. Casual.' },
    { text: 'Huh. Big pressure, and we landed it anyway.', mood: 'giggly' },
    { text: 'Across the gap. My eyes were shut the whole time.', mood: 'giggly' },
    { text: 'Big leap: done. My heart: still doing the leap.', mood: 'wobbly' },
    { text: "{n} goes at that gap, and now we're across." },
    { text: "That gap looked huge. Now it's behind us." },
    { text: "I'm telling every goat I meet about this leap." },
    { text: "Through the fog, and we landed. My fur's all damp.", zone: 'cloud', mood: 'giggly' },
  ],

  // A Big Leap tried and not landed: trying it counts, landed or not.
  bigLeapMissed: [
    { text: "We tried the big one. That counts. Rope's got us.", whipper: 'rope', pack: true },
    { text: 'A big leap, tried for real. The rope caught us.', whipper: 'rope', pack: true },
    { text: 'You tried the big one. I saw it all from here.', out: true },
    { text: "We went for the gap. Landing is next time's job." },
    { text: 'Big leap tried. Now we know how far it is.' },
    { text: "We actually jumped. That was the hard part.", mood: 'happy' },
    { text: 'Look at that chalk. Now we know the gap.', mood: 'calm' },
    { text: 'We went for it. My ears are impressed.' },
    { text: 'Leaping was the big moment, and we did it.', mood: 'calm' },
  ],

  // A whipper (a fall). Silly, safe, and information.
  fall: [
    { text: "Rope's got us. Now we know.", whipper: 'rope', pack: true },
    { text: "Rope's got you. Cheering from up here.", whipper: 'rope', out: true },
    { text: "And that's what the rope is for.", whipper: 'rope' },
    { text: 'AAAA— oh. The rope. Hi, rope!', whipper: 'rope' },
    { text: 'The rope caught us. My ears are inside out.', whipper: 'rope', pack: true },
    { text: "I yelled so loud. The rope didn't even mind.", whipper: 'rope' },
    { text: '{pose}! Very dramatic. Ten out of ten.' },
    { text: '{pose}! My ears went everywhere.' },
    { text: "{pose}! I'd clap, but I'm holding on.", pack: true },
    { text: 'So that way goes down. Noted.' },
    { text: 'Now we know where that one goes.', mood: 'calm' },
    { text: 'The chalk line shows exactly where we went. Handy.', mood: 'calm' },
    { text: 'Down we go. Shaky, and totally fine.', pack: true },
    { text: "Ears up, stomach down. We're okay." },
    { text: "We fell, and we're fine. I keep being surprised.", mood: 'calm', pack: true },
    { text: 'One more chalk line for our map of this bit.', mood: 'calm' },
    { text: 'A lower spot caught us. Comfy, actually.', whipper: 'slip' },
    { text: 'Landed lower. Not lost, just lower.', whipper: 'slip', mood: 'calm' },
    { text: 'So that one crumbles. Good to know.', whipper: 'crumble' },
    { text: "The ledge crumbled, and we're fine. Crumbly ones do that.", whipper: 'crumble', mood: 'calm' },
  ],

  // Falls piling up at one spot ({n} = falls here so far). Learning, never losing.
  repeatFall: [
    { text: 'Fall number {n} here. This spot knows us now.' },
    { text: 'Attempt {n}. The chalk lines are making a map.', mood: 'calm' },
    { text: '{n} goes at this one. Each chalk line shows us more.', mood: 'calm' },
    { text: 'Go number {n} here. My ears have seen things.' },
    { text: "The rope's caught us {n} times here. It never gets tired.", whipper: 'rope', pack: true },
    { text: "The rope's caught you {n} times here. Still cheering.", whipper: 'rope', out: true },
    { text: "Again. We're getting good at falling." },
    { text: "This one's tricky. I'm taking notes.", mood: 'calm' },
    { text: "Look at all that chalk. We're working this out.", mood: 'calm' },
    { text: 'Still nervous, still trying. Again?' },
    { text: 'Every chalk line here is a clue. Lots of clues.', mood: 'calm' },
    { text: 'Again. This bit and I are getting acquainted.' },
  ],

  // Beta hints from her last try at this spot. Offers, never orders; free.
  hintShort: [
    { text: 'We were a bit short. More power?' },
    { text: "Didn't quite reach! Pull back further?" },
    { text: 'Our chalk stops before it. More power, maybe?' },
    { text: 'A longer drag might get us there. Want to try?' },
    { text: 'Just short! Drag back a bit more?' },
  ],
  hintLong: [
    { text: 'We flew right past it! A bit less pull?', mood: 'giggly' },
    { text: 'Too much power. A shorter drag?' },
    { text: 'Right over it. Gentler this time?' },
    { text: 'We had loads of power. Maybe a bit less?' },
  ],
  hintSteep: [
    { text: 'Lots of up, not much across. Aim more sideways?' },
    { text: 'Straight up like a rocket. Lean the aim over?', mood: 'giggly' },
    { text: 'Too high, not far enough. Aim a little lower?' },
    { text: 'We popped straight up. Tip the aim toward it?' },
  ],
  hintFlat: [
    { text: 'We went too flat. Aim a bit higher?' },
    { text: 'Not enough up! Point it more at the sky?' },
    { text: 'We skimmed along low. Try a taller arc?' },
    { text: 'A higher arc, maybe? Ours was a bit flat.' },
  ],
  hintBumped: [
    { text: 'We clipped a ledge on the way. Different angle?', mood: 'giggly' },
    { text: 'Something got in the way. New arc?' },
    { text: 'A ledge bumped us. Can we arc around it?' },
    { text: 'Shall we find an arc that misses that ledge?' },
  ],
  hintGust: [
    { text: 'The wind shoved us! Wait for it to calm?' },
    { text: "Watch the grass. Leap when it's still?" },
    { text: 'A gust got us. Leap between the gusts?' },
    { text: 'The wind has a rhythm. Leap in the quiet bit?' },
  ],
  hintCrumbled: [
    { text: 'That ledge crumbles. Leap off a bit quicker?' },
    { text: 'Crumbly ledge! Aim fast and go?' },
    { text: 'It crumbled under us. Hop off sooner next time?' },
    { text: "Crumbly ones don't wait. Shall we leap sooner?" },
  ],

  // After more falls at one spot: a faint ghost of a leap that works.
  ghost: [
    { text: 'Want to see a ghost of a leap that works?' },
    { text: 'I can show a see-through ghost leap. Want a peek?' },
    { text: "Climbers watch each other's leaps all the time. Ghost leap?" },
    { text: "Here's a ghost leap to copy, if you like." },
  ],

  // Offering beta (a tip). Asking for beta is what real climbers do.
  betaOffer: [
    { text: 'Want some beta? Climbers share tips all the time.' },
    { text: "I've got a tip from our chalk lines. Want it?" },
    { text: 'Asking for beta is what real climbers do. Tip?' },
    { text: 'Want my idea? Climbers swap ideas all day long.' },
  ],

  // Before a Looks Scary moment (the Fear Forecast comes next).
  looksScaryBefore: [
    { text: 'What is that? That does not look friendly.' },
    { text: 'I do not like the look of that.' },
    { text: "That looks bad. Let's go and see anyway?", mood: 'wobbly' },
    { text: 'How bad does that look to you?', mood: 'wobbly' },
    { text: "Not a fan of that. Let's get close and find out.", mood: 'wobbly' },
    { text: 'That gap looks enormous. My knees disagree with it.', scary: 'bigleap' },
    { text: 'Is that a gap or a canyon?', scary: 'bigleap' },
    { text: 'Glowing eyes in the cave. A lot of them.', scary: 'eyes' },
    { text: 'Something in that cave is looking at us.', scary: 'eyes' },
    { text: 'The whole cliff is rumbling. What is that?', scary: 'rumble' },
    { text: 'Did the mountain just growl at us?', scary: 'rumble' },
    { text: 'A rope bridge. Wobblier than my knees.', scary: 'bridge', mood: 'wobbly' },
    { text: 'That bridge creaks. My hooves are not happy.', scary: 'bridge' },
    { text: 'A giant shadow in the fog. How big is that?', scary: 'shadow' },
    { text: 'Something enormous is up there. I can see its ears.', scary: 'shadow' },
  ],

  // After it, up close: it was gentle all along.
  looksScaryAfter: [
    { text: 'Huh. Looked way worse from down there.' },
    { text: "Up close it's… kind of nice?", mood: 'happy' },
    { text: 'My guess was way bigger than the real thing.' },
    { text: 'Bad from far away. Fine up close. Huh.', mood: 'happy' },
    { text: "We went anyway. It's nothing like I imagined.", mood: 'happy' },
    { text: 'That giant gap? Just a big hop. Knees still shook, though.', scary: 'bigleap' },
    { text: "The eyes were fireflies. Okay, that's actually cool.", scary: 'eyes', mood: 'happy' },
    { text: "It was a bear, snoring. Let's tiptoe.", scary: 'rumble' },
    { text: 'The bridge held. Wobbly, and totally fine.', scary: 'bridge', mood: 'happy' },
    { text: 'The giant was a marmot. Very dramatic lighting.', scary: 'shadow' },
    { text: 'Up close, the giant gap was just a big step.', scary: 'bigleap', mood: 'happy' },
    { text: "Fireflies, not eyes. I'll pretend I knew.", scary: 'eyes' },
    { text: 'The rumble was a bear, snoring. Loudly.', scary: 'rumble' },
    { text: 'It creaked and swayed, and it held us up.', scary: 'bridge' },
    { text: 'The giant shadow? A marmot, sunbathing. Embarrassing for me.', scary: 'shadow', mood: 'happy' },
  ],

  // At the camp hub. A few gentle morals; the picker allows one per camp arrival.
  campIdle: [
    { text: "The fire's warm. My legs have nearly stopped shaking." },
    { text: 'I like camp. The ground stays exactly where it is.', mood: 'giggly' },
    { text: "The mountain looks very tall today. Let's go anyway?", mood: 'wobbly' },
    { text: 'My hooves are ready. My stomach is still deciding.', mood: 'scared' },
    { text: 'Your backpack is honestly the best seat on the mountain.', mood: 'happy', pack: true },
    { text: 'I peeked up the trail. Still high. Still coming.' },
    { text: 'Sitting by the fire is my best skill.', mood: 'giggly' },
    { text: "Somewhere up there is Sky Lake. I hope it's warm.", mood: 'happy', pack: true },
    { text: "The fire crackled. I jumped. I'm still sitting here, though.", mood: 'giggly' },
    { text: 'Want to hear my fierce noise? Meh-eh-eh. Terrifying.', mood: 'giggly' },
    { text: "Somebody's stomach rumbled. Not mine. Okay, mine.", mood: 'giggly' },
    { text: "Mountain goats are meant to love heights. I'm a rare edition.", mood: 'giggly' },
    { text: 'I counted the stars last night. I got to eleven.' },
    { text: 'I dreamed we could see the whole world from Sky Lake.', mood: 'happy', pack: true },
    // After Sky Lake the goat sits beside her by the fire.
    { text: 'I still have Sky Lake in my ears. Worth it.', mood: 'giggly', out: true },
    { text: 'Out of the backpack, by the fire. Still a bit wobbly.', mood: 'calm', out: true },
    { text: 'We saw everything from the top. My knees still remember.', mood: 'happy', out: true },
    { text: "Climb by moonlight sometime? I'll bring my shaky legs.", mood: 'wobbly', out: true },
    { text: 'Feeling pressure usually means it matters to us.', moral: true },
    { text: "You don't have to feel ready to go.", moral: true },
    { text: "I get nervous a lot. I come anyway. That's my whole trick.", moral: true },
    { text: 'Every flop teaches us something. Even the silly ones.', moral: true },
    { text: 'Shaky legs can still climb. Mine do it daily.', moral: true },
  ],

  // Reaching a camp partway up a pitch (the rope now ties on here).
  campReached: [
    { text: "A camp. The rope's tied on here now." },
    { text: 'Camp. If we fall now, we only come back here.', mood: 'calm' },
    { text: 'A camp. My knees can take a break.', mood: 'calm' },
    { text: 'New camp. Look how far below the last one is.' },
    { text: 'Camp. Every bit below us, we climbed nervous.' },
    { text: 'Nervous the whole way here. Nerves are allowed to come.', moral: true, mood: 'calm' },
  ],

  // A stone joins the cairn ({n} = stones in the cairn now; {thing} = the brave thing it stands
  // for, so the goat names the specific try). Never about the fear numbers or how it went.
  stoneAdded: [
    { text: 'Clack! “{thing}” is on the cairn now.' },
    { text: 'You did “{thing}”! The cairn got taller.' },
    { text: '“{thing}”: you really did that one.', mood: 'calm' },
    { text: '“{thing}” is a stone now. Clack!', mood: 'giggly' },
    { text: 'A stone for “{thing}”! I heard it land.' },
    { text: 'Clack! Stone {n}. Each one is something real you did.' },
    { text: 'Clack! A real-life stone. Those are my favourite kind.' },
    { text: 'A new stone! I heard that clack from the backpack.', pack: true, mood: 'giggly' },
    { text: 'That stone is yours forever. Nobody can take it off.', mood: 'calm' },
    { text: "Our cairn's getting taller than me!", mood: 'giggly' },
    { text: "“{thing}”! The mountain heard that clack, I'm sure." },
  ],

  // A stone over today's cap waits beside the cairn (said only as the scripted beats).
  stoneWaiting: [sc(S.stoneWaiting, M.stoneWaiting), sc(S.stoneWaitingLater, M.stoneWaitingLater)],

  // Visiting the cairn with nothing new on it: sitting by the stones together.
  cairnVisit: [
    { text: 'These stones are all real things you did.' },
    { text: 'I like sitting by our cairn. Good spot.', mood: 'happy' },
    { text: "Tap a stone and I'll listen to its story again.", mood: 'happy' },
    { text: 'Wobbly ones, flopped ones, nailed ones: all here together.' },
    { text: 'I gave our cairn a sniff. It smells like real life.', mood: 'giggly' },
  ],

  // The cairn's hilltop before the first stone.
  cairnEmpty: [
    { text: 'This hilltop is saving a spot for our first stone.' },
    { text: 'One real brave thing, and a stone lands right here.', mood: 'happy' },
  ],

  // She logged a real brave thing that flopped. Respect, never a joke.
  flopLogged: [
    { text: "It didn't go how you hoped. You still did it." },
    { text: "Flopped, and still here. That's the bravest kind." },
    { text: "You tried something with real pressure. A flop doesn't undo that." },
    { text: 'Thank you for telling me. Flops are hard to say.' },
    { text: "Hoof bump. You went anyway.", mood: 'happy' },
    { text: 'The hard part was going. You did that part.' },
    { text: "I've had real flops too. I'm still here, like you." },
  ],

  // "Not today" on a plan. It costs nothing. The brief's words first; one of the others follows.
  notToday: [
    sc(S.notToday, M.notToday),
    { text: 'Not today is a real answer. The plan will keep.' },
    { text: 'My stomach said no too. Some days are like that.' },
    { text: "Okay. It'll still be here whenever you want it.", mood: 'happy' },
    { text: 'No rush. Mountains are very good at waiting.' },
  ],

  // The top of the whole mountain, Sky Lake: the finale's beats, then (at camp, the first visit of
  // each day's play after Sky Lake) the goat remembering it.
  summit: [
    sc(S.finale[0], M.finale[0]),
    sc(S.finale[1], M.finale[1]),
    sc(S.finale[2], M.finale[2]),
    sc(S.finale[3], M.finale[3]),
    { text: "We climbed all of {mountain}. I'm still a bit dizzy.", mood: 'giggly' },
    { text: 'We went all the way up, and every flop came too.' },
    { text: 'Nervous at every single step. Best climb ever.' },
    { text: 'Sky Lake was freezing. My ears are still wet.', mood: 'giggly' },
  ],

  // The first rope catch: always says WHY the rope is there.
  rope: [sc(S.ropeFirst, M.ropeFirst)],

  // The lesson's aiming hint (said again if she waits).
  lesson: [
    sc(S.lessonLeap, M.lessonLeap),
    { text: 'Pull back like a slingshot, then let go!' },
    { text: "Drag back, let go, and I'll hold on tight.", mood: 'wobbly' },
  ],

  meet: S.meet.map((text, i): GoatLine => sc(text, M.meet[i])),

  hiddenHold: [
    sc(S.hiddenHold, M.hiddenHold),
    { text: 'A secret hold. Falling found it.' },
    { text: 'See that? A hidden hold! That fall found it.' },
    { text: "A shortcut hold! We'd never have seen it without falling." },
  ],

  // The day's climbing time is up: the brief's words the first time she's told today; one of the
  // others if she taps Climb again.
  sunset: [
    sc(S.sunset, M.sunset),
    { text: "Sun's going down. Fire time?" },
    { text: "Orange sky. The day's nearly done.", mood: 'happy' },
    { text: "The mountain isn't going anywhere. More climbing tomorrow.", mood: 'happy' },
  ],

  // The send: the top of a pitch ({n} = attempts for this pitch, the send included).
  send: [
    { text: 'We sent it on attempt number {n}!' },
    { text: '{n} attempts to send it. I felt every whoosh.', mood: 'giggly' },
    { text: 'Top of the pitch. Shaky legs went all the way.' },
    { text: 'We sent it. I was nervous the whole way. Ha.', mood: 'giggly' },
    { text: "Sent! Look at all that chalk below. That's our map." },
    { text: 'The top! My knees wobbled up every single bit.', mood: 'wobbly' },
    { text: 'We sent this pitch, scared and wobbly and all.' },
  ],

  firstCamp: [sc(S.firstCamp, M.firstCamp)],

  // The first time she stands on a crumbly ledge.
  crumbleFound: [
    { text: "This ledge is crumbly. Let's hop off quick." },
    { text: "Crumbly. Let's not stay long." },
    { text: "It's crumbling! Now we know. Leap off fast?", mood: 'wobbly' },
    { text: 'Cracks. Time to go.' },
  ],

  // A gust is coming (the grass bends first).
  gustSoon: [
    { text: "Ears up! Wind's coming." },
    { text: 'The grass is bending. A gust is on the way!' },
    { text: 'Gust incoming. Maybe wait for the calm bit?' },
    { text: "Feel that? The wind's taking a big breath." },
  ],

  // Landed back where she started: no count either way.
  hop: [
    { text: 'Back where we started. Hi again, spot.' },
    { text: 'A little hop. Nice warm-up.' },
    { text: 'Up and down, same place. Legs: awake.' },
    { text: 'We hopped on the spot. Legs: warmed up.' },
  ],

  // "Make it smaller" on a plan.
  smaller: [
    { text: 'A smaller step still goes up.' },
    { text: 'Small steps. I climb everything in small steps.' },
    { text: "Half of it still makes my knees wobble. I'm in!", mood: 'calm' },
    { text: 'A smaller step! My knees like this plan already.' },
  ],

  // "I'll do it later": a brave thing saved to Plans. Plans keep; nothing is late.
  planSaved: [
    { text: "Saved for later! I'll keep it safe in the backpack.", pack: true },
    { text: 'A plan! It can wait as long as it likes.' },
    { text: "Later is a real time. It'll be right here.", mood: 'calm' },
    { text: 'Into Plans it goes. My knees say thank you.', mood: 'giggly' },
    { text: "Whenever you're ready, so is this plan.", mood: 'calm' },
  ],

  // She starts a project (Decision 106): something real she keeps coming back to.
  projectStarted: [
    { text: "A project. So this is the one we keep coming back to." },
    { text: 'Climbers stare at projects for weeks. I can do staring.', mood: 'giggly' },
    { text: "It's allowed to be rough. Mine start with a squeak.", mood: 'giggly' },
    { text: "New project. I'll save it a seat in the backpack.", pack: true },
    { text: "Good, something hard. I'll be nervous next to you.", mood: 'wobbly' },
  ],

  // She wrote down a go. About this go only: never how good it was, never how many or how often.
  goLogged: [
    { text: 'Written down. My memory is mostly grass, so that helps.', mood: 'giggly' },
    { text: 'That go has a mark on the rope now.' },
    { text: 'You wrote about yours. I usually hide from mine.', mood: 'giggly' },
    { text: 'Any go makes a mark. I checked.' },
    { text: 'Noted. The rope remembers where you got to.' },
  ],

  // Something hard (Decision 107). Each line must hold whatever she wrote, even the worst: no jokes, no
  // advice beyond "not on your own", no guess about what it was, nothing that makes it sound small. Letting go
  // deletes the words, never the hard thing: only "the words" are gone.
  hardWritten: [
    { text: "I don't have an answer. I can sit here with you." },
    { text: 'Thank you for putting it into words.' },
    { text: "You don't have to carry that on your own." },
    { text: "Whatever it is, I'm still here with you." },
    { text: "It's on the page now. Take your time." },
  ],
  hardKept: [
    { text: 'Kept. You can come back to it.' },
    { text: "Okay. I'll be at camp if you want some company." },
    { text: 'Kept. You can still show someone, any day.' },
    { text: "It's here if you want it." },
  ],
  hardLetGo: [
    { text: "The words are gone. I didn't keep a copy." },
    { text: 'Okay. Those words are deleted.' },
    { text: 'The words are gone. You can still tell someone, any day.' },
    { text: 'The words are gone. You can always write more.' },
  ],

  // --- The courage update -------------------------------------------------------------------

  // The nerves meter fills: she stands at a Big Leap, or the camp before a Looks Scary moment.
  nervesMeter: [
    { text: "Hear that? My heart's pounding. Yours too?" },
    { text: "Big moment. My stomach's doing a drumroll." },
    { text: 'Is that pounding me or you?' },
    { text: "My heart's racing. Big moment ahead." },
    { text: 'Racing heart. Pumped or nervous? Maybe both.' },
  ],

  // She tapped "I'm excited!": the thumping becomes jump power.
  nervesExcited: [
    { text: 'Pumped. That racing heart is fuel now.' },
    { text: 'Pumped. My ears are buzzing.' },
    { text: 'Same heartbeat, new name: pumped.' },
    { text: "Pumped and nervous, both at once. Let's go." },
  ],

  // A whole breath with the breathing circle, at a nerves-meter spot.
  nervesBreath: [
    { text: 'In… and out. My knees feel steadier.' },
    { text: 'Slow breath done. Still scared, but steadier.' },
    { text: 'Ahh. My heart slowed down a little.' },
    { text: 'That breath helped. My legs are less shaky.' },
  ],

  // She stands on a windy ledge: the gusts ruffle everything (no danger, nothing to fail).
  windyLedge: [
    { text: 'Windy ledge. My fleece is flapping.' },
    { text: 'This wind wants to ruffle us. Breathe with me?' },
    { text: "Hold on to your helmet! It's gusty up here." },
    { text: 'Wind in my ears! Slow breaths might help.' },
    { text: 'Breezy. My ears are doing the flag thing again.' },
  ],

  // A whole breath with the circle on a windy ledge: the gusts settle.
  windCalm: [
    { text: 'In… and out. The wind settled down with us.' },
    { text: 'Hear that? Quieter now. Ahh.' },
    { text: 'Ahh. The gusts gave up.' },
    { text: 'Calm air, calm knees. Ready when you are.' },
  ],

  // At the camp below a misty section she hasn't asked about: the way up can't be read from here.
  mistAhead: [
    { text: "I can't see past this mist. Can you?" },
    { text: 'The way up is hiding in the mist. Hmm.' },
    { text: "We can't read this bit from here. Someone might know." },
    { text: 'Misty! Maybe a helper at the desk knows the way?' },
  ],

  // At the ranger station or the camp desk, once the helper has answered.
  askedHelper: [
    { text: 'They were glad we asked. My knees can stop knocking.' },
    { text: 'Asking took nerve. Now we know the way.' },
    { text: 'We asked. My ears are still a bit pink.' },
    { text: "They said thanks for asking. I'm still a bit shaky." },
  ],

  // Before a pitch with watchers out: the card asks how many will laugh if she falls.
  watchersBefore: [
    { text: 'Climbers and animals over there. An audience. Great.' },
    { text: "They're all on their ledges. Will they watch us?" },
    { text: 'So many eyes nearby. My ears are hot.' },
    { text: 'Watchers. My knees noticed them first.' },
  ],

  // After the pitch: what the watchers were really doing.
  watchersAfter: [
    { text: 'Huh. They were busy with their own things!' },
    { text: 'Nobody laughed. Not one. My ears can cool down.' },
    { text: 'They had their own stuff going on. Who knew?' },
    { text: "Some cheered! The rest didn't even look." },
  ],

  // Her first fall on a climb with watchers out.
  watchersFall: [
    { text: "Oof! I peeked at the watchers. Nobody's laughing." },
    { text: "Over there, they're still busy with their own stuff." },
    { text: 'Rope caught us. I checked: no laughing anywhere.', whipper: 'rope' },
    { text: 'A whipper with an audience! Still no laughing. Phew.' },
  ],
}

/** Every moment, in a fixed order. */
export const GOAT_MOMENTS = Object.keys(GOAT_LINES) as GoatMoment[]
