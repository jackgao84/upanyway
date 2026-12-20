/**
 * EVERY difficulty knob lives here. Physics, the engine, the renderer and the level validator
 * all read from this one object, so changing a number here changes the game and the proof together.
 *
 * Units: world units (y-up), seconds. One screen ≈ 600 units tall; the pitch is 400 wide.
 */
export const TUNING = {
  /** Fixed physics step (s). Deterministic: no variable dt anywhere in physics. */
  dt: 1 / 120,

  /** Downward acceleration (units/s²). */
  gravity: 980,
  /** Launch speed at full drag (units/s). */
  maxPower: 885,

  /** Drag length (CSS px) that means full power: clamp(fraction × min(viewW, viewH), min, max). */
  maxDragFraction: 0.28,
  maxDragPxMin: 110,
  maxDragPxMax: 190,
  /** Releasing with the drag shorter than this cancels the leap (as does releasing on the climber). */
  cancelPx: 26,
  /** On-screen climber hit radius for "drag back onto the climber cancels": clamp(halfHeightPx, min, max). */
  climberHitMinPx: 22,
  climberHitMaxPx: 44,

  /** Dotted preview shows this fraction of the reference flight time. */
  previewFraction: 0.4,
  /** On Big Leaps the preview is shorter: she can't see the landing. */
  bigLeapPreviewFraction: 0.18,
  /** Reference flight time floor for the preview (s). */
  previewMinTime: 0.6,

  /** Hand reach: holds are caught when the hand's path passes within this distance. */
  holdReach: 26,
  /** Feet may land this far past a ledge's ends. */
  landTolerance: 6,

  /** Climber collision box. Feet point is the bottom centre. */
  bodyHalfWidth: 11,
  bodyHeight: 40,
  /** Hand point above the feet while flying / hanging. */
  handOffset: 44,

  /** Seconds after landing before a crumbly ledge gives way. */
  crumbleDelay: 2.4,
  /** Seconds the ledge visibly shakes before crumbling (part of crumbleDelay). */
  crumbleWarn: 1.1,

  /** Multiplies every wind zone's accel (difficulty knob for wind). */
  windScale: 1,
  /** Seconds of visual warning before a gust starts. */
  windTelegraph: 0.6,

  /** How far below the last camp's ledge top she may drop before the rope catches. */
  ropeSlack: 70,
  /** Rope catch: swing + fall pose (s), then reel back to camp (s). Total must stay < 1 s. */
  ropeSwingTime: 0.5,
  ropeReelTime: 0.32,

  /**
   * After landing she steps to the ledge's stand point: settleTime + distance / settleSpeed, at most
   * settleMax (s). A crumbly ledge's timer runs meanwhile, so settleMax is what the validator allows.
   */
  settleTime: 0.18,
  settleSpeed: 320,
  settleMax: 0.55,
  /** A slip onto a lower spot: she holds the fall pose this long, then gets up (s). */
  flopTime: 0.7,
  /** Sliding along the take-off ledge slower than this (units/s) ends the leap at once as a hop. */
  pinnedSpeed: 60,
  /** Max flight time before a flight is treated as a fall (safety net, s). */
  maxFlightTime: 6,

  /** Camera: follow smoothing (per second), Big Leap pull-back zoom factor. */
  cameraFollow: 6,
  bigLeapZoom: 0.72,

  /** Minimum view the camera always fits (world units). */
  viewMinW: 420,
  viewMinH: 640,
  /** Devices render at most this pixel ratio. */
  maxDpr: 2,

  /** A leap ending on a non-route element more than this far below the launch point is a whipper (a slip). */
  slipDrop: 40,
  /** Hidden holds reveal when her hand passes within this distance while falling. */
  hiddenRevealRadius: 70,

  /** Beta: falls from one spot before the goat offers a hint, and before the ghost arc is available. */
  hintAfterFalls: 3,
  ghostAfterFalls: 6,

  /** How many recent failed arcs stay visible as chalk while climbing. */
  chalkVisible: 3,
} as const

export type Tuning = typeof TUNING

/**
 * The courage features (nerves meter, windy ledges, the goat's story, the Mountain Festival). Kept OUT
 * of TUNING on purpose: TUNING is part of every level's hash (game/levels/solutions.ts), and none of
 * these change physics or level geometry, so changing one never asks for the levels to be re-validated.
 */
export const COURAGE = {
  /**
   * Extras held back so there is still something new after January (model/extras.ts): the trail call and
   * the scramble line open on this local day, or sooner when a grown-up opens them.
   */
  extrasOpenOn: '2027-02-01',
  /** The scrappy sign: about how long she draws (s; a ring that empties, never a countdown in numbers). */
  signSeconds: 60,
  /** The trail call: the longest recording (s). One take, no retake. */
  trailCallSeconds: 10,
  /** Signs she hangs before the trail call is offered (once the sign feels easy). */
  signsBeforeTrailCall: 2,
  /**
   * Nerves meter: how long the heart takes to fill (s, visual only) and how much of the reference
   * flight the aiming line shows once she has used it ("I'm excited!" or a breath). The usual line is
   * TUNING.previewFraction (0.4; a Big Leap's 0.18). 0.5 reaches the top of an upward leap's curve and
   * never past it. Purely information: the leap itself is exactly the same.
   */
  nervesFillTime: 2.6,
  nervesPreviewFraction: 0.5,

  /** The breathing guide: the circle grows for `breatheIn` s, then shrinks for `breatheOut` s. */
  breatheIn: 4,
  breatheOut: 6,

  /** Windy ledges: seconds between the starts of two gusts while she stands there, and a gust's length. */
  windyPeriod: 4.2,
  windyGust: 2.2,

  /**
   * The goat's story. Progress = stones added + pitches sent since this update first loaded (the
   * baseline saved by the v3 → v4 migration, or a new game). Chapter 1 is open straight away; each
   * later chapter (and the festival) needs its progress AND at least `chapterGapDays` since the one
   * before it opened. The festival also waits for the grown-ups' optional "festival opens on" date.
   * Index 0 is chapter 1 (always 0); index 4 is the Mountain Festival; 5–7 are part two, "A new song"
   * (chapters 5–7), which also wait for the festival to be played. Small steps there on purpose: the
   * week's gap does most of the pacing.
   */
  chapterProgress: [0, 3, 6, 9, 12, 14, 16, 18] as readonly number[],
  chapterGapDays: 7,

  /** The festival song: beats per minute, and how far (s) from a beat a tap still counts as on it. */
  festivalBpm: 88,
  /** Campfire Night's new song: a little slower and gentler than the festival's. */
  campfireBpm: 76,
  festivalWindow: 0.24,
  /** Tap-along calibration: clicks to tap with, the fewest matched taps that give a reading, and limits (ms). */
  calibrateClicks: 8,
  calibrateMinTaps: 5,
  latencyMinMs: -80,
  latencyMaxMs: 350,
} as const
