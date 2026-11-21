/**
 * Small animals who watch from ledges (courage update, part 4): a marmot, a bird and a pika, drawn in
 * the storybook style. They are only ever busy with their own things (munching, napping, preening) or
 * cheering. Never laughing, pointing or frowning: their mouths are a tiny line, a seed, or a little
 * "o" of cheering, and their brows are never drawn at all.
 *
 * Local frame, y-down, origin = the ground under its feet, facing +x (pass facing −1 to flip).
 * Sizes in world units: marmot ≈ 24 tall standing, bird ≈ 13, pika ≈ 13.
 */
import type { WatcherDoing } from '../../content/watchers'
import { circlePath, ellipsePath, paintShape, pixelScale, shade } from './rig'

export type CritterKind = 'marmot' | 'bird' | 'pika'

const INK = '#4a3328'
const EYE = '#2f1d22'

function lw(ctx: CanvasRenderingContext2D): number {
  return Math.max(0.35, 1.1 / pixelScale(ctx))
}

function eye(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, closed: boolean): void {
  if (closed) {
    ctx.strokeStyle = EYE
    ctx.lineWidth = r * 0.7
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x - r, y)
    ctx.quadraticCurveTo(x, y + r * 0.8, x + r, y)
    ctx.stroke()
    return
  }
  ctx.fillStyle = EYE
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(x + r * 0.35, y - r * 0.35, r * 0.35, 0, Math.PI * 2)
  ctx.fill()
}

/** Zzz floating up from a napping animal. */
function zzz(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  ctx.fillStyle = 'rgba(74, 51, 40, 0.7)'
  ctx.font = 'bold 6px Nunito, system-ui, sans-serif'
  for (let i = 0; i < 2; i++) {
    const k = (t * 0.5 + i * 0.5) % 1
    ctx.globalAlpha = 1 - k
    ctx.fillText('z', x + k * 6 + i * 2, y - k * 12)
  }
  ctx.globalAlpha = 1
}

export function drawCritter(ctx: CanvasRenderingContext2D, kind: CritterKind, doing: WatcherDoing, t: number, facing: 1 | -1, cheer = 1): void {
  ctx.save()
  ctx.scale(facing, 1)
  if (kind === 'marmot') marmot(ctx, doing, t, cheer)
  else if (kind === 'bird') bird(ctx, doing, t, cheer)
  else pika(ctx, doing, t, cheer)
  ctx.restore()
}

function marmot(ctx: CanvasRenderingContext2D, doing: WatcherDoing, t: number, cheer: number): void {
  const w = lw(ctx)
  const fur = '#a0714f'
  const belly = '#e2c09a'
  if (doing === 'napping') {
    // Curled up on its side, eyes shut, slow breathing.
    const b = Math.sin(t * 1.4) * 0.6
    paintShape(ctx, ellipsePath(0, -6 - b * 0.3, 12, 6 + b * 0.3), fur, w, (c) => {
      c.fillStyle = shade(fur, -0.12)
      c.fillRect(-12, -4, 24, 6)
    }, INK)
    paintShape(ctx, circlePath(9, -8, 5.2), fur, w, undefined, INK)
    paintShape(ctx, circlePath(7, -12.6, 1.6), shade(fur, -0.1), w, undefined, INK)
    eye(ctx, 11, -8.5, 1, true)
    zzz(ctx, 14, -14, t)
    return
  }
  const hop = doing === 'cheering' ? Math.abs(Math.sin(t * 6 * cheer)) * 2.2 : 0
  ctx.translate(0, -hop)
  // Tail, body, belly.
  paintShape(ctx, ellipsePath(-8, -4, 4, 2.6, -0.4), shade(fur, -0.15), w, undefined, INK)
  paintShape(ctx, ellipsePath(0, -10, 8, 10.5), fur, w, undefined, INK)
  paintShape(ctx, ellipsePath(1.5, -9, 4.6, 7), belly, w * 0.6, undefined, shade(belly, -0.3))
  // Head.
  paintShape(ctx, circlePath(1, -21.5, 6.4), fur, w, undefined, INK)
  paintShape(ctx, circlePath(-3.2, -26.4, 1.8), shade(fur, -0.1), w, undefined, INK)
  paintShape(ctx, circlePath(4.6, -26.6, 1.8), shade(fur, -0.1), w, undefined, INK)
  paintShape(ctx, ellipsePath(3.6, -19.6, 3.2, 2.4), belly, w * 0.6, undefined, shade(belly, -0.3))
  ctx.fillStyle = '#5a3a2c'
  ctx.beginPath()
  ctx.ellipse(5.4, -20.6, 1.1, 0.8, 0, 0, Math.PI * 2)
  ctx.fill()
  if (doing === 'munching') {
    // Eyes on the seed in its paws, nibbling.
    eye(ctx, -0.6, -22.4, 1.15, false)
    eye(ctx, 3.8, -22.4, 1.15, false)
    const nib = Math.sin(t * 14) * 0.5
    paintShape(ctx, ellipsePath(4.5, -15.5 + nib, 2.6, 1.8), fur, w, undefined, INK)
    paintShape(ctx, ellipsePath(5.8, -17.2 + nib, 1.4, 2), '#e8c66a', w * 0.6, undefined, '#9a7a2a')
  } else {
    // Cheering: up on its toes, both paws waving.
    eye(ctx, -0.6, -22.4, 1.2, false)
    eye(ctx, 3.8, -22.4, 1.2, false)
    ctx.fillStyle = '#8a3640'
    ctx.beginPath()
    ctx.ellipse(3.4, -18.2, 0.9, 1.1, 0, 0, Math.PI * 2)
    ctx.fill()
    const wave = Math.sin(t * 10 * cheer) * 0.4
    for (const sx of [-1, 1]) {
      ctx.save()
      ctx.translate(sx * 6, -18)
      ctx.rotate(sx * (0.5 + wave))
      paintShape(ctx, ellipsePath(0, -4, 1.9, 4), fur, w, undefined, INK)
      ctx.restore()
    }
  }
}

