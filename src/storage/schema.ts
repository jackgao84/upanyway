/**
 * The save document. One JSON blob in localStorage at KEYS.save, versioned by `schemaVersion`.
 * Bump CURRENT_SCHEMA_VERSION and add a migration in migrations.ts for any shape change.
 */
import type { DayKey } from '../model/clock'
import type { LevelId, ZoneId } from '../game/types'

export const CURRENT_SCHEMA_VERSION = 7

/** Flattened [x0, y0, x1, y1, …] world units, rounded to integers, ≤ ARC_POINTS points. */
export type Arc = number[]

export interface ClimberLook {
  hairStyle: string
  hairColor: string
  skinTone: string
  outfit: string
  outfitColor: string
  helmet: string
  helmetColor: string
  backpack: string
  backpackColor: string
  /** Post-summit gear she has chosen to wear (ids from content/unlockables). */
  gear: string[]
}

export type BraveOutcome = 'nailed' | 'wobbly' | 'flopped'

/**
 * "Did anyone notice a slip?" (v5, optional, after she did it). Every answer is as good as the others:
 * someone sometimes does notice, and that is fine.
 */
export type BraveNoticed = 'nobody' | 'someone' | 'none' | 'unsure'
export const NOTICED_ANSWERS: readonly BraveNoticed[] = ['nobody', 'someone', 'none', 'unsure']

/**
 * "If you slip, will anyone notice?" (v6, optional, before she does it): her guess, set beside "Did anyone
 * notice a slip?" afterwards, so real people join the game's watchers on the Weather Station. Every
 * answer is as good as the others.
 */
export type BraveWillNotice = 'nobody' | 'someone' | 'everyone' | 'unsure'
export const WILL_NOTICE_ANSWERS: readonly BraveWillNotice[] = ['nobody', 'someone', 'everyone', 'unsure']

export interface BraveThing {
  id: string
  createdAt: string
  text: string
  /** Set when picked from an idea card (built-in id or custom idea id). */
  ideaId?: string
  /** An Oops Mission (a small deliberate imperfection). */
  oops: boolean
  /** Fear Forecast 0–10. Never affects rewards. */
  forecast: number
  /**
   * v5, optional: "How finished does it feel?" 0 (just started) to 10 (all done), before she does it.
   * For a young climber who says things aren't finished yet: over time she can see that unfinished
   * things went fine. Read back on the stone only; never a score, never affects rewards.
   */
  finished?: number
  /** v6, optional: "If you slip, will anyone notice?" (asked before, beside the forecast). */
  willNotice?: BraveWillNotice
  /**
   * v6, optional, on a plan: "No more changes after…", the day she stops changing it and just practises
   * it. Shown on Plans; never a deadline she can miss, and never affects rewards.
   */
  lockOn?: DayKey
  worry?: string
  status: 'planned' | 'done'
  /** Times she tapped "Not today" (costs nothing; used for the smaller-step badge). */
  notTodayCount: number
  /** If this plan is a smaller version of another plan, that plan's id. */
  smallerOf?: string
  /** v7, optional: she is showing (or showed) this project of hers. Showing it never ends the project. */
  projectId?: string
  /** Made smaller after a "Not today" on its original (the smaller-step badge; never displayed). */
  afterNotToday?: true
  doneAt?: string
  /** "How scary was it really?" 0–10. */
  really?: number
  whatHappened?: string
  outcome?: BraveOutcome
  /** v5, optional: "Did anyone notice a slip?" (done things only). Read back on the stone only. */
  noticed?: BraveNoticed
  /** v6, optional, after a slip: "What would you tell a friend who did that?" in her own words. */
  friendWords?: string
  learned?: string
  /** Local day its stone was placed; null = done but waiting for room under the daily cap (or not done). */
  stoneDay: DayKey | null
}

export interface Letter {
  id: string
  createdAt: string
  /** Which grown-up wrote it (one of parent.names). */
  from: string
  text: string
  openedAt?: string
  /** Local day its bonus stone was placed; null = unopened or waiting for the 1-a-day room. */
  stoneDay: DayKey | null
}

export interface GrownupFlop {
  id: string
  createdAt: string
  who: string
  what: string
  learned: string
}

export interface CustomIdea {
  id: string
  createdAt: string
  text: string
  oops: boolean
}

