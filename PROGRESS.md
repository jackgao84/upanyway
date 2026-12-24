# Up Anyway — PROGRESS

> Single source of truth for resuming work. A cold session should be able to
> continue from this file alone. Keep **Status**, **Stages**, **Decisions** and
> **Known issues** current at the end of every stage (and commit).

## Status

- **Something hard (owner follow-up, Decision 107): built on branch `hard-things`, released by pull request.** A page to write
  down a hard thing, then keep it, show a grown-up, or let it go. No AI, no network, no schema change.
  Checks (2026-12-24): typecheck clean (both configs); check:stubs clean; vitest 757/757 (unit 643, levels 45,
  game 69); REVIEW.md regenerated; build clean; privacy scan clean. Playwright, every spec on all three projects:
  184 passed, 2 skipped (a phone-only test, on the two iPad sizes). Not tested on a real iPad.
- **Projects, and the calm look everywhere (owner follow-up, Decision 106): built on branch `projects`; the owner said
  make it live (2026-12-24).** Schema v7 (additive).
  Something real (`#/plans`) holds projects, plans and the log; every screen outside the climb has the flat, plain
  look. Going live means a copy still on schema v6 (the village's pinned one included) cannot restore a v7 backup.
  Not tested on a real iPad. Checks (2026-12-24): typecheck clean (both configs); check:stubs clean; vitest 749/749
  (unit 635, levels 45, game 69); REVIEW.md regenerated; build clean; privacy scan clean. Playwright, every
  spec on all three projects: 166 passed, 2 skipped (a phone-only test, on the two iPad sizes).
- **The simpler camp (owner follow-up, Decision 105): built on branch `simpler-camp`; the owner said
  make it live (2026-12-22).** Four choices at camp, Looking back and Your things, a shorter log
  with one optional question that takes turns, calmer tiles. No schema change. Checks: (2026-12-22)
  typecheck clean; check:stubs clean; vitest 733/733 (new `reflect.test.ts`; levels 45/45 included); build
  clean; REVIEW.md regenerated; privacy scan clean. Playwright, every spec on all three projects, run in
  parts: all passed except one phone run of courage "watchers for real", where a climbing drag did not
  register; repeated alone it passed 4 of 4. The camp's story note was reworded after that; camp-screens and
  brave were run again on the final build (iPad portrait and phone): 16 passed.
- **Older voice (owner follow-up, Decision 104): merged and live (PR #5).** Pressure, hardest part and next-time questions in place of "how scary"; a drier, older goat; six
  idea cards for an older kid. Checks (2026-12-20): typecheck clean; check:stubs clean; validate 28/28;
  vitest 728/728; review regenerated; build clean. Playwright runs on the pull request.
- **The improvement list (owner follow-up, Decision 103): merged and live (PR #4).** Schema v6. Campfire Night (a playable show for part two's new song); "Will anyone notice?"
  before and "What would you tell a friend?" after a slip, read back on the stone; the Weather Station's
  "Before it felt finished" and "Will anyone notice? In real life"; a plan's own no-more-changes day; the
  grown-ups' cairn page shows these answers; the scrappy sign; the trail call and the scramble line (both
  held back until 2027-02-01 or a grown-up opens them); one plain line on the Beta Map when she kept
  climbing after falls. Checks (2026-12-19): typecheck clean (both configs); check:stubs clean; validate
  passed (8 files, 28 tests, the scramble line's own 7 included); vitest 728/728 in 58 files; review 5/5
  with REVIEW.md regenerated; build clean. Playwright specs added or updated (brave, courage) but not run
  here: they run on the pull request. Privacy scan of the diff: clean.
- **Keep going after a slip (owner follow-up, Decision 101): merged and live (PR #2).** Part two of the goat's story (Decision 102) is merged into this branch.
  The festival's end card and goat notice, in one plain sentence with no number, when some beats slipped by
  and she kept drumming; a new happened chip "I slipped up, and I kept going"; two brave ideas and two Oops
  Missions about showing something unfinished and not restarting after a slip. No schema change. Checks
  (2026-12-18): typecheck clean (both configs); check:stubs clean; validate passed; vitest 678/678 in 53
  files (new `keptGoing` tests in `festival.test.ts`); review regenerated; build clean. Playwright runs on
  the pull request (GitHub's Mac runners). Privacy scan of the diff and commit message: clean.
- **The goat's story, part two: "A new song" (owner follow-up, Decision 102): merged and live (PR #3).** Three more chapters after the festival (c5 "Not ready yet", c6 "The hum in
  the middle", c7 "Campfire Night"), a recall beat that quotes her newest advice back, a "Part two" heading
  on the story list, new scenes, and grown-up copy. No schema change. Checks (2026-12-18): typecheck clean
  (both configs); check:stubs clean; vitest 681/681 in 53 files; review 5/5 with REVIEW.md regenerated
  (part two added); build clean. Playwright story counts updated (8 chapters, 7 waiting) but not yet run.
  Privacy scan of the diff: clean. Later merged and deployed (2026-12-18, the owner said make it live).
- **How finished it felt, and did anyone notice (owner follow-up, Decision 100): built, checked and
  merged to main and deployed (2026-12-11, the owner said make it live).** Two optional log questions ("How finished does it
  feel?" before, "Did anyone notice a slip?" after), a new happened chip, both answers read back on the
  stone, schema v5 (v4 → v5 changes only the version). Checks (2026-12-11): typecheck clean (both
  configs); check:stubs clean; validate 21 + 17 passed; vitest 674/674 in 53 files (new
  `migrationV5.test.ts`, 10 tests); review 5/5, REVIEW.md unchanged; build clean. **Playwright, on a
  GitHub-hosted runner (2026-12-11; a temporary branch-only workflow, since removed):** every log-flow,
  backup, ideas, keyboard and test-mode spec passed on both iPad projects, including the new
  `brave.spec.ts` test; the phone project was cut off by the job's time limit. Seven game-play specs
  (send-pitch1 ×2, looks-scary, first-run reload, courage watchers ×2 and festival, finale) failed on
  that slow runner, and the same seven failed on an unchanged copy of main in the same environment, so
  they are the runner, not this change. Still worth one local whole-suite run before merging. Privacy scan of the diff and commit
  message: clean.
- **The Family Hub village (owner follow-up, Decision 99): merged and live.** Inside
  the village, camp has "Back to the village"; at the old address, Grown-ups → Backup and data has "Moving to
  the village" with Pack for the village. `src/village/village-pack.js` + `.d.ts` are byte-for-byte copies
  from familyhub (`cmp` identical). No storage name added, no save change, no test added or changed. Checks
  (2026-12-06): typecheck clean (both configs); check:stubs clean; validate 21 + 17 passed; vitest 664/664 in
  52 files; build clean (precache unchanged, 11 files); Playwright, the whole suite on all three projects
  with PW_WORKERS=2: 136 passed + 2 skipped (the phone-only sideways-keyboard test on the two iPad projects).
- **Courage update (owner follow-up): merged and live (pushed 2026-11-22).** See "Courage update" below for the requirements, design and per-part status (parts 0–7 done).
  Final checks (2026-11-22): typecheck clean (both configs); check:stubs clean (the one new "placeholder"
  hit is the conversation field's input hint); validate 21 + 17 passed; vitest 661/661 in 52 files (review
  5/5, REVIEW.md current); Playwright, the whole suite on all three projects with PW_WORKERS=2: 136 passed +
  2 skipped (the phone-only sideways-keyboard test on the two iPad projects), zero console errors, including
  `e2e/courage.spec.ts` (13 tests × 3 devices: the v3 → v4 migration, each feature in test mode, and what
  test mode skips by design). Privacy scan (as Decision 88) of the tree and every new commit's message and
  author/committer: clean.
- **Done (before the courage update).** All seven stages are complete and committed. Ready to deploy (DEPLOY.md).
- **Owner follow-ups (after Stage 7):**
  - [x] **Unlock rule: a pitch needs its stones and the pitch below sent** (Decision 5, amended). Pitch n opens
    when the cairn holds n − 2 stones AND Pitch n − 1 has been sent; the hidden-trail words name whichever is
    missing (a stone, the pitch below, or both). Model `lockReason`; map, climb card, Beta Map, cairn line,
    How to cheer; unit + e2e tests updated. Checked: typecheck clean; check:stubs clean; vitest 485/485 in 40
    files; Playwright (all 13 specs, PW_WORKERS=2) 70 passed + 2 skipped (the phone-only sideways-keyboard
    test on the two iPad projects), zero console errors. No level data changed.
  - [x] **Parent mode: hide built-in ideas and Oops Missions (reversible)** (Decision 85). Idea cards page lists
    every built-in card in her screen's groups with a Shown/Hidden switch, hidden counts and "Show all again";
    her ideas screen leaves hidden cards (and emptied groups) out. `SaveData.hiddenIdeas`, schema v2 with a v1 → v2
    migration; rules in `model/ideas.ts`. Checked: typecheck clean; check:stubs clean; vitest 500/500 in 41 files;
    Playwright (the specs this touches: ideas (new), backup, brave, camp-screens, testmode; PW_WORKERS=2, all
    three projects) 30 passed, zero console errors. No level data changed.
  - [x] **REVIEW.md: every brave idea, Oops Mission and goat line in one place** (Decision 86). Generated by
    `tests/unit/review.test.ts` from `content/ideas.ts` + `content/goatLines.ts` (`npm run review` rewrites it;
    `vitest run` fails while it is stale or while any goat line or story beat isn't placed in its layout). No
    content wording changed. Checked: typecheck clean; check:stubs clean (now also scans REVIEW.md); vitest
    505/505 in 42 files. No app code, level data or e2e spec changed, so no Playwright run was needed.
  - [x] **PIN recovery: a one-time recovery code replaces the multiplication** (Decision 87, superseding 13). Right
    after the PIN at first run a grown-up gets a 12-character code (no 0/O/1/I/L, shown as K7QM-4XPA-TR9D) to write
    down; only a salted hash is saved, on "I've written it down" (a reload first shows a new code). "Forgot PIN?" →
    the code (any case, spaces/dashes ignored) → a new PIN → the old code is used up and a new one is shown once;
    after five codes that don't match, a 30 s wait per try. No code on the save (older games) → a plain
    explanation, no back door. Change PIN → "Make a new recovery code"; the grown-ups' home invites one while
    there is none. Schema v3 (v2 → v3 migration). The press-and-hold and times-table question are gone.
    Checked: typecheck clean; check:stubs clean; vitest 527/527 in 43 files; Playwright (the whole suite,
    PW_WORKERS=2, all three projects) 88 passed + 2 skipped (the phone-only sideways-keyboard test on the two
    iPad projects), zero console errors; first run 25 taps (was 24); `recovery` and `first-run` re-run on the
    final build: 12 + 9 passed. No level data, goat lines or ideas changed.
  - [x] **Privacy and shared-origin pass** (Decision 88). A scan of every commit, message, author/committer field
    and the working tree found no age, health term, school or place name, family name, or the owner's old name
    or email; four comment/doc lines that echoed the private brief's audience now say "a young climber" and point
    to `.brief/` for audience and reading level. Those rewordings and every commit's author + committer (the
    owner's GitHub handle + noreply address) went into one history rewrite, before anything was pushed. Shared
    origin: every key and cache was already `upanyway:`-prefixed, the worker deletes only its own caches and
    reset never clears storage, so no key was renamed and no save needs migrating. New: if another app on the
    origin removes this app's keys while it is open (`localStorage.clear()`), the app writes its save and backup
    straight back; a changed key (a reset or restore in another tab) is still taken, never undone.
    An independent read-only review (three reviewers, each finding verified) found four races in the first
    version of the write-back, all fixed and unit-tested (Decision 88 a–c and the backup re-read). Checked:
    typecheck clean; check:stubs clean; validate 21 + 17 passed; vitest 542/542 in 43 files (each new
    write-back test fails with its fix knocked out); review 5/5, REVIEW.md unchanged; Playwright (the whole
    suite, PW_WORKERS=2, all three projects) 91 passed + 2 skipped (the phone-only sideways-keyboard test on the
    two iPad projects), zero console errors, including the new `shared-origin` spec (it fails on the code from
    before the write-back). No level data, goat lines or ideas changed.
  - [x] **Progression: "after passing a pitch she can't go on"** (Decision 89). Cause: the unlock rule working
    as designed (a stone short — Pitch 3 needs one, each pitch after one more), not a bug; the old hidden-trail
    words gave no number and the map's big button replayed the last pitch. New `progression.test.ts` (50 tests)
    drives the recorder, the store and a relaunch for every pitch. The rule is unchanged; the trailhead card
    now says exactly what is missing with a big Go to my cairn and two brave ideas. Checked: typecheck clean;
    check:stubs clean; vitest 594/594 in 44 files; Playwright (unlock, first-run, send-pitch1, camp-screens;
    all three projects) 33 passed. The whole suite runs with the update fix below.
  - [x] **Updates reach the Home Screen app** (Decision 90). Checks for a new version on launch, back in the
    foreground and back online; a waiting update shows "New climbs have arrived!" at camp and switches over
    only on her tap (never mid-climb, never by itself at camp); parent mode's home shows the version
    (1.1.0 · build · date). Saves untouched; only older `upanyway:` caches deleted. New `e2e/update.spec.ts`
    (a real update against its own server) and `tests/unit/update.test.ts`. Checked at the end of both fixes:
    typecheck clean; check:stubs clean; validate 21 + 17 passed; vitest 599/599 in 45 files; review 5/5,
    REVIEW.md unchanged; Playwright (the whole suite, PW_WORKERS=2, all three projects) 97 passed + 2 skipped
    (the phone-only sideways-keyboard test on the two iPad projects), zero console errors.
- **Final verification (Stage 7):**
  - `npm run typecheck` — clean (both configs).
  - `npm run check:stubs` — clean (no unfinished-work markers, skipped tests or empty content lists).
  - `npm run validate` — lesson + all 16 pitches pass (every route step has a forgiving leap at ≤ 85% power,
    ±4°, ±6%; wind steps ±0.25 s; Big Leaps and Fear Forecast camps can't be skipped).
  - `npx vitest run` — 477/477 tests in 40 files.
  - `PW_WORKERS=2 npx playwright test` — 67/67 on WebKit with touch at 820×1180, 1180×820, 390×844, zero
    console errors (first run 24 taps ≈ 16 s scripted; lesson; send p01 by replaying saved solutions as
    touch drags; Looks Scary; finale; log a brave thing; plans; unlock Pitch 3; every camp + parent screen;
    letters; backup export → reset → import; test mode; keyboard; two tabs; offline with the server stopped).
  - `npm run build` — dist 1.3 MB (JS 785 KB, 254 KB gzipped; CSS 133 KB; 2 font files); 11 files precached.
- **Owner actions:** see Known issues (one Airplane Mode check on the real iPad); then create the GitHub repo and
  push (DEPLOY.md).

## How to resume

```bash
npm install
npm run dev          # http://localhost:5173/upanyway/
npm run typecheck    # tsc --noEmit
npm test             # vitest: unit + level validator (writes src/game/levels/solutions.json)
npm run e2e          # playwright (webkit) against a production build + preview
npm run build        # dist/ for GitHub Pages
npm run review       # rewrite REVIEW.md after changing ideas or goat lines (vitest fails while it's stale)
```

- The original brief lives at `.brief/SPEC.md` (gitignored — it contains family
  context and must never be committed). The **Requirements checklist** below is
  the de-personalised, committed version of it; when they disagree, the brief wins.
- Work in stages (see **Stages**). Commit at the end of each stage with the
  stage name in the message, and update this file in the same commit.
- Never ask the owner questions unless truly blocked: decide, then log it under
  **Decisions**.

---

## Requirements checklist (from the brief, condensed — nothing dropped)

`[R]` = an explicit *reject* rule from the brief. Treat these as hard constraints.

### Purpose and feel
- Teaches through play (never lectures): (1) it's okay to be scared and do it
  anyway — fear comes along but doesn't decide; (2) it's okay to fail — a flop is
  information, not a verdict.
- Main currency = REAL brave things done in life; they open the mountain. Climbing
  is where she practises failing somewhere safe.
- Feel: warmth of *A Short Hike*, Celeste's attitude to falling (instant retry,
  attempts worn with pride). Spirit only — nothing copied.

### Platform
- Static web app, installable PWA, fully offline after first load. iPad Safari
  first (portrait + landscape); must also work on a phone.
- Vite + TypeScript. Canvas 2D for the climb; plain DOM/CSS for everything else.
  Pointer Events; `touch-action: none` on the canvas. [R] no game engine, no UI framework.
- GitHub Pages under this repo's path (`/upanyway/`). Provide step-by-step hosting
  + "Add to Home Screen" instructions.
- Shared origin with another family app: prefix EVERY storage key and cache name
  with `upanyway:`; SW scoped to the app path; only ever delete caches with that
  prefix. [R] generic keys/cache names like "state", "save", "v1".
- Data on-device only: localStorage, versioned schema + migrations;
  `navigator.storage.persist()` where supported. Export/Import JSON in parent mode.
- Public repo: no personal names/data in source; all personal data entered at first
  run. No runtime network requests, no analytics; font bundled locally.
- Touch: targets ≥ 48px; nothing depends on hover; no double-tap zoom; no page
  scroll/bounce during play; safe areas respected; text inputs stay visible above
  the iPad keyboard. Audio unlocks on first tap; a mute toggle is ALWAYS visible.
- Performance: cap devicePixelRatio at 2; pre-render parallax layers offscreen.

### World and look
- Working title "Up Anyway". She names her mountain at first run.
- Climber fully customisable: hair style + colour, skin tone, outfit, helmet, backpack.
- Companion: fluffy baby mountain goat in the backpack, scared of heights; she names
  it. Peeks out, covers its eyes on big leaps, ears flap when she falls.
- Cozy storybook: layered paper-cut parallax mountains, soft gradients,
  sunrise→sunset palette by zone, rounded shapes, gentle particles (fireflies,
  leaves, snow). Juice: squash-and-stretch on launch/landing, dust + chalk puffs,
  smooth camera. Not a loud arcade game.
- Everything drawn in code; original art. [R] placeholder shapes for climber or goat —
  both need faces, expressions, personality.
- Web Audio synthesis only: leap whoosh, soft landing, rope "boing", cartoon goat
  bleat, stone clack, gentle generative ambient.
- Plain English for a young climber (audience and reading level: see .brief/). Introduce each climbing word (pitch, whipper,
  beta, send) with one line the first time it appears.

### Story rules
- She climbs for herself: to reach Sky Lake at the summit and see everything from
  the top. Nobody needs rescuing; nothing bad happens if she stops.
  [R] rescue plots, anyone in danger, ticking clocks.
- Fear is a passenger, not a monster: the goat IS the fear — it comes along, says so
  out loud, the climb goes on anyway. [R] fear as villain/boss.
- Each zone: one Looks Scary moment that turns out gentle up close. Before: one-tap
  Fear Forecast (0–10, weather icons sun→thunderstorm). After: "How scary was it
  really?" + one-line comparison ("Forecast 7. Really 2.").
- Finale at Sky Lake: goat climbs out of the backpack for the first time, makes its
  own wobbly leap, flops into the lake, they both laugh.
- Teach by doing. At most one line of moral per camp, from the goat, never a
  narrator. [R] lectures, quizzes, "the lesson here is…".

### The climb
- One gesture: touch, drag back, release (slingshot). Power ∝ drag length, clamped.
  Dotted arc previews the first ~40% of the flight. Dragging back onto the climber cancels.
- Lands on ledges (stand) or catches holds (hang) when the path passes within reach.
  Side contact stops horizontal motion — no pinball bouncing.
- Fixed-timestep deterministic physics (same input → same result). Every difficulty
  knob (gravity, max power, preview length, hold reach, crumble delay, wind) in ONE
  `tuning.ts`.
- THE ROPE: a fall below her last camp is caught and swings her back to camp, in play
  again in < 1 s — no screens, no penalty. First time: goat explains the rope is why
  climbers can try hard moves. [R] lives, "Game Over", losing progress past last camp.
- CHALK: every failed leap leaves its full arc as a faint chalk line (last 3 visible,
  fading).
- WHIPPERS: every fall plays one of 16 silly named fall poses (The Starfish, The
  Pancake, The Spaghetti Arms, The Dramatic Swoon, …) — short limb-angle animation on
  a simple rig. A new one pops "New flop unlocked!" and joins the Hall of Flops.
- BIG LEAPS: marked gaps; shorter preview (can't see landing); camera pulls back to
  show the drop; knees wobble; goat gulps. Wobble is visual only. Trying one counts
  as brave whether or not she lands it.
- BETA: after 3 falls at one spot the goat offers a hint from her last attempt ("We
  were a bit short. More power?"). After 6, she can tap to see a faint ghost of a
  working arc. Asking for beta is what real climbers do.
  [R] hints that cost anything or are framed as giving up.
- Attempts, not deaths: attempts = whippers + the send. End of every pitch: BETA MAP —
  all failed arcs as faint chalk under the bright route that worked: "Sent in 14
  attempts. Every whipper got you here." [R] stars/medals/timers for fewer falls.
- No visible clock while climbing.

### The mountain
- 5 zones × 3 pitches + summit pitch = 16. Each pitch 3–4 screens tall; a camp at
  least every screen. Gentle ramp; every pitch takes a few attempts; none impossible.
  1. Meadow Slopes — leaping, ledges, rope, chalk. Looks Scary: first Big Leap (looks huge, is easy).
  2. Firefly Hollow — holds + hanging. Looks Scary: glowing eyes in a dark cave (fireflies).
  3. Crumble Cliffs — ledges crumble a moment after landing; you only find out by
     landing on them. Looks Scary: rumbling cliff (a bear snoring in a cave).
  4. Gusty Ridge — wind gusts on a learnable rhythm. Looks Scary: rickety rope bridge (it holds).
  5. Cloud Steps — Big Leaps through fog. Looks Scary: giant shadow (a fluffy marmot, backlit).
  6. Summit pitch → Sky Lake finale.
- Hidden holds: some shortcut holds reveal only when she falls past them ("Spotted a
  hold on the way down!"). Never on the required route.
- Levels are data; each lists its required route as ordered ledge/hold ids.

### The Cairn (main currency)
- Logged from camp; one question per screen; big buttons; under a minute:
  1. What's the brave thing? (type or pick an idea card)
  2. Fear Forecast 0–10 (weather icons)
  3. What are you worried might happen? (optional, one line)
  4. "I'll do it later" (→ Plans) or "I already did it!"
  5. After: How scary was it really? What actually happened? How did it go —
     "Nailed it" / "Wobbly, but I did it" / "Flopped — and I'm still here".
     What did I learn? (optional, suggestion chips)
- Each adds a stone with a satisfying stacking animation; tap a stone to read it.
  All three outcomes earn the same stone; a flop is also framed in the Hall of Flops.
- Flat rewards: one stone per brave thing regardless of fear number; max 3 a day.
  [R] rewards scaling with fear rating.
- Plans: "I did it!", "Not today", "Make it smaller". Not today costs nothing ("Fear
  won this round. That's allowed."). Make it smaller suggests smaller versions (half
  of it, with someone first, practise at home first) or write her own.
  [R] streaks, expiry, guilt, sad faces, nagging reminders.
- Brave = safe but scary. Say so once at first run AND on the ideas screen: if
  something could really hurt you or someone else, the brave move is to stop and
  tell a grown-up.
- She always chooses. Parents can add idea cards, never assign. [R] parent-assigned tasks.
  **Owner's change (Decision 85):** grown-ups can also hide any built-in brave idea or Oops Mission from her
  ideas screen — hidden, not deleted, and reversible ("Show all again").
- Idea cards: ≥ 30 brave ideas a young climber would recognise (audience and reading level: see
  .brief/; school canteen, swimming lessons, everyday school life — nothing identifying) (ask the teacher a question, order food yourself, jump in the deep end,
  join a game with kids you don't know, say "I don't know" out loud, ask for help, say
  what you actually want even when it's different) + ≥ 16 OOPS MISSIONS (small
  deliberate imperfections: odd socks for a day, draw with your other hand and show
  someone, draw in pen so you can't erase, leave one mistake in a note and don't fix
  it, tell your worst joke, stop a puzzle when the timer rings). Oops missions never
  touch graded schoolwork, safety, or anyone's feelings.

### Connecting the halves
- Stones never spent. Pitches 1–2 free; pitch n opens when the cairn holds n−2 stones
  ("The trail ahead is hidden. Add a stone to your cairn to find the way.").
  Unlocked pitches replay freely.
  **Owner's change (supersedes the line above, Decision 5):** Pitch 1 is open from the start; pitch n (n ≥ 2)
  opens only when the cairn holds n−2 stones AND she has sent pitch n−1. Test mode still opens everything. A
  hidden pitch's message names whichever is missing: a stone (the brief's line), the pitch below ("The trail
  ahead is hidden. Climb Pitch 4 first to find the way."), or both in one sentence.
  **Owner's change (Decision 89, supersedes those words):** the trailhead says exactly what is missing, with
  the number ("1 more stone opens this trail.", "Climb Pitch 4 to open this trail.", or both), shows the
  stones she has and needs, and offers a big Go to my cairn and two brave ideas. The rule is unchanged.
- After the summit: each new stone also unlocks a camp decoration or gear; the
  mountain can be re-climbed at night with the goat climbing beside her.
- Daily climb time = parent setting (default 20 min), shown as a small sun sinking,
  never a countdown. When it runs out she finishes her current attempt, then "The
  sun's going down. The mountain will be here tomorrow." Camp, cairn and museum
  (Hall of Flops) stay open.

### Camp (hub)
- Cairn; Weather Station (forecast vs really across real brave things; caption "Fear
  forecasts usually come in stormier than the real weather."; friendly empty state
  until 3); Hall of Flops (16 pose cards; her real flops framed with respect, "what I
  learned" as caption; Grown-ups' Wing for parents' flops) [R] jokey treatment of her
  real flops; Letters ("Spotted!" notes from parents; each adds a bonus stone, max one
  a day); Wardrobe; Trail Map; Badges.
- Badges for attempts + courage only: first whipper; 10/50/100 attempts; first Big
  Leap tried; first Oops Mission; first "Flopped — and I'm still here"; first Not
  today turned into a smaller step; first time asking for beta; 5 forecasts stormier
  than the real thing. [R] badges for speed, streaks, flawless runs.

### Goat's voice
- 80+ lines, each ≤ 12 words, grouped by moment: aiming, aiming at a Big Leap,
  landing, Big Leap landed, Big Leap missed, falling, repeat falls, hints, Looks Scary
  before + after, camp idle, stone added, flop logged, Not today, summit.
- Scared is allowed and named; going anyway is the move ("My legs are jelly. Let's go
  anyway?", "WHEEE — rope's got us. Now we know.", "Huh. Looked way scarier from down
  there."). [R] "Don't be scared!", "Nothing to be scared of!", "Be brave!";
  [R] generic "Good job!" (name the specific try); [R] "Oh no", "You failed",
  "Try harder", disappointed reactions.

### First run (< 3 minutes)
Parent: sets 4-digit PIN, enters what she calls each parent, hands over. (Owner's change, Decision 87:
right after the PIN, a one-time recovery code for the grown-up to write down — one more tap.) Kid: designs
climber, meets + names the goat, names her mountain, 20-second lesson (leap, fall,
rope catches), one screen on brave vs dangerous, one line telling her that her parents
can read her cairn to cheer her on. Then Pitch 1.

### Parent mode (PIN)
- Daily climb minutes; sound. Write a Spotted! letter; add a Grown-ups' Wing flop;
  add idea cards (owner's change: and hide/show built-in ones, Decision 85). Read her cairn and plans. One-page "How to cheer" (praise the try
  not the result; ask "What did you learn?" not "Why didn't you…?"; tell her about your
  own flops; don't rescue too fast; never use the game as reward/punishment for other
  things; never compare her with a sibling). Export/Import JSON, reset, Test mode
  (unlocks everything). No leaderboards; nothing compares her with anyone.
  **Owner's change (Decision 87):** a forgotten PIN is reset with the recovery code written down at setup
  (Change PIN can make a new one); nothing on her screens mentions it.

### Quality bar (run, don't claim)
- Level validator (Vitest) with the REAL physics: for every step of every pitch's
  required route, search angle × power for a leap landing on the next element. Assert
  one exists at ≤ 85% max power that is forgiving: still lands across ±4° and ±6%
  power around the best input. Wind steps may wait for a calm phase; crumble steps
  must launch inside the crumble delay. Save solutions. Fix failing pitches by editing
  the level, never the validator. [R] loosening tolerances or skipping a pitch.
- Unit tests: schema migrations, export/import round-trip, stone limits, daily cap,
  attempt counting.
- Playwright on WebKit with touch at 820×1180, 1180×820 and a phone size: complete
  first run; log a brave thing; open pitch 3; send pitch 1 by replaying its saved
  solution as pointer drags; open every camp screen; export + re-import. Zero console errors.
- Before done: search repo for TODO, FIXME, lorem, "coming soon", placeholder text,
  empty content arrays. [R] content stubbed "to fill in later".
- If everything passes, say so plainly. No invented polish rounds.

### Done means
Installed on an iPad, set up in < 3 minutes, playable offline from Meadow Slopes to
Sky Lake with real brave things opening the way, every check above passing.

---

## Courage update (owner follow-up after Stage 7)

The owner's brief for this lives in `.brief/COURAGE.md` (gitignored: family context). This is the
de-personalised, committed version. Purpose: practise being watched (and maybe judged), performing,
and asking grown-ups for help. `[R]` = the owner's reject rules.

### Requirements
1. **Nerves meter.** Before Big Leaps and Looks Scary moments a heart meter fills. "I'm excited!" turns it
   into jump power, or she follows the breathing guide to steady her climber. Both give the same help;
   ignoring it is fine. [R] the meter blocking a jump, or appearing on ordinary moves.
2. **Windy ledges.** Gusts that the breathing guide calms: a circle that grows 4 s (in) and shrinks 6 s
   (out). No timer, no fail state.
3. **Ranger station.** Some sections can't be read from the ground; the beta comes from asking the ranger
   at the station or the helper at the camp desk, choosing or typing what to say. A closed-trail scene:
   the trail she expected has moved and she asks where it went. Every helper is kind and glad she asked.
   [R] strangers on the trail: helpers are staff at a desk or station.
4. **Watchers.** On some pitches climbers and animals watch from nearby ledges. Before the pitch she
   guesses how many will laugh if she falls; afterwards the game shows what they were really doing (their
   own climbs, not looking, or cheering). A "Guessed vs really" tally on the Weather Station.
   [R] any watcher who laughs, points or frowns, even gently.
5. **The goat's stage fright.** A story in 3–4 chapters at camp: the goat (her name for it) has to sing at
   the Mountain Festival and is scared of the other goats watching. She coaches it by choosing or typing
   advice. What she types is saved and quoted back at the cairn when she logs a brave thing and before
   the festival ("Remember what you told <goat>?"). [R] the goat's fear solved by being told not to be scared.
6. **The Mountain Festival** (the story's finale). A short rhythm section, an original melody synthesised in
   Web Audio: the goat sings, she taps the beat. A missed beat costs nothing; the show only ends early if
   she stops. Generous timing windows and a tap-along latency calibration. [R] accuracy percentages,
   stars, grades or any score.
- **Unlocking.** Progress = stones added + pitches sent since this update first loaded on the device.
  Straight away: 1, 2, 3 and chapter 1. Watchers start on the next pitch she opens. Each later chapter
  needs a progress threshold AND ≥ 7 days since the previous chapter opened; the festival also waits for
  an optional "festival opens on" date (parent mode). Thresholds + day gap in tuning.ts. The festival
  replays freely once open. Parent mode: "Open the next chapter now". Test mode unlocks everything.
  Climbing still counts against the daily sun; camp does not.
- **Badges, trying only:** first "I'm excited", first calm breath on a windy ledge, first question at the
  ranger station, first festival.
- **Storage:** schema bump + migration from v3, tested against a fixture built from the v3 schema with
  made-up data (never a real save). Never reset or drop progress; every new storage key `upanyway:`.
- **Privacy:** no name, age or personal detail in code, tests, docs or commit messages; the same privacy
  scan as Decision 88 before any push.
- **REVIEW.md:** every new kid-facing line, grouped by feature.
- **Checks:** typecheck, stub search, validator, unit, Playwright (migration test, an e2e run through each
  new feature in test mode). Stop before pushing.

### Part status
- [x] **0. Foundation: schema v4** (Decision 91). `COURAGE` constants in `game/tuning.ts` (outside `TUNING`,
  which is hashed into every level). `SaveData.story / watchers / helpers / festival` + four new `stats`
  counts; `v3to4` migration + `courageStart()`; `model/story.ts` (progress, opening rule, advice, quote);
  `model/unlocks.herPitch`. Tests: `migrationV4.test.ts` (against `tests/unit/fixtures/save-v3.json`),
  `story.test.ts`; older migration/backup tests updated for v4.
- [x] **1. Nerves meter** (Decision 92). `screens/climb/nerves.ts` + `courage.css`, `ui/breathGuide.ts` + `breath.css`;
  play.ts `maybeNerves()` (a Big Leap's `from` or a Looks Scary `forecastAt`, once per spot per climb, after
  the pitch card and any Fear Forecast); `ClimbSession.steadyAt` → `previewPath` uses
  `COURAGE.nervesPreviewFraction`, the line tints warm/cool (`RenderFrame.previewTone`), knees stop knocking
  (`character.bigLeapSpot`). Badge `excited` (stats.excited). Goat groups `nervesMeter`, `nervesExcited`,
  `nervesBreath`. REVIEW.md §4.1. Tests: engine (help lengthens only the line; the leap is identical step by
  step), badges. E2E comes with part 7 (`e2e/courage.spec.ts`).
- [x] **2. Windy ledges** (Decision 93). `content/windyLedges.ts` (one ledge on p01–p09 and p13–p15),
  `game/render/windy.ts` (`WindyLedges`: gust rhythm on the real-time clock, streaks + leaves, `calm()`),
  `screens/climb/windy.ts` (the Breathe card), `CharacterAnimator.standingWind` (she leans into it while
  standing), play.ts `maybeWindy()` + a hook-slot stack (`addLayer`, so the Looks Scary set-piece, windy
  ledges and later layers share the renderer's slots). Badge `calm-breath`. Goat `windyLedge`, `windCalm`.
  REVIEW.md §4.2. Tests: `windyLedges.test.ts` (placement rules; rhythm; calm stays calm).
- [x] **3. Ranger station, camp desk, misty stretches, the moved trail** (Decision 94). `content/helpers.ts`
  (helpers, `MIST_SECTIONS` on p01–p04, p06, p10, p12, p16, her ways to ask + the helper's answer to each,
  `stepWords`/`sectionSteps`: the beta from the level data), `model/helpers.ts` (read, the moved trail,
  topics, `recordAsk`; test-mode memory), `screens/ask.ts` (`#/ask/ranger|desk?about=&from=`) +
  `ask/avatars.ts`, `ask/sketch.ts`, `ask/trailClosed.ts`, `ask/ask.css`, `ui/talk.ts` + `talk.css` (the
  conversation, shared with the goat's chapters), `game/art/helpers.ts` (Ranger Maple, Fern, the desk scene),
  `game/render/mist.ts` + a new renderer hook slot `'ledges'` (over the rock, under her). Climb: Ask button at
  the camp under an unread stretch, goat `mistAhead`; climb.ts shows the Trail closed card (debug
  `pendingPrompt` 'moved'). Camp tile "Camp desk"; the Trail Map's footer "Ranger station". Badge
  `first-question`. REVIEW.md §4.3. Tests: `helpers.test.ts`.
- [x] **4. Watchers + Guessed vs really** (Decision 95). `content/watchers.ts` (a crowd per zone; kinds,
  what each can do, `DOING_GROUP`), `model/watchers.ts` (`hasWatchers`, `watchersOn` placement clear of the
  route, guess, `recordWatchedSend`, tally; test-mode memory), `game/art/critters.ts` (marmot, bird, pika),
  `game/render/watchers.ts` (`WatchersLayer` in the 'behind' slot, `drawWatcherFigure`, seeded climber
  looks), `screens/climb/watchers.ts` (`guessPrompt`, `watchersReveal`); play.ts asks the guess on the first
  ready with no guess (prompt 'guess'), the goat's `watchersFall` on the first fall, the reveal before the
  Beta Map (prompt 'watchers'). Weather Station: "Guessed vs really". REVIEW.md §4.4. Tests:
  `watchers.test.ts`. A new game's moved trail is now Pitch 3's (watchers start on Pitch 2: one new thing at a
  time); the migration nudges the moved trail one pitch up if it would land on the watchers' first pitch.
  E2E: `answerPrompt` answers 'guess'; send-pitch1 answers it on Pitch 2; testmode counts every badge.
- [x] **5. The goat's stage fright** (Decision 96). `content/goatStory.ts` (4 chapters of beats: scene / goat /
  Fern / her coaching turn with 3 choices + her own words / a breath together; `FESTIVAL_GOAT`),
  `screens/story.ts` (`#/story` list, `#/story/:id` a chapter as a conversation) + `story/story.css`,
  `game/art/storyScene.ts` (her by the fire, the goat in the backpack set down beside her, a prop per
  chapter), camp tile "{goat}'s big song" (note when a part is new; camp runs `refreshStory`), the cairn's
  "Remember what you told {goat}?" (cairn.ts `rememberAdvice`, once a day after a brave thing lands),
  `screens/parent/story.ts` (#/parent/story: parts, what the next waits for, "Open the next chapter now",
  "Festival opens on", her advice). `applyTestMode` also clears the test-mode memories. REVIEW.md §4.5
  (§4.6's festival words are in place for part 6). Tests: `goatStory.test.ts`.
- [x] **6. The Mountain Festival** (Decision 97). `content/festivalSong.ts` (the original tune: count-in + 18
  bars, G major pentatonic over G/C/D/Em, 76 beats ≈ 52 s at 88 bpm), `audio/festival.ts` (`showClock` on
  `getOutputTimestamp` with a latency fallback; `playSong` look-ahead scheduler: the goat's bleaty voice,
  pad chords, pulse, count-in; `drumHit`; `playTuneClicks` + `latencyFrom` (median offset, ≥ 5 taps);
  `beatFor` (± `COURAGE.festivalWindow` 0.24 s)), `game/art/festivalScene.ts` (`FestivalArt`: stage, her
  with a drum, the goat singing from the backpack, tinted audience sprites that sway and stomp),
  `screens/festival.ts` (#/festival) + `festival/festival.css`; `model/story.ts` `recordFestivalShow`,
  `festivalLatency`/`setFestivalLatency` (test-mode memory). Badge `festival` on the first show (started).
  REVIEW.md §4.6. Tests: `festival.test.ts`; `goatInPack.test.ts` allows the audience (other goats).
- [x] **7. REVIEW.md, every check, privacy scan.** REVIEW.md §4 lists every new kid-facing line by
  feature (generated; `review.test.ts`). `e2e/courage.spec.ts`. The festival pre-renders its still backdrop
  once per size and draws at 30 fps (two festival pages side by side starved WebKit at 60 fps with a full
  redraw). "Tune the taps" opened from its button counts as the one-time offer.
- **Not checked here (needs the real iPad):** the festival's audio timing and the tap calibration on iPad
  Safari (WebKit in Playwright may run without audio; the e2e accepts "turn the sound on"); how the singing
  voice sounds through the iPad speaker; touch latency on the drum; the breathing circle's feel at 4 s / 6 s.

---

## Architecture

### Overview
- **No framework, single bundle.** `src/main.ts` boots: CSS + bundled font, `initStore(localStorage)`,
  persistent shell (mute toggle), hash router, audio unlock listeners, service-worker registration
  (production only). Screens are statically imported (no lazy chunks → no chunk-load failures offline).
- **Hash router** (`#/camp`, `#/climb/p03?night=1`) — works on GitHub Pages with no 404 tricks and inside
  the SW app shell. Each screen exports `(root: HTMLElement, ctx: ScreenContext) => Unmount | void`.
  Navigation uses `pushState`/`replaceState` and renders synchronously; the in-app depth for `ctx.back()`
  lives in `history.state.upDepth`. Every route change (push, replace, back/forward, guard redirect) fires
  `ROUTE_CHANGE_EVENT` ('upanyway:route') on window before the old screen unmounts — overlays and the
  glossary listen to that, never to 'hashchange'. A screen may navigate while mounting (render token).
- **Store** (`storage/store.ts`, written): one JSON document at `upanyway:save`; `store().update(fn)`
  mutates, debounces a save (150 ms; flush on `pagehide`/`visibilitychange`), notifies subscribers.
  Writes are try/caught (quota) and surfaced in parent mode. `upanyway:save:backup` holds the previous
  good copy before every migration/import/reset.
- **Model** (`src/model/*`): pure functions over `SaveData` with an explicit `now: Date` — stones + daily
  caps, unlocks, attempts/whippers/sends, badges, climb time, unlockables, PIN + recovery-code hashes. All rules live here
  and are unit-tested without a DOM.
- **Game** (`src/game/*`): pure deterministic physics (`physics.ts`, written) + solver (`solver.ts`,
  written) shared by the engine and the validator; level data; `ClimbSession` state machine (fixed
  1/120 s step, accumulator, frame delta clamped to 0.1 s); input; camera; renderer.
- **Art** (`src/game/art/*`): climber + goat drawn with Canvas paths on a simple rig; also used by DOM
  screens through small `<canvas>` previews.
- **Audio** (`src/audio/*`): one `AudioContext` (`window.AudioContext || webkitAudioContext`), master gain,
  mute; synthesized sfx + generative ambient per zone.
- **PWA**: `src/sw/sw-template.js` + Vite plugin in `vite.config.ts` (written) inject the precache list and
  a content hash → `dist/sw.js`. Cache `upanyway:precache:<hash>`; install fetches with
  `cache: 'reload'` (GitHub Pages sends `max-age=600`) and fails if any entry fails; `activate` deletes only
  `upanyway:`-prefixed caches that aren't current; navigations within scope answer with cached
  `index.html` (ignoreSearch); requests outside the scope are never touched. Registered with
  `scope: import.meta.env.BASE_URL`. Manifest (`public/manifest.webmanifest`): `start_url: "./"`,
  `scope: "./"`, `id: "upanyway"` (resolved against the origin → `https://<host>/upanyway`, unique on the
  shared origin and unchanged if `VITE_BASE` moves the path — never change it once installed),
  `display: "standalone"`, no orientation lock, relative icon URLs.
- **Dialogs** are always in-DOM (`ui/components.ts` modal/confirm) — never `window.confirm/alert/prompt`.
- **Debug hook** for e2e: `window.__upanyway` exposes read-only state + coordinate helpers
  (`climb.state()`, `climb.climberClient()`, `climb.maxDragPx()`, `climb.worldToClient(x,y)`).
- **Platform floor**: iPadOS/iOS 15+. `build.target: 'safari15'`. Never use `crypto.randomUUID`,
  `crypto.subtle`, `structuredClone`, `OffscreenCanvas`, `ctx.filter`, `Array.prototype.at` without
  feature detection. `dvh` always has an `innerHeight` CSS-var fallback.

### Coordinates and units
- World units, **y-up** (altitude). Pitch width `WORLD_W = 400` (x ∈ [0, 400], solid side walls).
  "One screen" = `SCREEN_H = 600` units. Pitch heights 1800–2400.
- Camera scale `s = min(viewW / 420, viewH / 640)`; DPR capped at 2. Portrait iPad ≈ 445×640 units;
  landscape ≈ 920×640 (parallax fills the sides); phone ≈ 420×900.
- Angles in degrees: 0° = right, 90° = straight up, 180° = left. Power = fraction of `TUNING.maxPower`.

### iPad/touch rules (base.css + ui/keyboard.ts)
- `touch-action: manipulation` on `html` AND on every scroll container (`.screen`, `.modal__scroll`,
  `.sheet__scroll`): WebKit restarts touch-action at each `overflow: auto` element. `touch-action: none`
  only on the play surface: `.stage > canvas` (the climb + lesson canvas must sit in a `.stage`; `AimInput`
  also sets it on its canvas) — decorative canvases (camp scene, designer, portraits) let the page scroll.
  `html, body { position: fixed; inset: 0; overflow: hidden; overscroll-behavior: none }`, height `100dvh`
  with a `--vh` fallback from `innerHeight`. Each scrollable screen has its own `overflow-y: auto;
  overscroll-behavior: contain` container. `-webkit-user-select: none; -webkit-touch-callout: none` everywhere except text inputs.
  `-webkit-tap-highlight-color: transparent`. `:hover` styles only inside `@media (hover: hover)`.
- Safe areas: `env(safe-area-inset-*)` padding on the shell, HUD and every screen. The climb canvas is
  full-bleed but the HUD sits inside the insets and the camera keeps the climber + next target inside the
  inset-reduced rect.
- Targets ≥ 48×48 px (CSS var `--tap: 56px` for primary buttons). Inputs/textarea font-size ≥ 16 px (no
  focus zoom; the rule sits after `font: inherit` so it wins). `gesturestart` is prevented (no pinch zoom).
  Dismissible dialogs put their close button top-LEFT (the mute toggle owns the top-right corner).
- Keyboard: `visualViewport` resize/scroll → `--kb-inset`; one-question screens put the input in the top
  half; on focus the input scrolls into view inside the screen's scroll container; on blur
  `window.scrollTo(0, 0)`. The PIN uses a custom on-screen pad (no keyboard).
- Audio unlock on `pointerup`/`touchend`/`click` (WebKit doesn't count `pointerdown` as activation):
  `ctx.resume()` + a 1-sample silent buffer; the listener stays until `ctx.state === 'running'`; re-armed on
  `visibilitychange` → visible and when the context reports `suspended`/`interrupted`.
- Canvas memory: parallax layers are viewport-wide strips ≤ 2048 device px tall, generated lazily as the
  camera rises; far layers at DPR 1; offscreen budget ≈ 24 M px; rebuilt on resize/orientation change;
  every canvas is released (`width = height = 0`) on unmount. Always `document.createElement('canvas')`.
- Night, fog and cave darkness come from palette swaps + pre-rendered overlay bitmaps (cached per resize),
  at most one radial light sprite composited per frame. No per-frame full-screen gradients.

### File layout
```
index.html                 viewport-fit=cover, no zoom, apple-* meta, manifest link   (written)
REVIEW.md                  every brave idea, Oops Mission and goat line (generated: npm run review)
vite.config.ts             base '/upanyway/' (VITE_BASE overrides), SW plugin           (written)
vitest.config.ts           node env; tests/**                                           (written)
playwright.config.ts       webkit; ipad-portrait 820x1180, ipad-landscape 1180x820, phone 390x844
tsconfig.json (src, browser) + tsconfig.node.json (tests, e2e, scripts, configs)        (written)
.github/workflows/deploy.yml   build + deploy to GitHub Pages via Actions
public/manifest.webmanifest, public/icons/*.png (generated by scripts/make-icons.mjs from in-code art)
scripts/make-icons.mjs  scripts/check-solutions.mjs (prebuild: solutions.json level hashes match)
src/
  main.ts  debug.ts
  sw/sw-template.js                                                                       (written)
  app/router.ts (written)  app/shell.ts  app/screens.ts (route table + guard)  app/sw-register.ts
  ui/dom.ts (written)  ui/components.ts  ui/icons.ts  ui/keyboard.ts  ui/fearScale.ts  ui/pinPad.ts
  ui/term.ts (glossary words: first mention shows its one-line definition)  ui/goatBubble.ts
  ui/styles/{tokens,base,components,screens}.css
  storage/keys.ts (written)  schema.ts (written)  migrations.ts  store.ts (written)  backup.ts
  model/clock.ts (written)  ids.ts  rng.ts  hash.ts  pin.ts  recovery.ts  stones.ts  unlocks.ts  attempts.ts  ideas.ts
        badges.ts  climbTime.ts  unlockables.ts  goatVoice.ts (line picker: shuffle-bag, moral cap)
  content/goatLines.ts  ideas.ts  fallPoses.ts  badges.ts  glossary.ts  copy.ts  unlockables.ts
          learnChips.ts  happenedChips.ts  smaller.ts  wardrobe.ts  names.ts  cheer.ts
  game/tuning.ts (written)  types.ts (written)  physics.ts (written)  solver.ts (written)  beta.ts
  game/levels/{index.ts, lesson.ts, p01.ts … p16.ts, solutions.json}
  game/engine.ts (ClimbSession)  game/input.ts  game/camera.ts  game/chalk.ts  game/events.ts
  game/render/{renderer.ts, parallax.ts, palette.ts, terrain.ts, particles.ts, effects.ts, scary.ts,
               overlays.ts, fog.ts, nightGoat.ts, finale.ts}
  game/art/{rig.ts, poses.ts, fallPosesAnim.ts, climber.ts, goat.ts, preview.ts}
  audio/{audio.ts, sfx.ts, ambient.ts}
  screens/setup/{hello,recovery,names,handover,climber,goat,mountain,lesson,brave,cheer}.ts
  screens/{camp,climb,cairn,log,plans,project,weather,flops,letters,wardrobe,map,badges,finale}.ts
  screens/parent/{gate,home,settings,letter,grownupFlop,ideas,readCairn,cheer,data,pin}.ts
  screens/parent/recoveryCode.ts (+ recovery.css: the code shown once — first run, gate, Change PIN)
  village/village-pack.js (+ .d.ts)  the Family Hub village's shared module, a byte-for-byte copy from
                             familyhub src/move/ (never edit it here; Decision 99)
tests/unit/*.test.ts       storage, migrations, backup, stones, climbTime, attempts, badges, unlocks,
                           keys-prefix scan, content rules, beta classification, goat voice,
                           review (builds REVIEW.md and checks the committed copy), recovery codes
tests/levels/validator.ts + tests/levels/zone-*.test.ts (one file per zone so they run in parallel)
e2e/*.spec.ts  e2e/helpers.ts
```

---

## Data schema (`src/storage/schema.ts`, schemaVersion 7 — written; keep this in sync)

```ts
type DayKey = string                       // local 'YYYY-MM-DD'
type Arc = number[]                        // flattened [x0,y0,x1,y1,…] world units, ints, ≤ 16 points

interface ClimberLook { hairStyle; hairColor; skinTone; outfit; outfitColor; helmet; helmetColor;
                        backpack; backpackColor; gear: string[] }
interface BraveThing { id; createdAt; text; ideaId?; oops: boolean; forecast: number /*0-10*/; worry?
  finished?: number /*v5: 0-10 whole, "How finished does it feel?" (optional; read back on the stone only)*/
  status: 'planned' | 'done'; notTodayCount: number /*never displayed*/; smallerOf?: string
  afterNotToday?: true /*made smaller after a Not today on the original; badge only, never displayed*/
  doneAt?; really?: number; whatHappened?: string; outcome?: 'nailed'|'wobbly'|'flopped'; learned?
  noticed?: 'nobody'|'someone'|'none'|'unsure' /*v5: done only, "Did anyone notice a slip?" (optional)*/
  stoneDay: DayKey | null            // day its stone was placed; null = not done yet, or waiting (cap)
  projectId?: string }               // v7: showing a project (kept by a smaller plan made from it)
interface ProjectGo { id; at; happened: string /*≤ 140*/; next?: string }
interface Project { id; createdAt; text /*≤ 60*/; goes: ProjectGo[] /*oldest first*/
  restingSince?: string }            // v7: put away; ≤ 3 not put away at once; there is no "finished"
interface Letter { id; createdAt; from: string; text; openedAt?; stoneDay: DayKey | null }
interface GrownupFlop { id; createdAt; who; what; learned }
interface CustomIdea { id; createdAt; text; oops: boolean }
interface PitchRun { startedAt; lastCampId; lastCampRouteIndex /*index of lastCampId in level.route*/
  whippers; failedArcs: Arc[] /*≤ 200*/
  routeArcs: Arc[] /*truncated back to the last camp on every rope catch*/
  routePath: string[] /*element ids: [start, landing of routeArcs[0], …] — always routeArcs.length + 1*/
  fallsBySpot: Record<elementId, number>; highestRouteIndex: number; night: boolean }
interface SendRecord { at; attempts; failedArcs: Arc[]; routeArcs: Arc[]; night: boolean }
interface PitchProgress { sends; nightSends; totalAttempts; firstSentAt?
  run: PitchRun | null; nightRun: PitchRun | null; lastSend: SendRecord | null
  revealedHolds: string[]            // persists per pitch (a found shortcut stays found)
  foundCrumbles: string[] }          // crumbly ledges she has landed on: drawn cracked from then on
interface SaveData { schemaVersion; createdAt
  setup: { parentDone; lookDone /*she saved a look in the designer*/; complete }
  parent: { pinHash; pinSalt
            recoveryHash; recoverySalt   // v3: the recovery code's salted SHA-256 ('' = none) — never the code
            names: string[]; dailyClimbMinutes /*default 20; 0 = no limit*/ }
  settings: { muted: boolean /*master: kid toggle + parent*/; music: boolean /*ambient, parent*/ }
  profile: { look; goatName; mountainName }; lessonDone
  pitches: Partial<Record<LevelId, PitchProgress>>
  stats: { whippers; sends; bigLeapsTried; betaAsked }
  poses: Record<poseId, { firstAt; count }>
  brave; letters; grownupFlops; customIdeas; projects: Project[] /*v7*/
  hiddenIdeas: string[]              // v2: built-in idea/Oops ids a grown-up hid from her ideas screen
  badges: Record<badgeId, earnedAtIso>
  glossarySeen: string[]; looksScary: Partial<Record<ZoneId, { forecast; really; at }>>
  climbTime: { day: DayKey; seconds }; summit: { reached; at?; finaleSeen }
  flags: { ropeExplained; firstCampVisit; braveVsDangerousSeen; persistGranted: boolean | null }
  testMode: boolean }
```
- Attempts = `stats.whippers + stats.sends`. Per-pitch send attempts = `run.whippers + 1`.
- **Stones** = brave things with `stoneDay` + letters with `stoneDay`. A brave thing is eligible when
  `status = 'done'`; ≤ 3 brave-thing stones placed per local day; ≤ 1 letter stone per day (eligible when
  the letter is opened). Over-cap stones wait (`stoneDay = null`) and are placed, oldest first, on the
  first Camp/Cairn visit of a later day with room — with the stacking animation then. Stone look (size,
  colour, sound, animation) is seeded from the id only — never from forecast, really or outcome.
- **Unlockables** are derived, never stored: stones whose `stoneDay` ≥ the summit day (in placement order,
  letters included) map onto `content/unlockables.ts` (≥ 40 items, half camp decorations, half gear);
  past the end of the list a deterministic colour-variant generator keeps giving one item per stone.
- Storage keys only from `storage/keys.ts`: `upanyway:save`, `upanyway:save:backup`. Caches
  `upanyway:precache:<hash>`. A unit test scans `src/` for string literals passed to
  `localStorage`/`caches` and fails on any unprefixed key, any `localStorage.clear(`/`sessionStorage.clear(`,
  and any `caches.delete(` not guarded by the prefix.
- **Load** (`migrations.ts: loadSave(storage)`): missing save → fresh (never the backup). Corrupt JSON →
  backup → else fresh (info `recovered`). No `schemaVersion` → v0. Run `MIGRATIONS[v]` up to current (0 → 1: the
  prototype's field names; 1 → 2: adds an empty `hiddenIdeas`; 2 → 3: adds an empty recovery code), then
  `normalize()` fills missing fields from `defaultSave()`. Newer-than-current → best-effort normalize,
  raw copy kept in the backup key, notice in parent mode. Import uses the same path but refuses newer files.
- **Hidden idea cards** (`hiddenIdeas`, v2): ids of built-in cards only (`content/ideas.ts`), in the order hidden;
  `normalize()` keeps only ids that are still built-in cards, each once (a grown-up's own cards are removed,
  never hidden). Rules in `model/ideas.ts` (Decision 85). Export/import carry it like any other field.
- **Recovery code** (`parent.recoveryHash` + `parent.recoverySalt`, v3): `sha256(upanyway:recovery:<salt>:<code>)`
  of the 12-character code (capitals, dashes and spaces removed), salt from `newId()`; both '' when there is no
  code. `normalize()` keeps them only whole (a 64-hex hash with a salt), else both ''. Rules in `model/recovery.ts`
  (Decision 87). Export/import carry them like the PIN.
- **Reset** (parent, confirm + "Export first?"): copy current save to backup, write a fresh `defaultSave()`
  (never just delete), route to `#/setup`. Never `localStorage.clear()`, never touches caches.
- **Export**: file `upanyway-backup-YYYY-MM-DD.json`. Buttons: "Share / Save to Files"
  (`navigator.share({files})` when `navigator.canShare({files})`), "Download file" (`<a download>` Blob —
  the path e2e drives), "Copy as text". **Import**: `<input type=file accept=".json,application/json,
  text/plain">` + "Paste backup text" textarea; preview of what will be restored, then confirm.

---

## Level format (`src/game/types.ts` — written)

`Ledge {id, kind:'ledge', x, y(top), w, h?, camp?, crumble?, bridge?, standX?}` ·
`Hold {id, kind:'hold', x, y, hidden?, style?}` · `WindZone {id, x, y, w, h, dir, accel, period, gust,
offset}` · `Level {id, index, zone, title, height, elements, route, bigLeaps?, wind?, looksScary?,
decor?, finale?}` · `LooksScary {kind, forecastAt, revealAt, x, y}`.

Rules (all validator-enforced):
- `route[0]` is a camp with `y ≤ 100`; the last route element is the pitch top (it counts as a camp: rope
  anchor + beta map) with `y ≥ height − 150`; consecutive camps along the route (including last camp → top)
  ≤ 600 apart; every id exists; ids unique; pitch height 1800–2400.
- Camps are never crumble, hidden, or inside a wind zone. No hidden hold on the route.
- All wind zones of a level share one `period`. A step launching from a crumble ledge never needs wind.
- `looksScary`: exactly one in each zone 1–5, on the middle pitch (p02, p05, p08, p11, p14);
  `forecastAt` is a camp before `revealAt` in the route. No `bigLeaps` in the lesson or p01 (p02's Big Leap
  is "the first Big Leap").
- Hidden holds: (a) some failing leap from a route element passes within `hiddenRevealRadius` of it before
  the rope line; (b) some route element `i` reaches it with a forgiving solution; (c) from it a forgiving
  leap lands on route element `j > i + 1` (a real shortcut).

## Physics (`physics.ts`, `tuning.ts` — written; tune values in Stage 3)

- Fixed step `dt = 1/120 s`, semi-implicit Euler, pure functions, no randomness.
- Body: feet point `(x, y)`; box half-width 11, height 40; hand point `(x, y + 44)`.
- After landing she settles (`settleTime`) to the ledge's `standX`, so every attempt from a spot starts at
  the same place. Hanging: hand at the hold centre.
- **Input → launch**: drag can start anywhere on the canvas. `D = P − S` (CSS px). Direction `−D`,
  power `p = clamp(|D| / maxDragPx, 0, 1)`, `maxDragPx = clamp(0.28·min(vw, vh), 110, 190)`.
  **Cancel** when `|D| < cancelPx` OR the release point P is within the climber's on-screen hit radius
  (`clamp(halfHeightPx, 22, 44)`) — i.e. dragging back onto the climber. While a release would cancel,
  the band and preview are hidden. `pointercancel`/`lostpointercapture`/second finger during a real drag
  → cancel, never launch; a second finger while the tracked one only rests (< `cancelPx`) takes over
  (a thumb on the screen edge). Only one `pointerId` is tracked; `setPointerCapture` is try/caught.
  Aiming only in `ready`; a touch that starts while she is `settling`/`flopped` is held and aims once she
  is ready on that same landing. An aim the session cancels itself (crumble, freeze) ends the gesture —
  the finger must lift and touch again (Decision 38).
- Ledges are solid rectangles: feet crossing the top while descending within
  `[x − landTol − halfW, x + w + landTol + halfW]` → land; box overlap → side contact sets `vx = 0`;
  underside sets `vy ≤ 0`; pitch walls are side contact.
- Holds: caught when the hand point's swept segment passes within `holdReach` of the centre (launch
  element ignored; hidden holds only once revealed).
- **Wind** acts only in flight: inside a zone `ax = dir · accel · windScale` while
  `(t − offset) mod period < gust`. Pitch clock `t` advances in fixed steps; gusts are telegraphed
  `windTelegraph` s early (bending grass, streaks, flag). The preview simulates with wind at the live clock.
- **Crumble**: timer starts at landing; shake/cracks/dust only (no numeric or radial countdown); gives way at
  `crumbleDelay`. A crumbled ledge comes back when she lands/catches anywhere else or after a rope catch,
  never while she stands on it. Crumbly ledges draw exactly like solid ones until she has landed on them
  once (`foundCrumbles`), then show cracks.
- **Hidden holds**: revealed when the hand point passes within `hiddenRevealRadius` while descending on a
  leap that ends as a whipper; collidable only from the next launch; persisted in `revealedHolds`;
  "Spotted a hold on the way down!" (goat line).
- **Whipper** (a fall) = the rope catches her (below `lastCamp.y − ropeSlack`), OR the leap ends on an
  element more than `slipDrop` (40) units below the launch point that isn't the next route element, OR a
  crumble collapse. Every whipper: chalk arc (launch → rest), fall pose (rope catch: during the swing;
  slip: a flop-landing), `whippers++`, `fallsBySpot[launchId]++`. Landing back on the launch element is a
  neutral hop (no count) — so is a leap that leaves her pinned on the take-off ledge (straight down into
  it, or flat into a pitch wall: on its surface with `vy = 0` and `|vx| < 60`), ended at once by the
  engine instead of a 6 s freeze. Rope catch: swing (`ropeSwingTime`) + reel to camp (`ropeReelTime`), ready again
  < 0.9 s, routeArcs truncated back to that camp, crumbled ledges restored.
- **Preview**: dotted arc of the first `previewFraction` (0.40; Big Leap 0.18) of
  `T_ref = max(2·vy/g, previewMinTime)` — always before the apex for upward leaps; cut at first contact;
  no contact marker. Validator asserts each route solution lands after its preview ends, and Big Leap
  previews end ≥ 60 units short of the target.
- **Clock freeze**: pitch clock, crumble timers and wind freeze while a blocking prompt is open or
  `document.hidden`; frame delta clamped to 0.1 s. Blocking prompts never open while she stands on a
  crumbly ledge.

## Validator (`tests/levels/*.test.ts` + `src/game/solver.ts`)

Brief-mandated thresholds are **literal constants in the validator test file**, passed into the solver —
NOT imported from `tuning.ts`: `MAX_POWER = 0.85`, `ANGLE_TOL = 4`, `POWER_TOL = 0.06` (absolute),
`AIM_ALLOWANCE = 1.2 s`, `WIND_TIMING_TOL = 0.25 s`. Changing them is a reject. Grid resolution (1°, 0.01)
lives in the solver.

For each level (lesson + p01–p16) and each route step `route[i] → route[i+1]`:
1. Start state = standing at `standX`, or hanging; candidate launch time = the pitch clock.
2. Grid: angle −20°…200° × power `minPower`…0.91, `minPower = ceil100(cancelPx / maxDragPxMin)` (the
   smallest leap a phone can release). Success = first contact lands/catches `route[i+1]`, in every world
   variant (hidden holds hidden AND revealed).
3. Forgiving cell: every cell within ±4° and ±0.06 succeeds (whole box ≥ `minPower`). Best = forgiving
   cell at ≤ 0.85 maximising the scaled box, tie → lower power.
4. Wind levels: search launch times (calm first, 0.05 s steps) and require the forgiving box to also land
   at ±0.25 s. Crumble launch steps: `settleTime + AIM_ALLOWANCE < crumbleDelay`.
5. Structural rules above (route, camps, Looks Scary placement, hidden-hold checks, preview checks).
6. Writes `src/game/levels/solutions.json`: per level `{ levelHash, steps: StepSolution[], ghosts:
   Record<elementId, StepSolution> (every non-route element → nearest route element above),
   difficulty: { minSuccessFraction, meanSuccessFraction } }`. Rewritten only when changed.
   `scripts/check-solutions.mjs` (prebuild) fails the build if a level hash is stale.
7. Ramp (reported, checked by eye in the Stage 4/7 reports — not hard-asserted, so levels aren't bent to a
   metric): per-pitch smallest forgiving margin + success fraction; p01 should be the most forgiving and
   later zones should not be more forgiving than earlier ones.
8. Also asserted: level ids are exactly lesson + p01–p16; zones p01–03 meadow, p04–06 hollow, p07–09
   crumble, p10–12 ridge, p13–15 cloud, p16 summit; every route has ≥ 2 steps; each step's rope line is the
   last route camp at or before `route[i]`; the lesson's fall spot reaches nothing (every non-cancelled
   release from it ends in a rope catch); `looksScary.kind` matches its zone.
Failing pitch → edit the LEVEL. Never the validator, thresholds or tolerances.

---

## Screens and flows

- **Shell**: persistent mute toggle (top-right, safe-area aware, 56 px, every screen incl. setup + climb).
  "Test mode" pill on camp + climb HUD while test mode is on.
- **Words** (`ui/term.ts` + `content/glossary.ts`): pitch, whipper, beta, send, cairn, chalk, hold. The
  first time a word renders anywhere (DOM or climb toast) its ≤ 12-word definition shows inline once and
  the word joins `glossarySeen`.
- **First run** `#/setup/*` (target ≈ 150 s, every kid screen pre-filled with one big Next):
  - parent `hello` (what this is in 2 lines; tip to set up from the Home Screen icon when not standalone;
    PIN pad, enter + confirm) ≈ 25 s → `recovery` (the recovery code, shown once: what it's for, the code in big
    monospaced groups, "Write it down and keep it somewhere your climber won't find it.", "It won't be shown
    again.", one big "I've written it down" that saves its hash; a reload before the tap shows a NEW code; the
    guard keeps `names` closed until it's saved) ≈ 10 s → `names` (what she calls each parent, 1–4 fields; daily
    minutes stepper, default 20; Back goes to `hello`) ≈ 20 s → `handover` ("Hand it to your climber") ≈ 5 s.
  - kid `climber` (designer, random starting look) ≈ 35 s → `goat` (the goat peeks out of the backpack,
    says it's scared of heights; name it, suggestions from `names.ts`) ≈ 20 s → `mountain` (name it,
    suggestions) ≈ 10 s → `lesson` (~20 s: goat prompts a leap to a ledge; then fall practice from a spot
    where nothing is reachable — every release falls; a miss on step 1 counts as the fall; idle 6 s → goat
    repeats the aiming hint; the rope catches her: goat's rope line, then "New flop unlocked!" card with
    the whipper definition) → `brave` (brave = safe but scary; if it could really hurt you or someone
    else, stop and tell a grown-up) ≈ 10 s → `cheer` ("{names} can read your cairn to cheer you on.") →
    `#/climb/p01`. The lesson whipper counts (stats, first-whipper badge, its pose).
- **Camp** `#/camp`: cozy scene (tent, fire, cairn, the goat peeking from the backpack, idle line; first
  visit: goat names Sky Lake as where they're going) + four choices (Decision 105): **Something real** (→
  `#/plans`, always: Decision 106), the goat's story, Climb (Trail Map), **Looking back** (its note
  says when a letter waits). Three small links under them: Your things, Something hard, Grown-ups (PIN). Waiting stones are placed here on a new day (their hop plays at the next cairn
  visit). Only inside the Family Hub village (Decision 99): "Back to the village" under the mountain's name.
- **Looking back** `#/looking-back`: her last three real things (a tap opens the stone's story), then Cairn
  (n stones), Weather Station, Hall of Flops, Letters (unread count), and a quiet link to Projects you put away once there is one.
- **Something hard** `#/hard` (Decision 107): write something, "Kept" (rows that say only when), who can see it.
  `#/hard/write` → keep it / show a grown-up / let it go. `#/hard/:id` one she kept. Showing: pick how to start →
  a card with her words (or not) and a few lines for the grown-up. The line about telling a trusted grown-up is on
  every step up to the card she hands over.
- **Your things** `#/things`: Wardrobe, Badges, Scrappy sign, and the trail call when it is offered.
- **Climb** `#/climb/:id[?night=1]`: full-bleed canvas + DOM HUD (camp button, sinking sun — no numbers,
  goat bubble, beta button when offered). A hidden pitch (typed URL) shows "The trail ahead is hidden." with the
  map's sentence for what's missing, and Back to camp. Non-blocking toasts: "New flop unlocked!", word cards,
  "Spotted a hold on the way down!". Blocking (clock frozen): Fear Forecast, How-scary-really, Beta Map,
  Sunset.
- **Log** `#/log` (one question per screen, big buttons): 1 `what` (text field + "Pick an idea" →
  1b `ideas` screen: idea + Oops cards, ALWAYS shows the brave-vs-dangerous line at the top; cards a grown-up
  hid are left out, a group with none left has no heading or jump chip, and with no cards at all it says "No
  idea cards right now. Go back and type your brave thing in your own words.") → 2
  `forecast` (fear scale, tap = next) → 3 `when`. "I'll do it later" → one optional question looking ahead
  (`worry`, `howFinished` or `willNotice`) → `#/plans` with a goat line. "I already did it!" → 4 `really` (fear
  scale) → 5 `happened` (one line, quick chips, required) → 6 `outcome` (Nailed it / Wobbly, but I did it /
  Flopped — and I'm still here) → 7 one optional question looking back (`learned`, `noticed`, `friend` or
  `howFinished`), with "Add my stone" → `#/cairn?new=<id>` stacking animation + goat stone line. Which optional
  question comes is `model/reflect.ts` (Decision 105); empty answers are left out.
  (over-cap: "The cairn's full for today — this stone goes on tomorrow." and a waiting stone beside the
  pile, tappable).
- **Something real** `#/plans` (Decision 106): "Working on" (her projects, Start a project), then "Plans", with
  Log a brave thing at the foot. **Project** `#/project/new`, `#/project/:id` (next go, Write down a go, Show it to
  someone → `#/log?project=:id`, her goes on a rope, Put it away), `#/project/:id/go`, `#/projects` (put away).
  Nothing there is counted, dated as late, or rewarded.
- **Plans** (on `#/plans`): each plan: "I did it!" (→ 4–7), "Not today" (goat: "Fear won this round. That's
  allowed." + offer "Make it smaller?"; nothing else changes), "Make it smaller" (half of it / with someone
  first / practise at home first / write my own → a NEW plan, `smallerOf` = original, asks its own
  forecast; the original stays unchanged). No dates, counters, streaks or expiry shown.
- **Cairn** `#/cairn[?new=id]`: stacked stones (seeded shapes), stacking animation + clack, tap → read
  back (brave thing story or letter), waiting stones beside the pile, total + what it opened: "The trail is
  open to Pitch 5." when the stones are the limit, "Your stones have found the way to Pitch 5. Climb on to get
  there." while a pitch below still needs climbing, "The whole trail is open, all the way to Sky Lake." (The
  line lights up when a landing stone changes it.)
- **Weather** `#/weather`: forecast vs really per done brave thing (weather icons), caption "Fear
  forecasts usually come in stormier than the real weather."; friendly empty state until 3.
- **Flops** `#/flops` (museum): tabs Fall poses (16 cards; collected = animated mini rig + name; others
  silhouettes) · My flops (her `flopped` brave things, framed with respect: the brave thing, then
  "What I learned: …"; fallback "What happened: …"; never a joke) · Grown-ups' Wing.
- **Letters** `#/letters`: envelopes; opening one reads the Spotted! note and places a bonus stone (1/day,
  else waits).
- **Wardrobe** `#/wardrobe`: the designer + unlocked gear. **Badges** `#/badges`. **Finale** `#/finale`.
- **Map** `#/map` (Ranger station and Camp desk links under the big button): the mountain with Sky Lake at the top; 16 pitch markers by zone; a hidden pitch opens the
  trailhead card (`map/trailhead.ts`, Decision 89): "Pitch 4", the headline (`MAP_COPY.locked.headline`: "1
  more stone opens this trail." / "Climb Pitch 4 to open this trail." / "Climb Pitch 4 and add 2 more stones to
  open this trail."), when stones are missing a row of stones (have filled, needed dashed) with "This trail
  needs 2 stones. Your cairn has 1.", "Every real brave thing you do adds a stone.", a big Go to my cairn, two
  brave ideas (`suggestedIdeas`: visible brave cards, unused ones first, fixed for the day; a tap →
  `#/log?idea=<id>`, the log starting at the forecast) and Climb Pitch N when that is missing too; when only the
  pitch below is missing, a big Climb Pitch N; then Not now. The big footer button climbs her pitch, but once
  every open pitch is sent and the next is hidden it reads "What opens Pitch N?" and opens that card. After
  the summit a Day/Night toggle (all pitches open at night).
- **Sunset**: when the day's minutes run out she keeps climbing until the current attempt ends (a whipper,
  the send, or reaching a camp — run saved), then "The sun's going down. The mountain will be here
  tomorrow." → camp. Climb/Map taps afterwards show the same card. No lock icons, no sad state. The finale
  always plays even if time ran out on that send. `dailyClimbMinutes = 0` means no limit.
- **Finale** (first send of p16): Beta Map → camera pulls out over all zones ("see everything from the
  top") → the goat climbs out of the backpack for the first time → wobbly leap → splash into Sky Lake →
  both laughing → `summit.reached` (unlocks night + gear). Until `summit.finaleSeen`, every drawing of the
  goat (camp, wardrobe, cards) shows it in/peeking from the backpack. Night summit send: short ending (both
  splash in).
- **Parent** `#/parent` (PIN pad; "Forgot PIN?" → "Type your recovery code" (one text field, any case, spaces
  and dashes ignored; a non-code says what's off — "never 0, O, 1, I or L" or how many characters — without
  counting; a code that doesn't match: "That code doesn't match…"; after five, each try waits 30 s with the
  button off) → the right code → choose a new PIN + confirm (saving it uses the old code up) → the new code shown
  once → "I've written it down" → grown-ups' home. No code on the save → "This game has no recovery code yet":
  why, how to set it up again on the device, and how to restore a backup and then make a code; no way round the
  PIN. Grown-ups' home: a "No recovery code yet" note with "Make one now" while there is none. Change PIN: the PIN
  pad, then a Recovery code panel (has one / none) with "Make a new recovery code" (shown once; replaces the old
  one only on "I've written it down"; "Not now" changes nothing)): settings (daily minutes,
  sound master + music), Spotted! letter, Grown-ups' Wing flop, idea cards (add/remove her custom ones;
  never assign; "Built-in idea cards": every built-in card in her screen's groups and order, Oops Missions in
  their own section, each with a Shown/Hidden switch, hidden counts per group and in total, "Show all again"
  with an in-page confirm — hidden, not deleted, and test mode leaves it alone), read cairn + plans (read-only; no counts like "Not today ×4"), How to cheer, data
  (export/import/reset, storage-persist status, update-ready button; at the old address only, "Moving to the
  village" with Pack for the village, Decision 99), test mode toggle.

## Story/voice rules (enforced in content + tests)
- Goat lines: `Record<GoatMoment, GoatLine[]>`, `GoatLine = { text; moral?: true }`, moments: aim,
  aimBigLeap, land, bigLeapLanded, bigLeapMissed, fall, repeatFall, hint (per class: short, long, steep,
  flat, bumped, gust, crumbled), ghost, looksScaryBefore, looksScaryAfter, campIdle, stoneAdded,
  stoneWaiting, flopLogged, notToday, summit, rope (first whipper), lesson, meet, hiddenHold, sunset, send,
  firstCamp. ≥ 80 lines total, each group ≥ 4 (single-purpose groups ≥ 1), each ≤ 12 words. Templates
  (`{goat}`, `{pose}`, `{n}`) are filled from the event (attempt count, pose name, "longer than last
  time") so praise names the specific try. Every goat-spoken string lives in this file. Each group and story
  beat is also placed under the moment it's said in REVIEW.md (`tests/unit/review.test.ts` `layoutGoat`): a new
  group or beat fails that test until it is placed, then `npm run review` (Decision 86).
- Banned (case-insensitive, straight + curly apostrophes, in goat lines AND copy): "don't be scared",
  "do not be scared", "nothing to be scared of", "be brave", "good job", "great job", "well done",
  "nice job", "oh no", "you failed", "try harder", "the lesson", "the moral", "you should", "remember to".
- Line picker (`model/goatVoice.ts`): shuffle-bag per group, never reads forecast/really; at most ONE
  `moral` line per camp arrival (in-pitch camp or hub visit). Narrator copy (`copy.ts`) states no morals.
- Beta hint (`game/beta.ts`): target = next route element after the highest route element reached this
  run. Classify her last failed arc against the saved solution / target: short, long, steep, flat,
  bumped (side contact), gust, crumbled → that hint group. Unit-tested per class. Hints are free; accepting
  one or tapping the ghost counts as "asked for beta". On wind steps the ghost pulses in time with the
  calm launch window.

## Badges (`content/badges.ts` + `model/badges.ts`) — exactly these, attempts + courage only
| id | name | trigger |
|---|---|---|
| first-whipper | First Whipper | `stats.whippers ≥ 1` (lesson included) |
| attempts-10 / -50 / -100 | 10 / 50 / 100 Attempts | `whippers + sends ≥ n` |
| big-leap | First Big Leap Tried | a non-cancelled launch from a `bigLeaps.from` toward its `to` |
| oops | First Oops Mission | an Oops brave thing reaches `done` |
| still-here | Flopped — and Still Here | a brave thing with outcome `flopped` |
| smaller-step | A Smaller Step | "Make it smaller" used on a plan with `notTodayCount > 0` (marked `afterNotToday` on the new plan at that moment) |
| beta | Asked for Beta | accepted a hint or tapped the ghost |
| stormy-5 | Stormy Forecasts ×5 | 5 done brave things with `forecast > really` |
Test mode never writes stats, poses, badges, stones or attempts.

## Testing

- **Vitest** (node): migrations (v0 + v1 + v2 fixtures, v1 → v2 adds an empty `hiddenIdeas`, v2 → v3 adds an empty
  recovery code, newer-version, corrupt → backup, missing → fresh; normalize keeps only real built-in hidden ids, once
  each, and a recovery code only whole), export/import round-trip (hidden idea cards and the recovery hash
  included; a v1 backup restores with every card showing, a v2 one with no code), recovery codes
  (`recovery.test.ts`: format + alphabet, every character equally likely, rejection sampling, forgiving input, a
  salted hash never holding the code, verify, the wait after five, the grown-up words), first-run order (the code
  step after the PIN, names closed until it's saved, an older save past the grown-ups' part not sent back), reset
  keeps backup, hidden idea
  cards (`hiddenIdeas.test.ts`: hide/show/show all, only built-in ids, fully reversible, her brave things and
  plans untouched, `visibleIdeas` order, a whole group, test mode leaves it alone), stone limits (3/day + queue, letters 1/day, day change),
  climb-time daily cap, attempt counting (whippers/sends/slips/neutral hops), unlock rule (stones AND the
  pitch below sent: 0 stones → p01 only, p02 once p01 is sent; stones but no send; a send but no stones;
  both; night sends don't count; waiting stones don't; test mode; `lockReason` agrees with every helper),
  unlockables derivation, badge triggers, storage-key prefix scan, two tabs on one storage, another app's
  `clear()` / `removeItem` written back (unsaved changes and a failed earlier write included; a key another tab
  already restored left alone unless it is a plain write-back of the save this tab's unsaved changes build on;
  a save event handled after the clear takes the event's copy, in either tab order; the backup a newer version's
  save made; never over storage it can't read, never after the browser itself cleared the site's data) while a
  reset or restore in another tab — even one made between the clear and this tab's turn — is taken, never undone,
  content rules (goat lines, banned phrases, ≥ 30 ideas, ≥ 16 oops, 16 poses, ≥ 40 unlockables, glossary
  definitions ≤ 12 words, no empty arrays), beta classification, goat picker (moral cap, no fear input),
  and the level validator. `review.test.ts` builds REVIEW.md from the content (every goat line and story
  beat placed exactly once, every slot explained in its group, every Looks Scary moment and idea card listed)
  and fails while the committed file differs (`npm run review` rewrites it).
- **`npm run check:stubs`** (Stage 7): scans src/, index.html, public/, tests/, e2e/, scripts/, README.md,
  DEPLOY.md and REVIEW.md case-insensitively for
  TODO|FIXME|lorem|coming soon|TBD|`.skip(`|`.only(`|`.todo(` and empty content arrays; "placeholder" hits are
  reviewed by hand (HTML input `placeholder=` attributes are legitimate).
- **Playwright** (webkit, `hasTouch`) against `vite preview` of the production build at `/upanyway/`,
  projects 820×1180, 1180×820, 390×844. Drags = dispatched `PointerEvent`s (`pointerType: 'touch'`) that
  start just outside the climber's hit radius; taps via `locator.tap()`. Every test fails on any
  `console.error` / `pageerror`. Specs: `first-run` (incl. lesson; asserts tap count ≤ 25, now 25 with the code's tap; the recovery code read
  off its screen is the one saved, as a hash; a reload on it shows a new code and saves nothing); `recovery`
  (Forgot PIN with the right code typed loosely → a new PIN → the new code shown once → old PIN and old code
  refused, new ones work; codes that don't match → the gentle line, non-codes explained, five → the wait; a save
  with no code → the plain explanation and the home's note; Change PIN → make a new code, "Not now", replace);
  `send-pitch1` (replays
  `solutions.json`); `looks-scary`; `finale`; `brave` (every log step, "I already did it!" → Flopped → cairn
  → Hall of Flops → Weather Station empty state; "I'll do it later" → Plans → Not today → Make it smaller →
  I did it!); `unlock` (after the first run: p02's card names Pitch 1, p03's names Pitch 2 and a stone; one
  brave thing → the cairn says the stones found the way to Pitch 3 → p03's card names only Pitch 2. Seeded
  with Pitches 1–2 sent: p03's card is the brief's line + one stone → one brave thing → the cairn says open to
  Pitch 3 → climb p03. Sending p02 with p01 sent and no stones → the Beta Map's hidden-trail note);
  `camp-screens` (every
  camp screen, Hall room, Wardrobe tab and grown-ups' page for a new climber, a mid-game one and one after
  Sky Lake: heading, 48 px targets, no sideways scroll, 16 px fields); `backup` (download → start over →
  first run again → restore the file, and paste the text on a second device: deep-equal saves, hidden idea
  cards included); `ideas` (a grown-up hides a brave idea and an Oops Mission with their switches → her "Pick
  an idea" screen leaves exactly those out, the brave-vs-dangerous line first → "Show all again" → both back;
  her plan from the card untouched. Seeded with a whole group hidden: no heading or jump chip for it → the
  downloaded backup holds the hidden ids → Show all again → restoring the file hides them again); `testmode`
  (everything open + night, a test-mode climb records nothing, off → deep-equal save); `letters` (bonus
  stone today; a second letter's stone waits); `keyboard` (also the recovery code field behind "Forgot PIN?");
  `shared-origin` (a stand-in other app at `/otherapp/` on the same origin calls `localStorage.clear()` → the open
  app writes back its save, deep-equal with every stone and stat, and its backup, while the other app's keys stay
  cleared; then a changed save from elsewhere is taken and not written over);
  fear-scale targets ≥ 48 px on the phone (checkScreen on the
  log's weather steps). Stage 7: offline relaunch (SW controller → `setOffline` → reload → camp + climb;
  Chromium fallback if WebKit can't drive it, logged as a Known issue).

---

## Stages

- [x] **1. Plan** — this file (architecture, schema, level format, file layout), audited against the brief.
- [x] **2. Shell** — Vite/TS, PWA (SW, manifest, icons, deploy workflow), storage + migrations + backup +
      model rules + unit tests, router + guard, shell + mute + audio unlock, UI kit (components, fear scale,
      PIN pad, keyboard avoidance, term helper, goat bubble), climber + goat art (needed by first run),
      first run (lesson route wired; engine lands in Stage 3), parent PIN gate. Exit: first-run e2e passes
      up to the lesson on all three viewports.
- [x] **3. Climb engine** — physics tuning, input, camera, rope, chalk, Big Leaps, crumble, wind, hidden
      holds, fall-pose rig (16 poses), sfx basics, validator, lesson + pitches 1–2. Exit: validator green
      for lesson/p01/p02; first-run e2e incl. lesson; send-p01 replay e2e.
- [x] **4. Mountain** — p03–p16 validated, zone art/palettes/particles/fog, Looks Scary moments, 80+ goat
      lines + picker, beta hints + ghost, beta map, night mode, finale.
- [x] **5. Camp** — cairn + logging flow, plans, weather station, hall of flops, letters, wardrobe, trail
      map, badges, daily stone cap + climb-time sunset, ideas (≥ 30) + Oops (≥ 16) + chips + smaller
      content, post-summit unlockables (≥ 40) in camp + wardrobe.
- [x] **6. Parent + sound** — parent mode (all pages), How to cheer, export/import/reset, test mode, full
      sound pass (sfx + generative ambient + music toggle).
- [x] **7. Verify + ship** — full test pass (unit, validator, e2e ×3 + offline), stub search (TODO, FIXME,
      lorem, "coming soon", placeholder text, empty content arrays), personal-identifier grep (pattern kept
      outside the repo), every Oops card checked against schoolwork/safety/feelings (logged), fixes,
      README + DEPLOY.md, final report.

## Decisions

(What + why. Newest last.)

1. **World units, y-up, width 400, "screen" = 600.** Altitude-based authoring; camera fits ≥ 420×640.
2. **She settles to a fixed stand point after landing** so attempts from a spot are comparable (chalk shows
   "exactly how short or long"), solutions replay exactly, determinism is visible to her.
3. **Drag starts anywhere; cancel = tiny drag OR release on the climber.** The band is drawn from the
   climber; releasing on her cancels, matching "dragging back onto the climber cancels".
4. **"±6% power" = ±0.06 of max power (absolute)** — stricter than relative → more forgiving for her.
   Wind steps must also tolerate ±0.25 s launch timing. Validator thresholds are literals in the test.
5. **Unlock rule — the owner chose both gates (follow-up after Stage 7, superseding the brief's stones-only
   rule):** Pitch 1 is always open; pitch n (n ≥ 2) opens only when the cairn holds n−2 placed stones AND
   pitch n−1 has been sent by day (`PitchProgress.sends > 0`). Waiting stones don't count. A night send
   doesn't count either: night climbs only exist after the summit, when every pitch has been sent by day, so
   it never matters in play and keeps the rule about the day trail. Test mode opens everything; after the
   summit every pitch is open at night. One source of truth: `model/unlocks.ts` `lockReason(d, id)` →
   `null | { needStones, needPitch }`; `isPitchOpen`, `stonesToOpen`, `openPitches`, `nextLockedPitch` and
   `trailReach` (how far the trail is open in a row vs. how far the stones alone reach — the cairn's line)
   all read it. The rule is literal, not recursive (pitch n checks only pitch n−1), and there is no
   migration: nothing has shipped; a save from before could find a pitch it skipped to in the fog until the
   pitch below it is sent. (Decision 89 replaced the words below with exact counts.) Words (map card, climb card, Beta Map — one function, `MAP_COPY.locked.way`): a
   stone → the brief's line; the pitch below → "Climb Pitch 4 first to find the way."; both → "Climb Pitch 4
   and add a stone (three more stones) to your cairn to find the way." Log a brave thing is offered only when
   a stone is needed. After a day send the Beta Map's note is always the stone line (the pitch below is the
   one just sent).
6. **Daily cap overflow waits, never discards.** A 4th brave thing (or 2nd letter) is fully recorded; its
   stone waits beside the cairn and is placed on a later day with room (goat: the cairn's full for today).
7. **Sunset ends at the end of the current attempt** (whipper, send, or reaching a camp). Climb time counts
   only while the climb screen is visible and not frozen.
8. **The lesson's fall is "fall practice"** from a spot where nothing is reachable — leaping knowing you'll
   fall is normal and safe. It counts as her first whipper.
9. **Fall pose choice: seeded RNG biased to unseen poses** (physics never uses randomness).
10. **Climber + goat art are built in Stage 2** (first run needs them); the lesson engine lands in Stage 3.
11. **Service worker without automatic skipWaiting.** An update installs in the background; a waiting
    worker is activated (skip-waiting + one reload) only at boot or while at camp, never mid-climb. Only
    `upanyway:` caches are ever deleted. DEPLOY.md explains how to force an update on the iPad.
    (Decision 90: updates are also looked for on launch and back in the foreground, and camp switches over
    only when she taps "New climbs have arrived!".)
12. **The brief stays in `.brief/` (gitignored)**; this file carries the de-personalised checklist. No
    `author` in package.json; LICENSE holder "Up Anyway contributors"; fixtures use generic names.
13. ~~**Forgot PIN = 3 s press-and-hold + a 2-digit × 2-digit product written in words.** A deterrent beyond
    her school maths, not security.~~ **Superseded by Decision 87** (owner follow-up): a one-time recovery code.
14. **Looks Scary prompts are asked the first time each zone's moment is met**; replays show the reveal
    only. Weather Station + the stormy-5 badge use real brave things only.
15. **Whipper definition** covers rope catches, slips onto a lower non-route ledge (> 40 units down), and
    crumble collapses, so every failed leap gets chalk, a pose and counts as an attempt.
16. **Crumbly ledges look solid until she's landed on them once**, then show cracks forever (her learning
    made visible, like chalk). They regrow after any other landing or a rope catch → no soft-locks.
17. **Hidden holds** reveal on a falling pass, catchable from the next launch, persist per pitch.
18. **Night climbs** use a separate `nightRun`; Trail Map Day/Night toggle after the summit; all pitches
    open at night; the night goat is render-only (never physics/validator).
19. **Sound settings:** `settings.muted` is the one master (her toggle and the parent page change the same
    flag); `settings.music` toggles only the ambient (parent page). `parent.soundOn` removed.
20. **No WebCrypto.** PIN hash = pure-TS SHA-256 with a salt; ids from `crypto.getRandomValues` (works in
    insecure contexts) with a `Math.random` fallback. Lets her play over LAN-http during testing too.
21. **Test mode is a read-time override** (all pitches, night, unlockables, finale replay, no climb cap)
    and climbs in test mode write nothing to her record.
22. **Make it smaller creates a new plan** with its own forecast; the original plan stays, unchanged.
23. **Stone visuals never depend on forecast, really or outcome** (seeded from id only).
24. **Ideas may use everyday, non-identifying school-life details** (canteen, swimming lessons,
    assembly, playtime) but never names of schools, places or people.
25. **Unlockables are derived from stones placed on/after the summit day** (letters included); ≥ 40 items,
    then generated colour variants, so every post-summit stone unlocks something.
26. **Preview includes live wind** (bends during telegraphed gusts — the rhythm is readable) and never
    passes the apex on upward leaps; the ghost on wind steps pulses with the calm window.
27. **"What actually happened?" is required but quick** (chips + free text); worry and learned are
    optional as the brief marks them.
28. **Single JS bundle, `build.target: 'safari15'`, iPadOS 15+ floor.**
29. **Ledges are solid from the top and sides, soft from below** (she can leap up through a ledge and
    land on it on the way down). Head-bonks under unseen ledges were the most frustrating thing in the
    solver data; side contact still stops horizontal motion ("no pinball").
30. **Validator solutions must be clean leaps**: no touching the side of a ledge other than the target.
    Scraping up the target's own side and mantling on, or sliding down a pitch wall, is fine (that is the
    forgiving "side contact stops horizontal motion" rule doing its job).
31. **The take-off ledge holds her until she leaves it**, so a flat or downward leap slides her off the
    edge instead of instantly re-landing. `PHYSICS_VERSION` is part of each level's hash.
32. **Tuning: gravity 980, maxPower 885** (range at full power ≈ 800 units). The ratio maxPower²/gravity
    sets the geometry; raising power made ±6% windows *less* forgiving, so typical steps use 60–80%
    power. Design bands (from solver sweeps): rises 80–120 with dx 100–120 on 110–130 ledges ≈ ×1.25–2.5
    forgiving; rises > 170 are only possible with holds; long traverses (dx > 200) are hard.
33. **Level layout rule** (for every pitch): the next-next element must not sit low above a take-off
    point unless it is ≥ 250 higher; "swing" patterns (3 steps one way, then back) work well.
34. **First-run progress uses explicit flags, never "is the value still the default?"** —
    `setup.lookDone` is set by "Looks like me!" (the default look is a look she can pick). Saves without
    the flag count as past the designer once the goat has a name.
35. **Router: pushState + synchronous render + `ROUTE_CHANGE_EVENT`.** Replace navigations fire no
    'hashchange', so overlays/glossary listen to the router's own event; back-depth lives in
    `history.state` so OS back gestures can't desync it; a screen that navigates while mounting is
    unmounted at once (render token); a malformed `%` escape in a route param is "not found", not a crash.
36. **Interim lesson sets `flags.ropeExplained`** (its fall step is the goat's rope line, which says WHY:
    the rope is why climbers can try hard moves). Stage 3's real lesson must play the rope line on its first
    rope catch and set the flag there.
37. **Stored `unlocked` list removed** from SaveData (unlockables are derived — Decision 25). Schema v1 has
    not shipped, so no migration; normalize drops the old field.

38. **Stage 3 review fixes (feel + flow).** A pinned take-off is a neutral hop (engine-only check, never
    a validator solution). The render loop snaps each frame's delta to whole 1/120 s steps when within
    2 ms (`game/clock.ts`), because Safari's whole-ms rAF times otherwise give 1/2/3 steps a frame and
    visible judder (no render interpolation). `nextTargetId()` is the route element after the one she
    stands on (after a rope catch the camera, hint and "bumped" flag aim at the real next step). A Looks
    Scary reveal also plays on the first route spot past `revealAt` while a "really" is still owed.
    Landscape phones (height < 500): the climb HUD and cards sit in the gutters beside the rock
    (`--climb-gutter`, `html.is-climbing`) and the Beta Map uses its side card from 640 px wide. Words
    the goat says first ("beta" at the first offer, "send" at the send) get their card at once.
39. **Sliding off the take-off ledge never re-lands on its edge** (`slidOffId`, PHYSICS_VERSION 5): the
    slide-off point and the landing tolerance coincided, so flat leaps used to "hop" back. If the gap
    between a ledge and the wall is wider than she is, a flat leap toward the wall slides off and falls
    (an honest whipper); if the wall pins her on the ledge it's a neutral hop. Nothing ever freezes.
40. **A Big Leap is the only forgiving way on from its take-off** (validator `bigLeapBypass`): no forgiving
    leap from a Big Leap's camp may reach any other element at or above it. Lucky pinpoint shots are
    allowed; easy detours are not. p02, p03, p13, p14, p15 were re-laid-out (tall wall steps after each
    landing) to satisfy it.

42. **A Looks Scary moment is never used up silently.** Meeting the reveal spot with no forecast given or on
    record (she leapt past the forecast camp, or left before its card) asks the Fear Forecast right there
    while the thing still looms, then plays the reveal and "How scary was it really?" as usual. And the
    climb holds input (`'arrive'` freeze) until the arrival check for the spot she starts on has run
    (≈ 1.1 s; released by onReady and by the sunset card), so a quick first leap can't skip the forecast.
43. **The first Sky Lake finale can't be tapped past the goat's first time out.** On the day finale that
    records the summit, taps do nothing during `out`, `edge`, `leap`, `splash` (timeline
    `UNSKIPPABLE_BEATS`) and Skip shows only from `laugh` (`skipAllFrom()`). Replays and the night ending
    skip freely (a tap = one beat, Skip after 3 s).
44. **The goat names the scary thing.** The first meeting (the forecast card, the reveal, the "really" card)
    uses only that moment's own lines (`GoatContext.scaryOnly`); each kind has ≥ 2 tagged
    looksScaryBefore/After lines so the bag still varies. Replays use the generic lines too.
45. **Night goat consistency.** Rope/fall lines that put the goat on the rope are `pack`; `out` lines cheer
    from the ledge; a rope catch bleats 'happy' (not 'wheee') when the goat is outside; the bubble and the
    climb cards draw its head without the backpack (`goatAvatar(look, { out })`, `GoatInfo.out`).
46. **The rumbling cliff sounds like the bear it is:** cue `'rumble'` → `sfx.rumble()` (the snore's rhythm,
    low-passed, no whistle, no pebbles), never `sfx.crumble()`, which means a crumbly ledge in that zone.
47. **Reduce Motion: no screen shakes.** `Camera.reducedMotion` (set by ClimbStage from
    `prefersReducedMotion()`) makes `shake()` a no-op; the pebbles, dust, Zzz and sounds stay.
48. **Finale performance.** A crossfade paints its frozen outgoing scene into the layer once per fade
    (then one blit a frame). The whole-mountain shot's six zone bands are one bitmap per screen size
    (`STACK_BOX` −800…800 × −1080…120 pano units, ≤ 2048 px a side, ≈ 2048 × 1536), used while drawn at
    ≤ 1.15× its scale (from ≈ 3.8 s on an iPad, earlier on phones); below y ≈ 60 the opaque valley hills
    always cover the bands. The vector path skips bands below the picture. Measured in WebKit
    (820×1180 @2): the camps-lighting hold 9–13 ms → 2–3 ms; a crossfade frame ≈ 19 ms → 3 ms.
    The picture is framed above the goat's bubble while it shows (measured), so the foot's camps never
    light up behind it on a phone held sideways.
49. **An owed finale wins every climb route too:** the guard sends `/climb/*` (like `/`, `/camp`, `/map`) to
    `/finale` while the summit is reached but Sky Lake not seen (a reload on the summit pitch's Beta Map).
50. **The Fear Forecast camp of each Looks Scary pitch can't be skipped** (supersedes the broader Stage-4 rule that also guarded every Big Leap take-off from below; p02, p11, p14 re-laid) (validator `routeSkips`): no forgiving
    leap from further down may land past it on the route, so the forecast → gentle reveal → "really" moment
    always happens. Ordinary Big Leap landings may be reached from further down: that shortcut is her
    choice and still a big leap. (If she somehow arrives without a forecast, the screen asks it there.)

51. **Logging a brave thing:** the backpack goat's face follows the step, never her numbers. Badges earned
    by a logged brave thing wait until its stone has landed on the cairn (`holdBadgesForCairn` →
    `releaseHeldBadges()` in the cairn's `onSettled`; 4.2 s fallback). On Plans, "Saved to your Plans."
    shows first and the goat greets the new plan after it (2.4 s); a "smaller step" badge follows the
    goat's line (2.6 s).
52. **Cairn arrivals:** `#/cairn?new=` takes a comma list. Finishing a brave thing navigates to
    `?new=<older waiting stones it placed>,<its id>`, so stones that waited hop on before the new one
    drops. Each new stone settles into the lowest gap near the middle; adding a stone never moves the
    others; each arrival plays once per session. A new stone over today's cap gets the scripted line
    "The cairn's full for today. This stone goes on tomorrow." only when it really goes on tomorrow
    (`waitingWhen`); with older stones queued ahead of it, `stoneWaitingLater`: "The cairn's full for
    today. This stone waits its turn." Stones placed elsewhere (camp places waiting stones on entry; a
    letter places its own) are noted in a one-shot session list (`log/events.ts` `noteArrivals` →
    `takeArrivals`), so the next cairn visit plays their hop however she gets there; a letter's "See the
    cairn" always passes `?new=<waiting stones it placed>,<its id>` (its stone drops onto the pile or the
    waiting spot). New goat moments: `cairnVisit`, `cairnEmpty` (the goat sits in the pack there, like
    camp, until Sky Lake).
53. **Hall of Flops:** each framed flop is a calm landscape picked from the record id only (never fear
    numbers or outcome), no figures or jokes; the Grown-ups' Wing uses the same frames. `#/flops` opens the
    room she was last in; `?new=<id>` opens My flops with a "Just hung" ribbon. **Letters:** opening saves
    on the tap (before the animation); the note says whether the stone went on or waits. **Badges:**
    "n of m so far" bars only for the attempt badges. Stormy ×5's not-yet card never counts or explains
    its rule ("After a brave thing, say how scary it really was."), so her fear numbers are never a
    target (brief: no rewards tied to fear ratings; the Weather Station must stay honest).
54. **Wardrobe and camp:** one gear item per slot (up to six worn); gear tried on in test mode comes off
    when test mode is switched off (`applyTestMode` prunes `look.gear` to gear her own stones unlocked —
    the climber is drawn with whatever `look.gear` holds, everywhere), and at the next Wardrobe visit; each decoration is drawn once, in its newest
    variant's colour. Goat-beside drawings pass `inBackpack: !goatOut` (tied to `isGoatOut`).
55. **Parent mode:** switching test mode either way clears the test-mode climbs (`clearTestRuns`), so her
    real runs come back exactly as they were. A grown-up can take back an unopened letter (no stone yet);
    opened letters stay. Settings allow 5–120 minutes (first run offers 5–60). "Share / Save to Files"
    only where the browser can share files. A restore brings back the backup's PIN, recovery code and names; a backup
    made before the first run finished resumes at `#/setup`. "Restart now" reloads into the PIN door.
56. **Test mode never changes the real-life half:** brave things, letters, flops and ideas added in test
    mode are real (stones and all); only climbs record nothing. The Settings page says so.
57. **No interim screens:** every route is a real screen (`building.ts` and its copy removed). E2E: the
    Playwright port can be moved with `PW_PORT` (default 4173) when another server holds it.

58. **The sunset card's sun is half-dipped behind the hills** (`sunDial().set(0.58)`): at 0.8 the disc sat
    wholly behind the far hill and the card showed an empty sky.
59. **Stage 5–6 review fixes.** Camp's Plans tile is a plain tile (no "n saved for later": a count of
    things still to do is a to-do list on the hub; only Letters shows an unread count). Oops Missions that
    could land on schoolwork name a safe place ("…on scrap paper", "…at home"). The idea-card field has no
    Enter-to-add (the keyboard's Done only closes it, so the Oops Mission switch below stays reachable).
    The first-run cheer line ends with its full stop and the first-time meaning of "cairn" sits in a
    caption under it, not inline in heading type.
60. **"A Smaller Step" is event-based:** `makeSmallerPlan` marks the new plan `afterNotToday: true` when the
    original already had a Not today; the badge reads that mark, so Make it smaller followed by a later
    Not today never earns it (and it can't pop later at an unrelated moment).
61. **Test mode still earns the brave-thing badges** (Oops, Flopped and Still Here, A Smaller Step, Stormy
    ×5) at the moment they're earned, because brave things logged in test mode are real (Decision 56);
    the climbing badges wait for real climbs (test-mode climbs record nothing).
62. **A backup holding a newer-version save is never overwritten** (`Store.writeBackup` checks the backup's
    schemaVersion): after a newer save opens lossily, Restore and Start over keep that original rather
    than copying the lossy view over the only full copy.
63. **Layout:** on an iPad held upright the camp picture is shorter (`clamp(200px, 21vh, 300px)`), so every
    tile and the Grown-ups button fit with a 24 px status-bar inset (measured: scrollHeight = clientHeight
    for a new, mid-game and post-summit save). The Wardrobe's preview is sticky under the header in every
    one-column layout (phones, iPad portrait) and the first-run designer's on phones (under the header and
    progress dots), so the last colour or treasure tapped shows on her (measured at 390×844, 375×667 and
    820×1180). The Settings minutes stepper fills the card on phones. The Beta Map's side card has
    `touch-action: manipulation` like every other scroll container. The stone-story sheet frees its
    canvas after it closes.

64. **Stage 7 audit: saves across tabs.** `Store.flush()` writes only unsaved changes (a `dirty` flag), and a
    `storage` event from another tab of the app replaces this tab's copy (`Store.externalWrite`), so a second
    Safari tab (or a browser tab beside the installed app) never rewinds the save when it is hidden; a change
    still debounced in this tab gives way to the other tab's newer write.
65. **Short screens with the keyboard up, safe areas, cues.** Below 500 px tall with `.kb-open` the sticky header
    and footer scroll with the page (`keepInView` only reserves room for bars that stay put), so a field on a
    phone held sideways stays above the keyboard. `.layout__body` keeps `max(28px, safe-bottom + 16px)` at the
    bottom (screens without a footer clear the home indicator). A sticky footer shows a small "more below"
    chevron while content is hidden behind it. Badge and post-summit toasts on camp, cairn and plans rise from
    the bottom (`toast({ place: 'bottom' })`), clear of the goat's bubble.
66. **Teach by doing, in the words.** Goat lines outside the tagged camp morals talk about this try (the chalk,
    the rope, its ears), never a general lesson; badge descriptions, the Hall's intros and the finale card state
    plain facts. Tested: `goatVoice.test.ts` (GENERALISING, FEELING_WRONG — no "my knees overreacted", no
    "ignore me") and `copyRules.test.ts` (no narrator morals in kid-facing copy; curly apostrophes everywhere on
    screen). The brief's own "Asking for beta is what real climbers do" stays as one of the goat's beta offers.
67. **Every goat group is really said.** Story beats are tagged `scripted` and said only through
    `scriptedLine()`; the picker draws a group's other lines. Not today: the brief's words, then (4.2 s) one of
    its variations. Summit: the goat remembers Sky Lake on the first camp visit of each day after the finale.
    Sunset: the brief's words the first time each day, variations after. Groups that are only story beats
    (rope, stoneWaiting, meet, firstCamp) keep just those; the never-said `letter` moment was removed. A test
    fails if a group with pickable lines is never picked. Stone added names the brave thing (`{thing}`: her
    words or the idea card, first five words), never its fear numbers or outcome.
68. **"You are here" on the Trail Map and camp's Climb tile** is the lowest open pitch with a run in progress
    or not sent yet (the highest open pitch only once every open one is sent), so the big button never walks
    her away from a run or past the first Big Leap. The map scrolls only as far as her marker needs, and its
    intro line ("Tap a glowing pitch…", with the first-time "pitch" card) sits in the footer.
69. **Sunset at camp:** once the day's time is used, camp's Climb tile says "The mountain will be here
    tomorrow." and a tap shows the sunset card right there ("Back to the fire"). No lock, no sad state.
70. **The Beta Map meets the hidden trail.** After sending a pitch whose next one is still in the fog (day
    climbs), the card says "The trail ahead is hidden. 1 more stone opens Pitch 3." (Decision 89; was the
    brief's line) and its big button is Log a brave thing (Climb again and Back to camp below) — on day one
    that is Pitch 2.
71. **Beta across visits:** each run keeps her last miss per spot (`PitchRun.lastMissBySpot`, normalised), so a
    hint her saved falls have earned is offered on arrival there after camp, a reload or another day.
72. **Post-summit treasures count from the summit itself:** `summit.stonesAt` = the cairn's size when the summit
    is reached (recordSend, and the finale card); every stone after those unlocks a treasure, so stones from
    earlier on the summit day don't. A save without it gets it once from the old day rule (normalize).
73. **Engine timings live in tuning.ts** (`settleSpeed` 320, `settleMax` 0.55 s, `flopTime` 0.7 s,
    `pinnedSpeed` 60). A crumbly ledge's timer starts at the landing — after a slip, when the flop ends — so
    after any landing she has at least `crumbleDelay − settleMax` to aim; the validator checks
    `settleMax + AIM_ALLOWANCE < crumbleDelay`. The pitch clock is whole steps (`steps × dt`) in the engine and
    in `simulateLeap` (`(round(t0 / dt) + i) × dt`), so the preview, the ghost and the validator see a gust edge
    on the same step as the game (engine-vs-simulateLeap test on p10). PHYSICS_VERSION 6; all levels
    re-validated.
74. **Chalk for hops:** a leap that comes back down on its own take-off ledge leaves its arc as chalk ("how short
    was I") with no whipper, attempt or chalk puff; a leap pinned on its ledge that moved < 20 units leaves none.
75. **3–4 screens of climbing:** the validator also asserts `top.y − route[0].y ≥ 3 × SCREEN_H` (the sky above
    the top doesn't count). p01, p02, p04 and p05 got one or two more steps at the top, in the same step
    geometry as the rest of each pitch.
76. **Test mode puts every fall pose and badge on show** (read-time only; no counts or dates on ones she hasn't
    earned; the Hall and Badges say "Test mode: every … is on show"). Settings lists it.
77. **Grown-ups read her worry** ("What they were worried about") on done brave things and plans: her own cairn
    shows it, she is told her grown-ups can read her cairn, and How to cheer covers not rescuing too fast.
78. **Oops Missions that could touch schoolwork say where** ("at home", "on scrap paper"): every drawing, pen,
    note or scribble mission (tested).
79. **E2E gate:** failures the app catches and logs as warnings ("[upanyway] unmount / cleanup / sfx / ambient /
    audio listener / save / backup / download failed") fail a test like console errors (a dismissed share
    sheet and a missing `persist()` are expected). New specs: `offline` (the network is cut by aborting every
    request — Playwright's WebKit can't navigate after `setOffline` — and the worker answers from its cache),
    `keyboard` (a stand-in visualViewport: iPad both ways, phone both ways), `two-tabs`.
80. **Weather Station:** one caption, the brief's (the data summary line is gone). On a phone, columns narrow to
    64 px before the chart scrolls; a scrolling chart rests with whole columns at each edge, fades an edge that
    has more, and names each day once under its columns. "Tap a weather to read that brave thing again."
81. **First run on a phone:** the PIN pad follows the title, the first line and the Home Screen tip (the second
    line moves under the pad), so it's on the first screen; naming the goat uses a smaller picture so the name
    ideas fit above the button.
82. **Docs:** README.md and DEPLOY.md (GitHub Pages step by step, Add to Home Screen, an offline check, updates,
    backups, sharing the origin with the other app, and keeping a personal name and email out of the public git
    history before the first push).

83. **Offline is proven against a stopped server.** `e2e/offline.spec.ts` starts a private `vite preview`
    per device project (ports 4191–4193, its own `baseURL`), installs the worker, stops the server, then
    reloads camp, a climb deep link, a query-string URL and index.html — all from the worker's cache,
    with the other app's caches/keys untouched.
84. **`npm run check:stubs`** (scripts/check-stubs.mjs) fails on TODO/FIXME/XXX/TBD, lorem/ipsum,
    "coming soon", "to fill in", `.only(`, unconditional `.skip(`/`.todo(`, and empty `export const`
    content lists; it lists every "placeholder" mention for a human (all are input hints or the SW
    build placeholders). A per-device `test.skip(condition, reason)` inside a test is allowed.
85. **Hidden idea cards (owner follow-up after Stage 7).** In parent mode → Idea cards a grown-up can hide any
    built-in brave idea or Oops Mission from her "Pick an idea" screen, and show it again. Stored as
    `SaveData.hiddenIdeas` (built-in ids, in the order hidden): schema v2, with a real v1 → v2 migration that adds
    an empty list (every v1 save showed every card); `normalize()` keeps only ids that are still built-in cards,
    once each. Hidden, never deleted: `content/ideas.ts` never changes, a hidden card's id still looks up
    (`ideaById`), and brave things and plans made from it keep their words. A grown-up's own cards are removed
    as before, never hidden. One place for the rules, `model/ideas.ts`: `hideIdea`, `showIdea`, `showAllIdeas`,
    `isHidden`, `hiddenCount`, and `visibleIdeas` (the built-in cards minus the hidden ones in their usual order,
    then the grown-ups' cards marked `custom`). Her screen draws `visibleIdeas`; a group with nothing left has no
    heading or jump chip; the brave-vs-dangerous line stays first; if every card is hidden and none added, one
    line sends her back to type her own. The grown-ups' page lists every built-in card in her screen's groups and
    order (Oops Missions in their own section, with their intro line), each a Shown/Hidden switch (≥ 48 px),
    with hidden counts per group and in total and "Show all again" (in-page confirm). The copy says a hidden card
    just doesn't appear, nothing is deleted, she can still type anything and always chooses. Test mode never
    changes hiding (a grown-up's preference, like the cards they add); the page and Settings say so. Export and
    import carry it like any other field (a v1 backup restores with every card showing).
86. **REVIEW.md is generated, never hand-written (owner follow-up after Stage 7).** One file lists every built-in
    brave idea and Oops Mission (her ideas screen's groups and order, each with its id so a card can be matched
    to its Shown/Hidden switch, and the screen's brave-vs-dangerous and Oops lines quoted) and every goat line,
    grouped by the moment it's said in play: first run → lesson → end of setup → climbing → Looks Scary (per
    moment, in mountain order from the level data, before and after; then the generic lines) → camp, logging,
    the cairn and Plans → Sky Lake. Each group has a one-line "when", what fills its slots, and readable tag
    notes ("moral", "only while the goat is in the backpack", "only after Sky Lake…", "only in Gusty Ridge",
    "only when the rope catches her"); story beats are marked where they fall ("said first", "the first time
    each day"). Lines are shown as she sees them (`typeset`: curly apostrophes). The builder and its layout live
    in `tests/unit/review.test.ts`: plain `vitest run` fails while the committed file is stale, while any
    `GOAT_LINES` line or `SCRIPTED` beat isn't placed exactly once (a beat that also sits in a group is listed
    there only), or while a group's `{slot}` has no note; `npm run review` (UPDATE_REVIEW=1) writes the file.
    Content wording was not changed. check:stubs also scans REVIEW.md.
87. **PIN recovery: a one-time recovery code (owner follow-up after Stage 7; supersedes 13).** The times-table
    question was a deterrent a determined kid could get past and a grown-up could fumble; a code written down at
    setup is something only the grown-up has. **The code** (`model/recovery.ts`): 12 characters from
    `23456789ABCDEFGHJKMNPQRSTUVWXYZ` (no 0/O, 1/I/L, so nothing is misread), from `crypto.getRandomValues` via
    `randomBytes` (Math.random fallback) with rejection sampling (bytes ≥ 248 thrown away, so all 31 are equally
    likely; 31^12 ≈ 8 × 10^17), shown as three groups ("K7QM-4XPA-TR9D"), monospaced and selectable (screen readers
    get it spelled out). **Saved only as a salted SHA-256** (`model/hash.ts`, like the PIN) in
    `parent.recoveryHash` + `recoverySalt` — never the code, never in the DOM after its screen goes. Typing is
    forgiving: any case; spaces and any kind of dash ignored. **Shown once, saved on the tap:** at first run right
    after the PIN is confirmed (`#/setup/recovery`, its own step: the guard opens it only while there's a PIN and
    no saved code, and keeps `names` closed until it is saved), the hash is written only on "I've written it
    down"; a reload before that mounts the screen again with a NEW code (never re-shown). A save from before codes
    that is already past the grown-ups' part carries on with her steps (no grown-up screen in the middle of hers).
    One more first-run tap: 24 → 25 measured, still within the e2e budget of 25 (unchanged). **Forgot PIN** (`screens/parent/gate.ts`): a plain button
    → the code field → the right code → a new PIN (enter + confirm). Saving the PIN clears the old code there and
    then (used up); a new code is shown once with the same "I've written it down" (until then — a reload, Back to
    camp — there is no code and the grown-ups' home says so). Codes that don't match get a gentle line; input that
    can't be a code (wrong length, or a character the alphabet never uses) says what's off and isn't counted.
    After five that don't match in a row, every further try waits 30 s (`recoveryWaitMs`), the count kept while
    the app is open; no lockout — the code space makes guessing pointless, this only slows a guesser. **No code on
    the save** (games from before v3): a plain explanation — the PIN can't be reset here; set it up again by
    deleting the Home Screen icon (this deletes the game on that device) and re-adding it; if there's a backup,
    restore it straight after the new setup and make a recovery code before leaving the grown-ups' pages (the
    backup brings its old PIN back; the session is still open, so "Make a new recovery code" works, then "Forgot
    PIN?" sets a new PIN). No back door. **Parent mode:** Change PIN has a Recovery code panel (has one / none)
    and "Make a new recovery code" (being on the page already needed the PIN; the new code replaces the old only on
    "I've written it down"; "Not now" changes nothing); the grown-ups' home shows "No recovery code yet" with "Make
    one now" (→ `#/parent/pin?make=1`, the code at once) while there is none. **Schema v3**, a real v2 → v3
    migration adding an empty code; `normalize()` keeps a code only whole (64-hex hash + salt), else none. A restore
    brings back the backup's PIN and code (the restore note says so). Copy: `GATE_COPY` (code, noCode),
    `RECOVERY_COPY`, `PARENT_COPY.pin.recovery`, `PARENT_COPY.home.noRecovery` — grown-up words only; a unit test
    keeps "recovery" and "Forgot PIN" out of every kid-facing string.
88. **Another app's `clear()` is written back; changes never are (owner follow-up after Stage 7).** The origin
    (`<handle>.github.io`) is shared with another app, and one careless `localStorage.clear()` there would wipe her
    save. `Store.externalWrite` (fed the window `storage` event, which a page's change sends to every OTHER document
    of the origin) now also handles removals: key `null` (a `clear()`) or `upanyway:save` / `upanyway:save:backup`
    with no new value → write back whichever of the two is missing, from this tab's live document (unsaved changes
    included) and the backup as last seen (read at load, after taking another tab's save — loading an older or
    newer version's save writes the backup with no event — and on this tab's own backups and other tabs' backup
    events). **Only removals:** the app itself never removes its keys (reset and restore overwrite them), so a
    removal by a page always comes from outside; a changed key is another tab's save, reset or restore and is
    taken as before, so it is never undone. Other apps' keys are never touched, removed or not. Details, each from
    a reviewed race and unit-tested: (a) a removal with no page URL is the browser clearing the site's data (a
    grown-up's choice; Chromium sends it with an empty `url`, WebKit sends no event at all — probed) and is left
    alone; (b) a key that is present again (another open tab of the app got there first) is left alone, except
    when this tab has unsaved changes and what was put back is exactly the save it last had in step
    (`syncedText`, compared ignoring key order): then its copy is that save plus its changes and is written —
    anything else there (a reset or restore made in between) wins; (c) taking another tab's save reads storage
    (the latest write) but, if a `clear()` has emptied it since (a background tab handles its queued events late),
    the event's own copy — never a fresh game; (d) nothing is written when storage can't be read. Limits: it works
    only while the app is open; a closed app can't undo a `clear()`, so Export backups remain the safety net
    (Known issues). No key was renamed in this pass, so no migration was needed.
89. **The hidden trail says exactly what opens it (owner follow-up after Stage 7; supersedes the brief's "Add
    a stone to your cairn to find the way." on the map and the Beta Map).** Report: after passing a pitch she
    couldn't go on to the next. Diagnosis: the unlock rule working as designed (Decision 5) — with no stones,
    Pitches 1 and 2 open and Pitch 3 waits for one stone, and every pitch after needs one more; brave things
    over three a day wait for the next day's placement and don't count yet. No bug: `progression.test.ts`
    drives the climb's own recorder, the store and a relaunch from storage for every pitch (sent below + n − 2
    stones → open; one stone short, the pitch below unsent, a night-only send, a test-mode send → hidden; the
    sun going down never hides an open pitch). What made it easy to misread: the old card's words ("Add a
    stone to your cairn to find the way.") gave no number, and once every open pitch was sent the map's big
    button replayed the last one. Now: the trailhead card (map/trailhead.ts; map marker, map button, a hidden
    pitch opened directly) with the exact count, the stones row, a big Go to my cairn and two brave ideas; the
    map button asks "What opens Pitch N?"; the Beta Map says "1 more stone opens Pitch 3."; the cairn always has
    Log a brave thing (it had one only while empty); `#/log?idea=<id>` starts the log with that idea chosen.
    The rule itself is unchanged.
90. **Updates reach the Home Screen app (owner follow-up after Stage 7; amends 11).** The Home Screen app is
    often resumed from the background without loading a page, so the browser's own update check (on
    navigation) can be missed for days. `sw-register.ts` now calls `registration.update()` on launch, on
    `visibilitychange` to visible, on `pageshow` and on `online` — one check at a time, ignored offline. A
    new version installs in the background and waits. Camp no longer switches over on arrival: it shows a
    small "New climbs have arrived!" button (`.camp__update`) whenever an update is waiting, and the tap
    switches over (`applyUpdateIfSafe` → skipWaiting → one reload). Boot still switches to an update that
    was already waiting, except when the app opens straight into a climb, the finale or the lesson
    (`busyRoute`); `applyUpdateIfSafe` refuses on those routes too, and a page that didn't ask for the switch
    (another tab mid-climb) never reloads. A fully closed app may simply open the new version on its next
    launch (the browser activates a waiting worker with no pages open). Saves are untouched (localStorage;
    migrations as before); the new worker deletes only older `upanyway:` caches. Parent mode's home shows
    "Version 1.1.0 · build <commit> · <date>" (`app/version.ts`; vite.config.ts defines
    `import.meta.env.APP_VERSION/APP_BUILD/APP_BUILT` from package.json, GITHUB_SHA or the local commit,
    and the UTC build date). `e2e/update.spec.ts` runs a real update against its own server (GitHub Pages'
    max-age=600): back in the foreground → the button, nothing reloads by itself, a second tab mid-climb is
    never reloaded, the tap switches over with only the old `upanyway:` cache gone, the other app's caches
    and keys kept and her save unchanged; and on launch. Each check fails with its piece knocked out.

91. **Schema v4: the courage update's save (owner follow-up after Stage 7).** Every new field lives inside the
    one save document (`upanyway:save`; its backup `upanyway:save:backup`), so no new storage key was needed
    and the prefix rule is unchanged; the key-prefix scan still covers everything. New: `story` (since +
    baselines, chapter open/played times, her typed advice, the festival date, the cairn's quote turn),
    `watchers` (from, the guess for a run in progress, the tally), `helpers` (misty sections read, the moved
    trail and when she asked), `festival.latencyMs`, and `stats.excited / calmBreaths / questions /
    festivals` (badge triggers, never displayed). **Migration v3 → v4** only adds: it reads her progress with
    the game's own rules on a normalised copy (`courageStart`): `story` baselines = her placed stones and
    `stats.sends` at this load (so nothing from before counts; a later load keeps them), chapter 1 opened
    now; `watchers.from` = the next pitch to open (`nextLockedPitch`; with everything open, Pitch 1, i.e. the
    next climb); `helpers.closedTrail` = the pitch she is on (`herPitch`, the Trail Map's "you are here"),
    Pitch 2 instead of Pitch 1. Test mode is ignored for those starting points. A new game: baselines 0,
    watchers from Pitch 2, the moved trail Pitch 2's (Pitch 1 follows the first run at once).
    `normalize()` fills a current file missing any of the three the same way. Migration functions now take
    `now` (`MIGRATIONS[v](doc, now)`). The courage constants are `COURAGE` in tuning.ts, not in `TUNING`
    (hashed into every level's solution), so the levels needed no re-validation. Progress counts every send
    (`stats.sends`, day and night; test-mode climbs record nothing). The e2e `climberSave()` turns watchers
    and the moved trail off so specs about other things aren't interrupted; the courage specs turn them on.

92. **Nerves meter (courage update, part 1).** "Both give the same help" without touching physics: the help is
    information, not force — from that spot the aiming line shows `COURAGE.nervesPreviewFraction` (0.5) of the
    reference flight instead of 0.4 (a Big Leap's 0.18), which reaches the top of an upward leap's curve and
    never past it, and her knees stop knocking (visual only, as before). "I'm excited!" tints the line warm
    ("Jump power!"), Breathe tints it cool; the help comes with either tap, the breath's "Steady feet." after
    one whole breath. Never blocking (the owner's reject): no freeze, no prompt; it sits in the top-left
    corner under the camp button (a narrower card on phones), only its buttons take touches, it fades while
    she aims and closes when she leaps, the Beta Map or sunset opens, or she taps Close. It appears only at a
    Big Leap's take-off or a Looks Scary forecast camp, once per spot per climb, after the pitch title card
    (3.2 s) and any Fear Forecast. Validator untouched (the fraction is in `COURAGE`, not `TUNING`); an engine
    test proves the leap is step-for-step identical with the help on. Test mode: the help works; the badge's
    count isn't written.

93. **Windy ledges (courage update, part 2) are looks and practice only.** The gusts are drawn and felt in her
    pose, never by physics, the preview or the validator (no level data changed: the ledges are listed in
    `content/windyLedges.ts`, outside the hashed level data). Because a gust that doesn't push would teach
    the wrong thing about the gusts that do, there are none on pitches with real wind (Gusty Ridge p10–p12,
    the summit p16); each windy ledge is an ordinary route ledge (never a camp, crumbly ledge, bridge, Big
    Leap or Looks Scary spot). The rhythm runs on the real-time clock (`COURAGE.windyPeriod` 4.2 s, a 2.2 s
    gust, eased in and out). Standing there, a card offers Breathe; the circle goes round until she leaps,
    taps Done or Close; after the first whole breath that ledge's gusts ease away over 2 s and stay settled
    for the rest of the climb, the goat says a `windCalm` line, and `stats.calmBreaths` counts it (the
    badge; nothing written in test mode). No timer, nothing to fail.

94. **Asking for help (courage update, part 3).** *Helpers are staff at a desk* (the owner's reject): Ranger
    Maple at the ranger station (reached from the Trail Map's footer, or the climb) and Fern at the camp desk
    (a camp tile), each drawn behind a desk with a kind face that never frowns. *Some sections can't be read
    from the ground:* `MIST_SECTIONS`, a stretch from a camp to the next camp drawn under soft cloud banks
    (`MistLayer`, over the rock and under her). Purely drawn: the validator, physics and level data are
    unchanged and she can still leap into it (landing inside thins it for that climb). At the camp under one
    she hasn't asked about, the goat says it can't read the way and an Ask button appears; nothing blocks.
    The beta is worked out from the level data (`stepWords`: size, direction, ledge/hold/camp) so it always
    matches the rock, plus a pencil sketch map of the stretch with numbered steps. Asking lifts the mist for
    good (`helpers.read`). *Choosing or typing:* three ways to say it, each answered specifically (an anxious
    "sorry to bother you" gets "You're not bothering me one bit"), or her own words ("Say it my own way",
    not saved). Every answer is glad she asked; then an optional thanks and the goat's `askedHelper` line.
    *The moved trail:* `helpers.closedTrail` (Decision 91) shows a "Trail closed" card in place of that
    pitch's day climb (from the map, the Beta Map's next button or a link) until she asks Fern where it went:
    a fallen tree, the new way round by the waterfall, and a sketch. No progress is lost or reset. Test mode
    never blocks and writes nothing: what she asks there is remembered for the visit only. Camp, not climbing:
    no climbing time is used.

95. **Watchers (courage update, part 4).** Never a laugh, a point or a frown (the owner's reject): watchers
    only ever do one of three things, the whole climb long, and the reveal just shows it: their own climb
    (a climber on a rope, inching up the wall, facing the rock, looking nervous), not looking (munching,
    napping, preening, reading a map, turned away), or cheering (arms or wings up; after her fall the
    cheering ones cheer harder, nobody else notices). The art has no laughing face for them at all (animals'
    mouths are a line, a seed or a small "o"; climbers use the happy, nervous faces). Each zone has its own
    crowd (4, the summit 5), each with at least one of each; their little ledges sit at the walls, placed
    clear of the route's ledges and holds near that wall, behind the rock (decoration: physics never sees
    them). *Which pitches:* "watchers start on the next pitch she opens" = `watchers.from` (the next pitch to
    open when the update loaded), then every second pitch, so "some pitches"; by day only; test mode: all.
    *The guess:* a blocking card on her first ready moment of a climb with watchers and no guess on record
    ("If you fall, how many will laugh?", 0 to how many are out). It waits in the save for that pitch's send.
    *After:* at the send, the guess goes into `watchers.tally` and a card shows each watcher's picture and
    what it was doing, "Guessed 3. Really 0." (the Fear Forecast's own pattern) and the plain counts, then
    the Beta Map. A run started before the watchers came has no guess: the card says "Nobody laughed." and
    nothing is tallied. *Weather Station:* "Guessed vs really", one row per pitch (newest first), totals;
    no score, nothing about right or wrong. Test mode: everything plays; nothing is written.

96. **The goat's stage fright (courage update, part 5).** *Never solved by "don't be scared"* (the owner's
    reject): none of her choices says it, every goat reply keeps the fear in the room ("Still a bit scared
    too", "My ears are still pink"), each chapter closes still scared and going, and a test scans every
    choice and line for "don't be scared" and its cousins. Her own typed words get a reply that thanks her
    without judging what she wrote. *Saved and quoted:* only what she types is kept (`story.advice`, one
    trimmed line ≤ 160 characters, never in test mode); the cairn quotes one back after a brave thing's stone
    lands, at most once a day, taking turns (`adviceToQuote` / `markAdviceQuoted`), and the festival quotes
    them before the song. *The goat stays in the pack until Sky Lake* (Decision 54): the story pictures show it
    peeking out of her backpack set down by the fire; after the finale it sits beside her. *Chapter 3* is
    asking a grown-up at a desk: Fern, helping at the festival desk, glad it asked. *Chapter 4* has the
    breathing circle together (optional, Done any time). *Opening* (`model/story.ts`): chapter 1 at once;
    each later part needs the one before read, progress (`COURAGE.chapterProgress` 3/6/9 and 12 for the
    festival) and `chapterGapDays` (7) since the one before opened, plus the optional festival date; a part
    opens (its time saved) the next time she visits camp or the story list with the rule holding. Grown-ups:
    "Open the next chapter now" (no undo, said plainly), the date, and a read-only list of what she typed.
    Read chapters can be read again. Camp: no climbing time is used.

97. **The Mountain Festival (courage update, part 6).** *No score* (the owner's reject): nothing is counted or
    stored; a tap within the window of a beat makes the drum sparkle, a miss does nothing, and every tap
    plays the drum. The show only ends early on "Stop the show" or leaving (the page hidden counts as
    leaving); the end card says the goat sang the whole song, or that she can sing again any time. *An
    original melody synthesised in Web Audio:* written for the game (no borrowed tune), sung by a bleaty
    two-oscillator voice through an "aa" formant pair with a pitch scoop, growing vibrato and a goat flutter.
    *iPad timing:* all sound is scheduled on the AudioContext clock 0.25 s ahead (60 ms slices, so Stop is
    immediate); taps are timed against what the speaker is playing (`getOutputTimestamp` maps the event's
    timeStamp onto the context's output clock; older WebKit falls back to `currentTime − baseLatency −
    outputLatency`), then shifted by her calibration. *Calibration* ("Tune the taps"): 4 lead-in clicks,
    then 8 clicks at 90 bpm; taps matched to the nearest click within 0.35 s; with ≥ 5 matches, the median
    offset is saved per device (`festival.latencyMs`, clamped −80…350 ms); offered once before the first
    show on a device with none, any time from its button; needs sound on. *Window:* ±0.24 s around each beat
    at 0.68 s per beat (more than a third either side). With no running audio (never unlocked) the show runs
    silently on the performance clock. *The goat stays in the pack* (Decision 54): it sings from her backpack,
    set down on the stage beside her; the audience goats are other goats (allowed in goatInPack.test.ts).
    First show (started) → `stats.festivals` (the On Stage badge) and `story.played.festival`. Replays freely.

98. **Two owner changes after the courage update was built.** (a) *Chapter 1:* just before her first coaching
    turn the goat says, warmly, "Psst! Your grown-ups can read what you tell me. They'll cheer too!" (once in
    the whole story), matching the first run's line that her grown-ups can read her cairn; the grown-ups'
    story page is where they read it. (b) *The festival:* her goat climbs out of the backpack and stands on
    the stage by itself to sing, with her drumming beside it (she wears the empty pack; the bubble shows the
    goat out too). The backpack rule (Decision 54) is about climbing, so everywhere else, story pictures and
    camp included, the goat stays in the pack until Sky Lake. This supersedes Decision 96/97's "sings from
    the backpack". The finale's described beat "climbs out of the backpack for the very first time" became
    "…, out on the mountain for the first time", true whichever comes first. `goatInPack.test.ts` allows
    festivalScene.ts for the stage and its audience; `festival.test.ts` checks the stage draws the goat out
    and the story scene still keeps it in; the e2e checks the stage's description and the chapter 1 line.

99. **The Family Hub village: a way back, and Pack for the village (owner follow-up).** The family's games are
    also served from the Family Hub village's own web address, under the same `/upanyway/` base, where they
    share storage with the village. An iPad keeps saved data per web address and per Home Screen icon, so the
    progress at the old address (GitHub Pages: its Home Screen icon, or Safari) stays there.
    `src/village/village-pack.js` + `village-pack.d.ts` are the village's shared module, copied byte for byte
    from familyhub (`src/move/`) and never edited here: the village's own check compares every copy with its
    original, so a change is made there and copied again. TypeScript reads the `.d.ts` beside it (`allowJs`
    stays off), Vite bundles it into the one chunk (precached as before), and the storage-key scan
    (`storage-keys.test.ts`) covers the `.js` and passes unchanged. **It only reads**: `villageHome()` reads the
    village's `fh-home` key (the village writes its own address there every time it starts) and gives it only
    when it is on this same origin; `pack()` reads the localStorage keys and IndexedDB databases of the games
    in its `GAMES` list (for this game, the `upanyway:` keys) and writes nothing. No storage name was added
    here, and nothing about the save, the climb or the worker changed.
    (a) *The way back:* inside the village, camp shows "Back to the village" (a house icon, `CAMP_COPY.village`)
    in its header under the mountain's name (`screenLayout`'s `top` row, so it stays on screen while camp
    scrolls; `.camp--village` moves the sticky picture below the taller header in landscape). A tap runs
    `location.assign(villageHome())`; the save is written on the way out as on any `pagehide`. Up Anyway has no
    persistent header or top bar (the shell is the mute toggle alone) and every screen leads back to camp, so
    camp is the one place for it. At the old address there is no button, no `top` row and no extra class:
    camp's markup and layout are exactly as before.
    (b) *Pack for the village:* Grown-ups → Backup and data, right under "Save a backup", only while
    `villageHome()` is null: "Moving to the village", one line for the grown-up, and "Pack for the village" →
    `pack({ kind: 'move' })` → "Nothing is saved here to pack." (only reachable in principle: this page needs a
    finished first run) or each packed game's name and summary ("Up Anyway: progress"; other family games
    saved on the same origin go into the file too, as the module decides) with a big "Save the file". Its tap
    calls `offerFile()` straight away, with nothing awaited first (iOS opens the share sheet only from a tap):
    the share sheet (Save to Files) where the browser can share files, a download otherwise → "Saved. Now
    open the village, tap Grown-ups, then Bring in old progress." A closed share sheet leaves the button; a
    `PackError` shows its own message, anything else a short general line ("Packing didn’t work. Try
    again.", "The file wasn’t saved. Try again."). Words in `PARENT_COPY.data.village`: plain, British, no
    dashes. *Tests:* none were added to this repo for this change, as asked. A throwaway Playwright check kept
    outside the repo drove both features in the built game on all three projects (inside the village, at the
    old address, the download and a stand-in share sheet, a closed sheet); the existing suites ran unchanged.

100. **Log flow: how finished it felt, and did anyone notice (owner follow-up).** A young climber who says
    things "aren't finished yet" gets two optional questions, so that over time her own stones show that
    unfinished things went fine and that a slip, noticed or not, was survivable. (a) *How finished does it
    feel?* (`howFinished`, in the before part, right after the forecast and before the worry): "Only if
    you want to. 0 is just started, 10 is all done." Eleven number chips, 0 to 10, one tap moves on;
    Skip leaves it out; coming back keeps the answer (Next keeps it, a tap changes it), as the forecast
    does. Not the weather fear scale, which means fear. Stored as `finished` (a whole number 0–10) by
    `addBraveThing`; a plan keeps it and "I did it!" on a plan doesn't ask again (it sits in the before
    part only). A smaller step made from a plan starts without one (it is a new thing). (b) *Did anyone
    notice a slip?* (`noticed`, in the after part, after "How did it go?" and before "What did I learn?"):
    four cards of the same size and tone, "Nobody noticed", "Someone noticed", "There wasn’t a slip",
    "I’m not sure", and Skip. No goat on that step and no reaction to any answer: "Someone noticed" is as
    fine as the rest, because someone sometimes does. Stored as `noticed` by `completeBraveThing`.
    (c) *A new happened chip*, "It was still scary, and I did it anyway", so the chips never suggest it
    always went fine. (d) *Shown once, quietly:* the stone's read-back (`cairn/story.ts`) adds "How
    finished it felt: Felt 4 out of 10 finished" before the worry and "Did anyone notice a slip?" with her
    answer after how it went, each only when answered, in the same question-and-answer lines as the
    others. Nothing else shows either answer: no Plans line, no grown-ups' page, no Weather Station tally,
    no score, streak, badge or count. Rewards never read them (one stone and the same badges whatever she
    answers; a unit test runs every answer). (e) *Schema v5:* both fields optional, so `v4to5` changes
    only the version; `normalizeBraveThing` keeps `finished` only as a whole number 0–10 (on any brave
    thing) and `noticed` only as one of the four values on a done one, dropping anything else rather than
    guessing. Backups carry both (the unit fixture and the e2e rich save hold them, and their round-trip
    tests compare whole saves). Tests that meant "the current version" now read `CURRENT_SCHEMA_VERSION`;
    the v3 → v4 step's own output is still checked as 4. Steps are named `howFinished` and `noticed` in
    code (`finished` was already the flow's "saved" flag).

101. **Keep going after a slip (owner follow-up).** The research write-up for the owner ranked "recovery
    moments" high: restarting after any slip is the habit that stops a young performer learning that slips
    are survivable, and the game noticed falls but never noticed carrying on. (a) *Festival:* `keptGoing`
    (audio/festival.ts) is true when, after her first tapped beat, a song beat went untapped and she tapped a
    later one (count-in beats ignored; joining late is not a slip). Then the end card adds "Some beats slipped
    by, and you kept drumming to the end." and the goat's second end line becomes "Some beats slipped by. We
    kept going, and the song went on!". Only a yes or no, never a count: the no-score rule stands, and the
    word "missed" stays off the screen. Stopping the show is unchanged and still fine. (b) *Happened chip:*
    "I slipped up, and I kept going". (c) *Ideas:* brave `me-show-unfinished`, `me-no-restart`; Oops
    `oops-practice-slip` (at home), `oops-wrong-line`. All optional, as every idea is; grown-ups can hide
    them. No reward reads any of this, no badge, no schema change. Kept apart from a separate family app's
    story about performing before you feel ready, so the two don't repeat each other. (d) *The song always ends:* the
    end card waited only on the audio clock, so if that clock stalled (iOS can interrupt or suspend audio
    mid-song) the show never finished. `songOver` also ends it by the wall clock 2 s after the song's
    length. Found when the festival e2e on iPad landscape timed out waiting for the end card (seen twice on
    GitHub's Mac runners, once on 2026-12-12 and once here); not reproduced locally (no WebKit here).
102. **The goat's story, part two: "A new song" (owner follow-up).** The first story ends at the festival,
    with the goat singing a song it had time to get ready. Part two covers the harder case for a young
    performer who holds things back until they feel finished: (a) *c5 "Not ready yet":* the goat is asked to
    sing a new song at Campfire Night and says yes while it "isn't ready yet". (b) *c6 "The hum in the
    middle":* it hums the unfinished bit, a marmot notices, the friend says they liked that bit, and the goat
    sets a date after which it stops changing the song and only practises. (c) *c7 "Campfire Night":* her own
    newest advice is quoted back first (a new `RecallBeat`; a fixed line if she never typed any), then a
    breath, then the goat forgets a word, someone notices, it keeps singing, and the song ends a little
    wobbly: "It wasn't perfect. It was mine. And I sang it." The fear is never solved by being told not to be
    scared, and every close still names the fear, as in part one. *Opening:* the same progress steps and
    week gap carry on (`chapterProgress` gains three entries), and c5 also waits for the festival to have
    been played once (the festival's own date does not hold part two back). Grown-ups can still open the
    next chapter early. *Numbers:* the festival keeps no chapter number, so part two shows as chapters 5 to 7
    (`chapterNumber`). *Schema:* `CHAPTER_IDS` gains three ids; every story record is optional and keyed by
    those ids, so no version bump or migration.

103. **The improvement list (owner follow-up).** The owner asked for every item on a list of ways the game
    could better help a young performer show things before they feel finished. Built, each small, optional
    and never scored:
    (a) *Campfire Night* (#/campfire, once chapter 7 has been played): the festival screen now plays either
    show from a small config. A second original tune (content/campfireSong.ts, D major pentatonic, 76 bpm,
    ~47 s) at night by a fire; one bar is hummed softly as the goat "forgets a word" (it says so), and the
    last notes sag a little. The goat sings from the backpack set down beside her (campfireSinger.ts), as
    everywhere at camp before Sky Lake: the festival stays the one place it leaves the pack (Decision 98).
    It records nothing and earns nothing. (b) *Will anyone notice?* (log step after "How finished does it
    feel?", only when that was answered, so ordinary things get no extra question) and *What would you tell
    a friend?* (after "Did anyone notice a slip?", only after a slip: wobbly, flopped or someone noticed;
    quick kind chips or her own words). Both optional, read back on the stone, and never read by rewards.
    (c) *Weather Station*: "Before it felt finished" lists done things she rated 7 or less with how they
    went, and "Will anyone notice? In real life" pairs her guess with what she saw. Lists of her own things,
    newest first, never totals. This reverses Decision 100's "shown nowhere but the stone" on the owner's
    choice. (d) *A plan's no-more-changes day* (Plans → a small sheet with a date): her own day, shown as
    her words ("No more changes after Sat 3 Jan. Then I just practise."); nothing happens on the day and
    nothing is ever late. (e) *Grown-ups' cairn page* shows these answers and the lock day, with a note to
    use them for talking, never grading. (f) *Scrappy sign* (#/sign): about a minute (a ring that empties,
    no numbers), no undo or clear, hung at camp as a small JPEG in the save (newest 12); she can't delete
    it. (g) *Trail call* (#/trail-call): one short recording, one take, no retake; the sound stays in
    IndexedDB ('upanyway:sounds') on the device, never in a backup, and a full reset clears it. A failed
    start saves nothing and doesn't use up the take. (h) *Kept climbing*: one sentence on the Beta Map when
    she fell this run and still sent it (a stronger one when she fell at the same spot more than once);
    never a number. (i) *Scramble line*: one extra hold on the Big Leaps of p03, p13 and p15
    (game/levels/scramble.ts, outside the pitch files so hashes and saved solutions are unchanged), drawn
    like any hold, the same landing and send. tests/levels/scramble.test.ts proves each hop forgiving and
    landing more often than the leap it splits, and that every saved solution still lands where it did.
    *Held back:* the trail call and the scramble line open on COURAGE.extrasOpenOn (2027-02-01) or when a
    grown-up opens them in Settings ("Saved for later"); the trail call also waits for two signs. Test mode
    opens both. *Schema v6:* optional willNotice / lockOn / friendWords on a brave thing, and signs,
    trailCall and extras; v5 → v6 adds the empty parts (migrationV6.test.ts).

104. **Older voice for an older kid (owner follow-up).** The owner reported that she finds the game babyish and
    answers "not scary" to everything, even a real showcase. Asking "how scary?" again and again invites a
    proud 0, so the game stops asking about fear and uses words an older kid will answer honestly. No schema
    change: the same fields hold the new answers. (a) *Log*: "How scary does it look?" / "How scary was it
    really?" became "How much pressure is on this one?" / "How much pressure was there, really?" (0 none, 10
    huge; the weather tiles stay, as a barometer). "What are you worried might happen?" became "Which part
    will be hardest?" (still `worry`), and "What did I learn?" became "What would you change next time?"
    (still `learned`), with new chips led by "Nothing. I'd do it the same way". Read back as "The hardest
    part, I thought:" and "Looking back:" so older answers still read right. (b) *Climb*: the Looks Scary
    cards ask "How bad does it look?" / "How bad was it, really?" (about the thing, not her). (c) *Weather
    Station*: "Pressure forecasts usually come in higher than the real thing." The stormy-5 badge (same id)
    is now "Called It High ×5". (d) *The goat*: a young mountain goat, not a baby; drier and funnier, says
    "nervous", "pressure" and "big moment" more than "scared", and no baby talk (tummy, jelly legs,
    squeaking, wheee, thumpity-thump). It still names its own nerves and goes anyway; that is the game.
    "Not today" now says "Not today. That's allowed." (the brief's "Fear won this round" read too young).
    (e) *Narrator*: the nerves meter is "Big moment" / "I'm pumped" / "Fired up."; fewer exclamation marks.
    (f) *Idea cards*: six young ones replaced with older ones (share work before it's perfect, a short talk,
    try out for a team/part/solo, ask for feedback; the trip and break-time cards reworded). Grown-ups who
    hid a removed card lose nothing: unknown hidden ids are dropped. (g) Grown-ups' words (How to cheer,
    the cairn read-out) explain the pressure wording. *Not changed:* the art (the goat is still drawn small
    and fluffy, peeking from the backpack), the fall poses and the Hall of Flops, the goat's story chapters
    (its own stage fright, three baby words removed), and the Watchers' "how many will laugh?".

105. **The simpler camp (owner follow-up).** The owner feels she is in a period of growing up and asked for a
    cleaner screen, so she can focus on the parts that help her grow. Camp had 12 near-equal tiles (13 with the
    trail call), the last row off the bottom of an upright iPad, and logging one brave thing could take 12
    questions. (a) *Camp*: four choices, real life first: Something real, the goat's story, Climb, Looking back.
    Something real opens her Plans when any wait (never saying how many), else the log. (b) *Looking back* is a
    page to go through together: her last three real things, each opening its story, then the Cairn, Weather
    Station, Hall of Flops and Letters. Camp's note says when a letter is waiting. (c) *Your things*: Wardrobe,
    Badges, the scrappy sign, the trail call. (d) *The camp desk* left camp for the Trail Map, beside the ranger
    station; the climb's Ask button is unchanged. (e) *The log* asks one optional question instead of up to six
    (`model/reflect.ts`): one looking ahead for a plan, one looking back for a done thing. They take turns by how
    many things are logged, never at random and never by her numbers; "tell a friend" only after a slip; a plan
    with a guess about who will notice always gets "Did anyone notice?", so the Weather Station can still pair
    them. Trade-off accepted: "Before it felt finished" and "Will anyone notice?" fill up more slowly. How the
    pressure looked and was, what happened and how it went are always asked: the stones, badges and Weather
    Station need them. (f) *Look*: plain paper tiles, one ink colour, one accent (Something real). *Not
    changed:* no feature, stored answer, badge, reward or save field was removed, and there is no migration. The
    word "cairn" is now explained on Looking back, where the word first shows.

106. **Projects, and the calm look everywhere (owner follow-up: "the next major update, keeping to the clean UI
    principle").** Two parts, in separate commits. **(1) Projects.** In climbing a project is a route you keep
    coming back to. She can now keep one longer real thing (a song, a dance, a stroke) and write a line after each
    go: what happened, and (optional) what she'd change. The game already said "one brave thing, once"; most of
    what she really does takes many goes, and the hard part for her is showing it before it feels finished. So:
    (a) *It lives inside Something real* (`#/plans`, now titled that): projects on top, plans under them, the log
    button at the foot. Camp keeps its four choices; Something real always opens this page now, so a project can
    be found (one tap more to log when nothing waits). (b) *A project's page* shows the thing to try next in her
    own words, her goes as marks on a rope, newest first, and two buttons: write down a go, show it to someone.
    (c) *Showing it* is an ordinary brave thing (`projectId` on it) that starts from who she'll show, from someone
    at home to a few people, and asks how finished it feels. It never ends the project: showing happens in the
    middle, and she can keep working on it after. (d) *Goes earn nothing*: no stone, badge, count, total, streak
    or reminder, and the page never says how many or how long since. Only showing it earns its one stone, like
    any brave thing. (e) At most three at once; "Put it away" costs nothing, keeps every word, and it can be
    picked up again (Looking back → Projects you put away). (f) Grown-ups can read them, with no dates, on Read
    the cairn. Schema v7 (additive: `projects`, and `projectId` on a brave thing). **(2) The calm look.** The
    simpler camp's plain paper reached only the camp pages. Now every screen outside the climb uses it: flat
    buttons, thin lines in place of raised edges, no tape or tilted paper, icons without tinted boxes, one accent.
    A plan shows two buttons and two quiet links in place of four equal ones. The story list shows the parts that
    are open and only the next one, not a row of "still on its way" cards. *After a review of the whole change:* a save written by
    a tab still on schema v6 gets her projects back from the backup (`keepProjects` in `migrations.ts`); the second
    tap of a double tap on Next is not taken by "Save this go"; Something real's back button always goes to camp. *Not changed:* the climb itself, the
    goat's and the climber's looks (hers to choose), every feature, stored answer, badge and reward.

107. **Something hard (owner follow-up).** A place to write down a hard thing. An AI to talk to was considered and
    not built: it can't be both private and safe, may stand in for people, and would break "no network requests".
    Built instead: (a) *A page* where
    she writes a hard thing and picks what happens to it: keep it, show a grown-up, or let it go. Nothing is stored
    before she picks. (b) *Its own store*, `upanyway:hard-things` in IndexedDB (`storage/hardThings.ts`), never the
    save: the save is copied to the backup key, backup files and the village's pack, so words there would outlive
    "Let it go" and could be read by others. Trade-off accepted and said on the page: what she keeps doesn't move
    to another device or address and is lost if the device is wiped. The village's packer lists databases by name;
    don't add this one. (c) *The save says nothing*: no stone, badge, count, flag or word card, so nothing rewards
    writing here and nothing tells a grown-up she has. (d) *Honest both ways*: the page says nobody is told and
    who could still see it (it has no lock); Read the cairn tells grown-ups the page exists, that they can't read
    it there and that the game can't warn them. The game does not scan her words. (e) *Start over* empties the
    store unread. Test mode has its own in-memory box, so a grown-up looking around never sees hers. (f) *The goat*
    answers with one fixed line; it hasn't "read" anything, so every line must hold for the worst thing she could
    have written: no jokes, no advice, nothing that makes it sound small.
    *After two rounds of review:* a card is followed by "Is the iPad back with you?" before her words show again
    (one card promises to leave them out, and the grown-up is the one who taps Done); undecided words are memory
    only, belong to one save (`createdAt`, `model/hardSession.ts`) so the next climber is never offered them, and
    hold back camp's update button; "Let it go"'s yes ignores a double tap; a browser that never answers counts as
    a failure after 4 s and her words come back; Start over, backup and restore say what happens to kept things.

## Known issues

- **Commit identity:** every commit is authored and committed as the owner's GitHub handle + noreply address
  (history rewritten before any push; nothing has been pushed yet). DEPLOY.md ("Before the first push") keeps the
  steps for anyone forking the repo.
- **Shared origin, outside this app's control:** another app on `<handle>.github.io` that calls
  `localStorage.clear()` while Up Anyway is closed takes her save with it (Decision 88 writes it back only while
  the app is open); one that deletes caches it doesn't own takes the `upanyway:` precache with it, and the worker
  only fills that cache when it installs, so offline play stops working in that browser until the next deploy
  (online play is unaffected, and so is the iPad's Home Screen app, whose storage is separate from Safari's); one that registers a
  root-scoped service worker can answer `/upanyway/` on a very first visit (DEPLOY.md §6). Storage quota is per origin and shared (write failures show on the grown-ups' data page);
  `navigator.storage.persist()` is granted per origin, so it covers both apps. Export backups are the safety net.
- **Courage update, untested on a real iPad:** festival audio timing and "Tune the taps" (output-clock tap
  timing via `getOutputTimestamp` exists on iPadOS 14.1+; the fallback uses `baseLatency + outputLatency`,
  which older WebKit may report as 0, so calibration matters more there), the singing voice's sound, drum
  touch latency, and Bluetooth headphones (their extra delay is what calibration is for). If the beat feels
  off: Tune the taps once on that iPad (saved per device; a restore from another device brings its value,
  re-tune then). `COURAGE.festivalWindow` (±0.24 s) can be widened in tuning.ts if needed.
- **Pack for the village, untested on a real iPad (Decision 99):** Playwright's WebKit has no share sheet, so
  the download path and a stand-in `navigator.share` were checked. On the iPad, "Save the file" should open
  the share sheet with Save to Files; if a long pack ever made iOS refuse it, a second tap on "Save the file"
  offers it again (the error line says to try again).
- **Checked in WebKit, not on a physical iPad:** the keyboard spec uses a stand-in `visualViewport` (iPad
  370/410 px, phone 336 px, phone sideways 200 px). The offline spec goes offline for real by stopping its own
  preview server (Playwright's WebKit can't navigate after `setOffline` or through request interception).
  DEPLOY.md §3 has the real Airplane Mode check to do once on the iPad.
