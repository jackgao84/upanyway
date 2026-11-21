/**
 * Watchers (courage update, part 4): climbers and animals on little ledges at the sides of some
 * pitches. Before the pitch she guesses how many will laugh if she falls; afterwards she sees what they
 * were really doing. None of them ever laughs, points or frowns (the owner's reject, even gently):
 * each one is doing its own climb, not looking (munching, napping, preening, reading a map), or
 * cheering for her. The drawings follow the same rule (game/art/critters.ts, render/watchers.ts).
 *
 * Each zone has its own little crowd, the same every visit. `at` = how far up the route (0–1) its ledge
 * sits; `side` = which wall. Every crowd has at least one of each kind of doing (tests).
 */
import type { ZoneId } from '../game/types'

export type WatcherKind = 'climber' | 'marmot' | 'bird' | 'pika'
export type WatcherDoing = 'climbing' | 'map' | 'munching' | 'preening' | 'napping' | 'cheering'
/** What the reveal sums up: their own climbs, not looking, or cheering. */
export type WatcherGroup = 'own' | 'away' | 'cheer'

export interface WatcherSpec {
  kind: WatcherKind
  doing: WatcherDoing
  side: 'left' | 'right'
  at: number
}

export const DOING_GROUP: Record<WatcherDoing, WatcherGroup> = {
  climbing: 'own',
  map: 'away',
  munching: 'away',
  preening: 'away',
  napping: 'away',
  cheering: 'cheer',
}

/** Who can do what (a pika doesn't read maps; only climbers are on their own climbs). */
export const CAN_DO: Record<WatcherKind, readonly WatcherDoing[]> = {
  climber: ['climbing', 'map', 'cheering'],
  marmot: ['munching', 'napping', 'cheering'],
  bird: ['preening', 'cheering'],
  pika: ['napping', 'munching', 'cheering'],
}

export const WATCHER_SETS: Record<ZoneId, readonly WatcherSpec[]> = {
  meadow: [
    { kind: 'climber', doing: 'climbing', side: 'left', at: 0.22 },
    { kind: 'marmot', doing: 'munching', side: 'right', at: 0.36 },
    { kind: 'bird', doing: 'cheering', side: 'left', at: 0.55 },
    { kind: 'climber', doing: 'map', side: 'right', at: 0.72 },
  ],
  hollow: [
    { kind: 'climber', doing: 'climbing', side: 'right', at: 0.2 },
    { kind: 'pika', doing: 'napping', side: 'left', at: 0.38 },
    { kind: 'climber', doing: 'cheering', side: 'left', at: 0.6 },
    { kind: 'marmot', doing: 'munching', side: 'right', at: 0.76 },
  ],
  crumble: [
    { kind: 'climber', doing: 'climbing', side: 'left', at: 0.24 },
    { kind: 'pika', doing: 'munching', side: 'right', at: 0.4 },
    { kind: 'marmot', doing: 'cheering', side: 'right', at: 0.6 },
    { kind: 'bird', doing: 'preening', side: 'left', at: 0.74 },
  ],
  ridge: [
    { kind: 'climber', doing: 'climbing', side: 'right', at: 0.22 },
    { kind: 'bird', doing: 'preening', side: 'left', at: 0.4 },
    { kind: 'climber', doing: 'cheering', side: 'left', at: 0.58 },
    { kind: 'marmot', doing: 'napping', side: 'right', at: 0.75 },
  ],
  cloud: [
    { kind: 'marmot', doing: 'munching', side: 'left', at: 0.2 },
    { kind: 'climber', doing: 'climbing', side: 'right', at: 0.38 },
    { kind: 'bird', doing: 'cheering', side: 'right', at: 0.56 },
    { kind: 'pika', doing: 'napping', side: 'left', at: 0.72 },
  ],
  summit: [
    { kind: 'climber', doing: 'climbing', side: 'left', at: 0.18 },
    { kind: 'climber', doing: 'cheering', side: 'right', at: 0.34 },
    { kind: 'marmot', doing: 'munching', side: 'left', at: 0.5 },
    { kind: 'bird', doing: 'preening', side: 'right', at: 0.64 },
    { kind: 'pika', doing: 'napping', side: 'left', at: 0.78 },
  ],
}