export interface PitchRun {
  startedAt: string
  /** Highest camp reached this run; she resumes here. */
  lastCampId: string
  /** Index of lastCampId in level.route (0 = the start camp). */
  lastCampRouteIndex: number
  whippers: number
  /** Failed leaps this run (capped at MAX_STORED_ARCS; oldest dropped, `whippers` keeps the count). */
  failedArcs: Arc[]
  /** Successful leaps since the start — truncated back to the last camp on every rope catch, so at the
   *  send it is exactly the chain that worked (the bright line on the beta map). */
  routeArcs: Arc[]
  /** Element ids along that chain: routePath[0] is where the run started and routePath[i + 1] is where
   *  routeArcs[i] landed (always routeArcs.length + 1 long), so truncation back to a camp is exact. */
  routePath: string[]
  /** Launch element id → falls from there this run (beta hint after 3, ghost after 6). */
  fallsBySpot: Record<string, number>
  /**
   * Launch element id → her last fall from there this run (the beta hint reads it), so a hint her
   * saved falls have earned is still offered after a trip to camp, a reload or another day.
   */
  lastMissBySpot: Record<string, MissRecord>
  /** Highest index in level.route she has reached this run (beta target = the next one). */
  highestRouteIndex: number
  night: boolean
}

/** One failed leap, as the beta hint needs it (game/beta.ts classifyMiss). */
export interface MissRecord {
  kind: 'rope' | 'slip' | 'crumble'
  /** The leap's angle and power (null: the ledge crumbled under her). */
  launch: { angle: number; power: number } | null
  /** Bumped the side of something on the way. */
  bumped: boolean
  /** A gust caught the leap. */
  gusted: boolean
  arc: Arc
}

export interface SendRecord {
  at: string
  attempts: number
  failedArcs: Arc[]
  routeArcs: Arc[]
  night: boolean
}

export interface PitchProgress {
  sends: number
  nightSends: number
  /** All attempts ever on this pitch (whippers + sends). */
  totalAttempts: number
  firstSentAt?: string
  /** Day run in progress (resume at its last camp). */
  run: PitchRun | null
  /** Night re-climb in progress (post-summit). Kept separate so it never clobbers a day run. */
  nightRun: PitchRun | null
  lastSend: SendRecord | null
  /** Hidden holds she has spotted on this pitch (a found shortcut stays found). */
  revealedHolds: string[]
  /** Crumbly ledges she has landed on: drawn cracked from then on (her learning, made visible). */
  foundCrumbles: string[]
}

export interface LooksScaryRecord {
  forecast: number
  really: number | null
  at: string
}

/**
 * The goat's story: chapters 1–4, then the Mountain Festival, then part two, "A new song", chapters 5–7
 * (content/goatStory.ts). Part two needs no schema change: `opened`, `played` and advice are keyed by
 * these ids and every key is optional.
 */
export type ChapterId = 'c1' | 'c2' | 'c3' | 'c4' | 'festival' | 'c5' | 'c6' | 'c7'
export const CHAPTER_IDS: readonly ChapterId[] = ['c1', 'c2', 'c3', 'c4', 'festival', 'c5', 'c6', 'c7']

/** Advice she typed for the goat in her own words (quoted back at the cairn and before the festival). */
export interface StoryAdvice {
  chapter: ChapterId
  text: string
  at: string
}

/**
 * The goat's story (schema v4). Progress toward each chapter counts from `since`: stones added and
 * pitches sent after it (model/story.ts). Times are ISO strings.
 */
export interface StoryState {
  /** When this update first loaded on this device (the v3 → v4 migration), or the new game started. */
  since: string
  /** Placed stones and sends (stats.sends) at `since`. */
  baseStones: number
  baseSends: number
  /** When each chapter opened (c1 = `since`). */
  opened: Partial<Record<ChapterId, string>>
  /** When she first finished each chapter (the festival: its first show). */
  played: Partial<Record<ChapterId, string>>
  /** What she typed for the goat, oldest first. */
  advice: StoryAdvice[]
  /** Grown-ups' optional date the festival can open from ('' = no date). */
  festivalOpensOn: DayKey | ''
  /** The day the cairn last quoted her advice back (at most once a day), and which one is next. */
  quotedOn: DayKey | ''
  quoteNext: number
}

/**
 * v6: a scrappy sign. She draws for about a minute with no undo, and it hangs at camp exactly as drawn.
 * It can't be deleted or redrawn (a grown-up's full reset aside). `image` is a small JPEG data URL.
 */
/** One go at a project, in her words. Earns nothing and is never counted for her. */
export interface ProjectGo {
  id: string
  at: string
  happened: string
  /** "What would you change next go?" (optional). The newest one heads the project's page. */
  next?: string
}

