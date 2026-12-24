# Up Anyway

A cozy climbing game about being scared and doing it anyway, made for a young climber and an iPad.

Real brave things she does in everyday life go on her cairn as stones, and the stones open the
mountain. On the mountain she practises failing somewhere safe: the rope always catches her, every
fall leaves a chalk line and a silly fall pose, and a pitch is "sent in 14 attempts", never "failed
13 times". A young mountain goat rides in her backpack. It is scared of heights, says so, and
comes along anyway.

- **Plays offline** once it has been opened from the Home Screen. No accounts, no analytics, no
  network requests; everything stays on the device.
- **Set up in under three minutes**: a grown-up picks a PIN, writes down a one-time recovery code (it
  resets a forgotten PIN), adds the names she calls them, then hands it over.
- **Something hard**: a page to write down a hard thing, then keep it, show a grown-up, or let it go. It is
  kept apart from the save, on that device only: not in backups, not on the grown-ups' pages, and the page says so.
- **Grown-ups' corner** (behind the PIN): daily climbing time, Spotted! letters, idea cards (add your
  own, or hide built-in ones and show them again), reading her cairn, How to cheer, backups, and a test
  mode.

## Put it on an iPad

See **[DEPLOY.md](DEPLOY.md)**: hosting on GitHub Pages step by step, adding it to the iPad Home
Screen, checking it works offline, updates and backups.

## Work on it

```bash
npm install
npm run dev          # http://localhost:5173/upanyway/
npm run typecheck
npm test             # unit tests + the level validator
npm run validate     # the level validator only
npm run e2e          # Playwright (WebKit, touch) against a production build
npm run check:stubs  # no unfinished-work markers, skipped tests or empty content lists
npm run review       # rebuild REVIEW.md after changing ideas or goat lines
npm run build        # dist/ for GitHub Pages
```

**[REVIEW.md](REVIEW.md)** lists every built-in brave idea, Oops Mission and goat line in one place,
grouped the way they come up in the game. It is generated from `src/content/ideas.ts` and
`src/content/goatLines.ts`; after editing either, run `npm run review` (`npm test` fails while it is
out of date).

### Levels are data, proven by a validator

Each pitch is a plain data file in `src/game/levels/` (`p01.ts` … `p16.ts`, plus the first-run lesson):
ledges, holds, camps, wind zones and the required route as an ordered list of ids. The level validator
(`tests/levels/`) uses the game's real, deterministic physics to search angle × power for every step
of every route and insists on a *forgiving* leap: one that still lands at ±4° and ±6% power, at no
more than 85% of full power. It also checks camps (at least one per screen), Big Leaps, hidden holds,
Looks Scary moments and more, and saves the solutions it finds (`src/game/levels/solutions/`), which
the in-game ghost hint and the end-to-end tests replay. To add or change a level: edit the data, run
`npm run validate`, and if a step fails, change the level, never the validator. Every difficulty knob
lives in `src/game/tuning.ts`.

Vite + TypeScript, Canvas 2D for the climb and plain DOM for everything else; no game engine or UI
framework. `PROGRESS.md` explains the architecture, the save format, the level format and every
design decision.

## Licence

MIT. See [LICENSE](LICENSE).
