/**
 * Small round faces beside the conversation's bubbles (ui/talk.ts): hers (her climber, the look she
 * designed), a helper's, and the goat's. Each is a little canvas that paints itself once it has a size
 * and gives its memory back when the conversation goes.
 */
import { animate, fitBox, goatAvatar, sizeCanvas, type Box } from '../../app/context'
import type { HelperId } from '../../content/helpers'
import { climberBounds, drawClimber } from '../../game/art/climber'
import { drawHelper } from '../../game/art/helpers'
import { idle } from '../../game/art/poses'
import type { ClimberLook } from '../../storage/schema'
import { h } from '../../ui/dom'

function face(paint: (ctx: CanvasRenderingContext2D, t: number) => void, box: Box, fps = 12): HTMLElement {
  const canvas = h('canvas', { 'aria-hidden': 'true' })
  animate(
    canvas,
    (t) => {
      const size = sizeCanvas(canvas)
      const ctx = canvas.getContext('2d')
      if (!size || !ctx) return
      fitBox(ctx, size, box, 0.02)
      paint(ctx, t)
    },
    { fps },
  )
  return canvas
}

/** Her climber, head and shoulders. */
export function herFace(look: ClimberLook): HTMLElement {
  const pose = idle(0)
  const b = climberBounds(pose, -1, false)
  const box: Box = { minX: b.minX, maxX: b.maxX, minY: b.minY, maxY: b.minY + (b.maxY - b.minY) * 0.55 }
  return face((ctx, t) => drawClimber(ctx, { look, pose: idle(t), expression: 'happy', facing: -1, t }), box, 8)
}

/** A helper's face (always kind). */
export function helperFace(who: HelperId): HTMLElement {
  return face((ctx, t) => drawHelper(ctx, who, 'smile', t), { minX: -64, maxX: 64, minY: -212, maxY: -70 }, 8)
}

/** The goat peeking out of her backpack (or on its own once it has climbed out at Sky Lake). */
export function goatFace(look: ClimberLook, out: boolean): HTMLElement {
  return goatAvatar(look, { out })
}
