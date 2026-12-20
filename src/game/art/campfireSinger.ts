/**
 * Campfire Night's singer: the goat sings its new song from the backpack, set down on the log beside
 * her, as it does everywhere at camp until Sky Lake (the festival stage is the one place it climbs out
 * before then: Decision 98). After Sky Lake it is out everywhere, so here too.
 */
import type { ClimberLook } from '../../storage/schema'
import { drawPackWithGoat } from './climber'
import { drawGoat, type GoatMood } from './goat'

export function campfireSinger(look: ClimberLook, out: boolean): (ctx: CanvasRenderingContext2D, mood: GoatMood, t: number) => void {
  return (ctx, mood, t) => {
    const goat = { mood, t, inBackpack: !out, earFlap: 0, facing: -1 as const }
    if (out) drawGoat(ctx, goat)
    else drawPackWithGoat(ctx, look, goat)
  }
}
