/**
 * Watchers on the climb (courage update, part 4; model/watchers.ts): each on a little ledge at a
 * wall, doing what they really do the whole time: their own climb (on a rope, inching up the wall),
 * not looking (munching, napping, preening, reading a map, facing away), or cheering. After she falls
 * the cheering ones cheer a bit harder; nobody else even notices. No one laughs, points or frowns.
 *
 * Drawn behind the ledges (the renderer's 'behind' slot), so they never cover the route. The little
 * ledges are decoration: physics never sees them. `drawWatcherFigure` is also used for the reveal
 * card's portraits.
 */
import { BACKPACK_COLORS, HAIR_COLORS, HAIR_STYLES, HELMET_COLORS, OUTFITS, OUTFIT_COLORS, SKIN_TONES } from '../../content/wardrobe'
import type { Watcher } from '../../model/watchers'
import { defaultLook, type ClimberLook } from '../../storage/schema'
import type { Camera } from '../camera'
import { drawClimber, type Expression } from '../art/climber'
import { drawCritter } from '../art/critters'
import { cheer, hang, idle } from '../art/poses'
import { hash01, paintShape, roundRectPath } from '../art/rig'
import { View } from './effects'

/** Watchers are a little smaller than her (they're further off, on the side walls). */
const CLIMBER_SCALE = 0.74

const pickOf = <T,>(list: readonly T[], seed: string): T => list[Math.floor(hash01(seed) * list.length) % list.length]

/** A climber watcher's look, the same every time (seeded from its id). */
export function watcherLook(id: string): ClimberLook {
  return {
    ...defaultLook(),
    hairStyle: pickOf(HAIR_STYLES, `${id}:hair`).id,
    hairColor: pickOf(HAIR_COLORS, `${id}:hc`).color,
    skinTone: pickOf(SKIN_TONES, `${id}:skin`).color,
    outfit: pickOf(OUTFITS, `${id}:outfit`).id,
    outfitColor: pickOf(OUTFIT_COLORS, `${id}:oc`).color,
    helmetColor: pickOf(HELMET_COLORS, `${id}:helmet`).color,
    backpackColor: pickOf(BACKPACK_COLORS, `${id}:pack`).color,
    gear: [],
  }
}

/**
 * One watcher, in its local frame (y-down, origin = the top of its ledge). `facing` +1 = towards the
 * middle of the pitch. `cheer` > 1 cheers harder (just after her fall).
 */
export function drawWatcherFigure(ctx: CanvasRenderingContext2D, w: Watcher, t: number, cheerHarder = 1): void {
  const toMiddle: 1 | -1 = w.side === 'left' ? 1 : -1
  const tt = t + hash01(w.id) * 10
  if (w.kind !== 'climber') {
    // Animals face the pitch when cheering, and away from it when busy with their own things.
    drawCritter(ctx, w.kind, w.doing, tt, w.doing === 'cheering' ? toMiddle : ((-toMiddle) as 1 | -1), cheerHarder)
    return
  }
  const look = watcherLook(w.id)
  let pose = idle(tt)
  let expression: Expression = 'happy'
  let facing: 1 | -1 = toMiddle
  if (w.doing === 'climbing') {
    // On their own climb: hanging on the wall from a hold, roped from above, inching up and down.
    pose = hang(2, tt)
    expression = 'nervous'
    facing = (-toMiddle) as 1 | -1
  } else if (w.doing === 'map') {
    // Reading a trail map, turned away from the pitch.
    facing = (-toMiddle) as 1 | -1
  } else {
    pose = cheer(tt * cheerHarder)
  }
  ctx.save()
  ctx.scale(CLIMBER_SCALE, CLIMBER_SCALE)
  if (w.doing === 'climbing') {
    const rise = Math.sin(tt * 0.35) * 8
    ctx.translate(0, -26 + rise)
    // The rope up to their anchor, and the hold in their hands.
    ctx.strokeStyle = '#e2725b'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(0, -46)
    ctx.lineTo(0, -320)
    ctx.stroke()
    paintShape(ctx, roundRectPath(-5, -52, 10, 6, 3), '#f2c14e', 1)
  }
  drawClimber(ctx, { look, pose, expression, facing, t: tt })
  if (w.doing === 'map') {
    // A folded map held up in front of them.
    paintShape(ctx, roundRectPath(facing * 6 - 7, -34, 14, 10, 1.5), '#f6ecd4', 1, (c) => {
      c.strokeStyle = '#e2725b'
      c.lineWidth = 0.8
      c.beginPath()
      c.moveTo(facing * 6 - 5, -27)
      c.lineTo(facing * 6 + 5, -31)
      c.stroke()
    })
  }
  ctx.restore()
}

export class WatchersLayer {
  private readonly view = new View()
  /** Real time of her last fall (the cheering ones cheer harder for a few seconds). */
  private fellAt = -1e9

  constructor(readonly watchers: readonly Watcher[]) {}

  /** She fell: the cheering watchers cheer a bit harder. Nobody else even looks. */
  fell(t: number): void {
    this.fellAt = t
  }

  draw(ctx: CanvasRenderingContext2D, camera: Camera, t: number): void {
    if (!this.watchers.length) return
    const v = this.view.from(camera)
    const harder = t - this.fellAt < 3 ? 1.7 : 1
    let ready = false
    for (const w of this.watchers) {
      if (w.y + 80 < v.bottom || w.y - 40 > v.top) continue
      if (!ready) {
        v.applyWorld(ctx)
        ready = true
      }
      ctx.save()
      ctx.translate(w.x, -w.y)
      // Their little ledge at the wall (decoration only).
      if (w.doing !== 'climbing') {
        const x0 = w.side === 'left' ? -40 : -24
        paintShape(ctx, roundRectPath(x0, 0, 64, 12, 6), '#a68a6d', 1, (c) => {
          c.fillStyle = '#8fb36a'
          c.fillRect(x0, 0, 64, 3.5)
        })
      }
      drawWatcherFigure(ctx, w, t, harder)
      ctx.restore()
    }
  }
}
