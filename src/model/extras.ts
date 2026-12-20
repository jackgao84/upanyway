/**
 * Extras held back for a while (the improvement list): the trail call and the scramble line. Novelty
 * fades after a few weeks, so these wait and arrive later as something new. Each opens on
 * COURAGE.extrasOpenOn (her local day), or sooner when a grown-up opens it from Grown-ups → Settings.
 * Test mode opens everything. The trail call also waits until she has hung a couple of scrappy signs,
 * so it comes once drawing in front of people feels easy.
 */
import { COURAGE } from '../game/tuning'
import type { ExtraId, SaveData } from '../storage/schema'
import { dayKey } from './clock'

/** Has this extra's day come, or has a grown-up opened it? (The trail call's sign count is separate.) */
export function isExtraOpen(d: SaveData, id: ExtraId, now: Date): boolean {
  if (d.testMode) return true
  if (d.extras.opened[id]) return true
  return dayKey(now) >= COURAGE.extrasOpenOn
}

/** A grown-up opens an extra now (it stays open). */
export function openExtra(d: SaveData, id: ExtraId, now: Date): void {
  if (!d.extras.opened[id]) d.extras.opened[id] = now.toISOString()
}

/** The trail call is offered: its day has come and she has hung enough signs (test mode: always). */
export function isTrailCallOffered(d: SaveData, now: Date): boolean {
  if (d.testMode) return true
  return isExtraOpen(d, 'trailCall', now) && d.signs.length >= COURAGE.signsBeforeTrailCall
}