/**
 * v7: something real she keeps coming back to (climbers call a route like that a project). At most
 * MAX_ACTIVE_PROJECTS at once; `restingSince` = put away (kept whole, and she can pick it up again).
 * There is no "finished": she can show it at any point, and that is a brave thing with this `projectId`.
 */
export interface Project {
  id: string
  createdAt: string
  text: string
  /** Oldest first. */
  goes: ProjectGo[]
  restingSince?: string
}
export const MAX_ACTIVE_PROJECTS = 3
export const MAX_PROJECT_CHARS = 60
export const MAX_GO_CHARS = 140

export interface ScrappySign {
  id: string
  at: string
  image: string
}
/** Signs kept at camp (the oldest come down to make room) and the longest image kept. */
export const MAX_SIGNS = 12
export const MAX_SIGN_CHARS = 80_000

/**
 * v6: things held back for a while so there is still something new after January (model/extras.ts).
 * Each opens on COURAGE.extrasOpenOn, or sooner when a grown-up opens it.
 */
export type ExtraId = 'trailCall' | 'messyRoute'
export const EXTRA_IDS: readonly ExtraId[] = ['trailCall', 'messyRoute']

/** One pitch where watchers were out: how many she guessed would laugh if she fell (none ever do). */
export interface WatchTally {
  pitch: LevelId
  guess: number
  at: string
}

export interface SaveData {
  schemaVersion: number
  createdAt: string
  setup: {
    /** Grown-up part done (PIN + names). */
    parentDone: boolean
    /** She has saved a look in the designer ("Looks like me!"). */
    lookDone: boolean
    /** Whole first run done (she has reached Pitch 1). */
    complete: boolean
  }
  parent: {
    pinHash: string
    pinSalt: string
    /**
     * The recovery code (model/recovery.ts) as a salted SHA-256 — never the code itself. '' = no code
     * (a save from before v3, or a code just used up by "Forgot PIN?"). Added in schema v3.
     */
    recoveryHash: string
    recoverySalt: string
    /** What she calls each parent, e.g. two entries. Entered at first run, never in source. */
    names: string[]
    /** Daily climb time in minutes (default 20). 0 = no limit. */
    dailyClimbMinutes: number
  }
  settings: {
    /** Master mute: her always-visible toggle and the parent sound setting change this same flag. */
    muted: boolean
    /** Generative ambient music on/off (parent setting). */
    music: boolean
  }
  profile: {
    look: ClimberLook
    goatName: string
    mountainName: string
  }
  lessonDone: boolean
  pitches: Partial<Record<LevelId, PitchProgress>>
  stats: {
    whippers: number
    sends: number
    bigLeapsTried: number
    betaAsked: number
    /** v4: taps on "I'm excited!" (nerves meter), breaths on windy ledges, questions to a helper, festival shows. */
    excited: number
    calmBreaths: number
    questions: number
    festivals: number
  }
  /** Fall poses collected for the Hall of Flops. */
  poses: Record<string, { firstAt: string; count: number }>
  brave: BraveThing[]
  letters: Letter[]
  grownupFlops: GrownupFlop[]
  customIdeas: CustomIdea[]
  /**
   * Built-in idea cards and Oops Missions (ids from content/ideas.ts) a grown-up has hidden from her
   * "Pick an idea" screen. Hidden, never deleted: showing one again puts it straight back, and brave
   * things she logged from it keep their words. Added in schema v2.
   */
  hiddenIdeas: string[]
  /** Badge id → ISO time earned. */
  badges: Record<string, string>
  /** Climbing words already introduced ('pitch', 'whipper', 'beta', 'send', …). */
  glossarySeen: string[]
  looksScary: Partial<Record<ZoneId, LooksScaryRecord>>
  climbTime: { day: DayKey; seconds: number }
  /**
   * Sky Lake. `stonesAt`: how many stones the cairn held when the summit was reached; every stone
   * placed after those unlocks a camp treasure (model/unlockables.ts).
   */
  summit: { reached: boolean; at?: string; finaleSeen: boolean; stonesAt?: number }
  /** v4: the goat's stage fright and the Mountain Festival. */
  story: StoryState
  /**
   * v4: watchers on some pitches. `from`: the first pitch they are out on (the next pitch to open when
   * this update first loaded); null = never (they then never appear). `guesses`: her guess for the run
   * in progress on a pitch, until its send. `tally`: one entry per send with watchers out.
   */
  watchers: { from: LevelId | null; guesses: Partial<Record<LevelId, number>>; tally: WatchTally[] }
  /**
   * v4: the ranger station and the camp desk. `read`: misty sections she has asked about (their beta
   * shows). `closedTrail`: the pitch whose trail has moved (null = none), `trailAsked` when she asked
   * where it went (null = not yet).
   */
  helpers: { read: string[]; closedTrail: LevelId | null; trailAsked: string | null }
  /** v4: the festival's tap-along calibration on this device (ms her taps land after the beat; null = not tuned). */
  festival: { latencyMs: number | null }
  /** v6: scrappy signs hanging at camp, oldest first. */
  signs: ScrappySign[]
  /**
   * v6: her trail call, a hum or sung line recorded once with no retake. The sound itself is kept on this
   * device only (storage/trailCall.ts, in IndexedDB) and is never in a backup; this records that she made
   * one, and when. null = not yet.
   */
  trailCall: { at: string } | null
  /** v6: held-back extras a grown-up has opened early (id → when). */
  extras: { opened: Partial<Record<ExtraId, string>> }
  /** v7: what she is working on, and what she put away, in the order she started them. */
  projects: Project[]
  flags: {
    ropeExplained: boolean
    firstCampVisit: boolean
    braveVsDangerousSeen: boolean
    /** Result of navigator.storage.persist() (null = not asked / unsupported). */
    persistGranted: boolean | null
  }
  testMode: boolean
}

