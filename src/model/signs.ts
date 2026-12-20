/**
 * Scrappy signs and the trail call (v6, the improvement list): two small ways to put something
 * imperfect where others can see or hear it, with no way to fix it first.
 *
 * - A scrappy sign is drawn for about a minute with no undo, then hangs at camp exactly as drawn. It can
 *   never be deleted or redrawn by her (a grown-up's full reset aside). The newest MAX_SIGNS stay up.
 * - The trail call is one short recording, one take, no retake. The save keeps only when she made it;
 *   the sound stays on this device (storage/trailCall.ts).
 *
 * Test mode writes nothing: a sign or a call made in test mode lives in memory until the page reloads.
 */
import { MAX_SIGNS, MAX_SIGN_CHARS, type SaveData, type ScrappySign } from '../storage/schema'
import { newId } from './ids'

const testSigns: ScrappySign[] = []
let testCallAt: string | null = null

/** The signs hanging at camp, oldest first (test mode: this visit's only). */
export function hungSigns(d: SaveData): readonly ScrappySign[] {
  return d.testMode ? testSigns : d.signs
}

/** Hang a sign as drawn. Returns it, or null when the picture isn't a small data URL. */
export function hangSign(d: SaveData, image: string, now: Date): ScrappySign | null {
  if (!/^data:image\/(jpeg|png);base64,/.test(image) || image.length > MAX_SIGN_CHARS) return null
  const sign: ScrappySign = { id: newId('s'), at: now.toISOString(), image }
  const list = d.testMode ? testSigns : d.signs
  list.push(sign)
  if (list.length > MAX_SIGNS) list.splice(0, list.length - MAX_SIGNS)
  return sign
}

/**
 * The smallest-enough JPEG of a drawing: `encode(quality)` makes a data URL; qualities are tried from
 * best down until one fits under MAX_SIGN_CHARS. Null if none does (the sign then can't be hung).
 */
export function fitSignImage(encode: (quality: number) => string, qualities: readonly number[] = [0.7, 0.55, 0.4, 0.28, 0.18]): string | null {
  for (const q of qualities) {
    const url = encode(q)
    if (url.length <= MAX_SIGN_CHARS) return url
  }
  return null
}

/** When she made her trail call (test mode: this visit's), or null. */
export function trailCallAt(d: SaveData): string | null {
  return d.testMode ? testCallAt : (d.trailCall?.at ?? null)
}

/** Record that she made her trail call (once the sound is stored). Never undone by her. */
export function markTrailCall(d: SaveData, now: Date): void {
  if (d.testMode) testCallAt = now.toISOString()
  else d.trailCall = { at: now.toISOString() }
}

/** Test mode's memory, cleared with the other test-mode memories. */
export function clearTestSigns(): void {
  testSigns.length = 0
  testCallAt = null
}