function bird(ctx: CanvasRenderingContext2D, doing: WatcherDoing, t: number, cheer: number): void {
  const w = lw(ctx)
  const feathers = '#6fa8dc'
  const belly = '#f7e7c4'
  const hop = doing === 'cheering' ? Math.abs(Math.sin(t * 7 * cheer)) * 3 : 0
  ctx.translate(0, -hop)
  ctx.strokeStyle = '#c26a2c'
  ctx.lineWidth = 0.8
  for (const x of [-1.4, 1.4]) {
    ctx.beginPath()
    ctx.moveTo(x, -3)
    ctx.lineTo(x, 0)
    ctx.stroke()
  }
  paintShape(ctx, ellipsePath(-6, -7, 3.4, 1.6, 0.4), shade(feathers, -0.2), w, undefined, INK)
  paintShape(ctx, ellipsePath(0, -7.5, 6, 5.4), feathers, w, undefined, INK)
  paintShape(ctx, ellipsePath(1.6, -6.2, 3.4, 3.2), belly, w * 0.5, undefined, shade(belly, -0.3))
  if (doing === 'preening') {
    // Head tucked round into its wing, eyes shut, a little ruffle.
    paintShape(ctx, circlePath(-1.6, -12, 3.6), feathers, w, undefined, INK)
    ctx.fillStyle = '#f0a040'
    ctx.beginPath()
    ctx.moveTo(-4.6, -11.6)
    ctx.lineTo(-7.2, -10.6)
    ctx.lineTo(-4.8, -10.2)
    ctx.closePath()
    ctx.fill()
    eye(ctx, -2.4, -12.6, 0.8, true)
    const ruffle = Math.sin(t * 9) * 0.6
    paintShape(ctx, ellipsePath(-2, -7 + ruffle, 3.8, 2.4, -0.3), shade(feathers, -0.1), w, undefined, INK)
    return
  }
  // Cheering: head up, beak open in a little cheep, wings up and flapping.
  paintShape(ctx, circlePath(3, -12.6, 3.8), feathers, w, undefined, INK)
  ctx.fillStyle = '#f0a040'
  ctx.beginPath()
  ctx.moveTo(6.4, -13.4)
  ctx.lineTo(9.4, -12.4)
  ctx.lineTo(6.4, -11.2)
  ctx.closePath()
  ctx.fill()
  eye(ctx, 4, -13.4, 0.9, false)
  const flap = Math.sin(t * 16 * cheer) * 0.5
  for (const sx of [-1, 1]) {
    ctx.save()
    ctx.translate(sx * 3.5, -9)
    ctx.rotate(sx * (-0.9 + flap))
    paintShape(ctx, ellipsePath(0, -3.4, 1.8, 3.8), shade(feathers, -0.08), w, undefined, INK)
    ctx.restore()
  }
}

function pika(ctx: CanvasRenderingContext2D, doing: WatcherDoing, t: number, cheer: number): void {
  const w = lw(ctx)
  const fur = '#b49a83'
  const hop = doing === 'cheering' ? Math.abs(Math.sin(t * 7 * cheer)) * 2.6 : 0
  ctx.translate(0, -hop)
  paintShape(ctx, ellipsePath(0, -5.6, 7.2, 5.6), fur, w, (c) => {
    c.fillStyle = shade(fur, -0.12)
    c.fillRect(-8, -3, 16, 4)
  }, INK)
  paintShape(ctx, circlePath(-2.6, -11.2, 2.6), fur, w, undefined, INK)
  paintShape(ctx, circlePath(3, -11.4, 2.6), fur, w, undefined, INK)
  ctx.fillStyle = '#f3b6b3'
  for (const x of [-2.6, 3]) {
    ctx.beginPath()
    ctx.arc(x, -11.3, 1.2, 0, Math.PI * 2)
    ctx.fill()
  }
  const asleep = doing === 'napping'
  eye(ctx, 1.6, -6.6, 0.95, asleep)
  ctx.fillStyle = '#5a3a2c'
  ctx.beginPath()
  ctx.arc(5.6, -5.2, 0.7, 0, Math.PI * 2)
  ctx.fill()
  if (asleep) zzz(ctx, 6, -12, t)
  else if (doing === 'munching') {
    // A stalk of grass going in, a nibble at a time.
    const nib = (t * 0.6) % 1
    ctx.strokeStyle = '#7fa65a'
    ctx.lineWidth = 0.9
    ctx.beginPath()
    ctx.moveTo(6, -4.4)
    ctx.lineTo(11 - nib * 3, -6.4 + nib)
    ctx.stroke()
  } else {
    // Cheering: a little "o", both front paws up.
    ctx.fillStyle = '#8a3640'
    ctx.beginPath()
    ctx.ellipse(5, -3.6, 0.6, 0.8, 0, 0, Math.PI * 2)
    ctx.fill()
    const wave = Math.sin(t * 10 * cheer) * 0.4
    for (const sx of [-1, 1]) {
      ctx.save()
      ctx.translate(sx * 3 + 1, -8)
      ctx.rotate(sx * (0.6 + wave))
      paintShape(ctx, ellipsePath(0, -2.6, 1.2, 2.6), fur, w, undefined, INK)
      ctx.restore()
    }
  }
}