export const MAX_STORED_ARCS = 200
/** The longest advice for the goat that is kept (she types one line; anything longer is cut, never dropped). */
export const MAX_ADVICE_CHARS = 160
export const ARC_POINTS = 16
export const DEFAULT_DAILY_MINUTES = 20

export function defaultLook(): ClimberLook {
  return {
    hairStyle: 'ponytail',
    hairColor: '#4a2f23',
    skinTone: '#e8b48f',
    outfit: 'tee',
    outfitColor: '#e2725b',
    helmet: 'classic',
    helmetColor: '#f2c14e',
    backpack: 'roll-top',
    backpackColor: '#5b8c85',
    gear: [],
  }
}

export function defaultPitchProgress(): PitchProgress {
  return {
    sends: 0,
    nightSends: 0,
    totalAttempts: 0,
    run: null,
    nightRun: null,
    lastSend: null,
    revealedHolds: [],
    foundCrumbles: [],
  }
}

/** The story as it starts: chapter 1 open now, progress counted from these stones and sends. */
export function defaultStory(now: Date, baseStones: number, baseSends: number): StoryState {
  const since = now.toISOString()
  return { since, baseStones, baseSends, opened: { c1: since }, played: {}, advice: [], festivalOpensOn: '', quotedOn: '', quoteNext: 0 }
}

export function defaultSave(now: Date = new Date()): SaveData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    createdAt: now.toISOString(),
    setup: { parentDone: false, lookDone: false, complete: false },
    parent: { pinHash: '', pinSalt: '', recoveryHash: '', recoverySalt: '', names: [], dailyClimbMinutes: DEFAULT_DAILY_MINUTES },
    settings: { muted: false, music: true },
    profile: { look: defaultLook(), goatName: '', mountainName: '' },
    lessonDone: false,
    pitches: {},
    stats: { whippers: 0, sends: 0, bigLeapsTried: 0, betaAsked: 0, excited: 0, calmBreaths: 0, questions: 0, festivals: 0 },
    poses: {},
    brave: [],
    letters: [],
    grownupFlops: [],
    customIdeas: [],
    hiddenIdeas: [],
    badges: {},
    glossarySeen: [],
    looksScary: {},
    climbTime: { day: '', seconds: 0 },
    summit: { reached: false, finaleSeen: false },
    // A new game starts with this update: nothing to count from, watchers from the next pitch to open
    // (Pitch 2), and the trail that has moved is the one to Pitch 3 (Pitch 1 follows the first run
    // straight away, and Pitch 2 already brings the watchers: one new thing at a time).
    story: defaultStory(now, 0, 0),
    watchers: { from: 'p02', guesses: {}, tally: [] },
    helpers: { read: [], closedTrail: 'p03', trailAsked: null },
    festival: { latencyMs: null },
    signs: [],
    trailCall: null,
    extras: { opened: {} },
    projects: [],
    flags: { ropeExplained: false, firstCampVisit: false, braveVsDangerousSeen: false, persistGranted: null },
    testMode: false,
  }
}
