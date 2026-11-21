/**
 * The two helpers (courage update, part 3), drawn in code in the storybook style: Ranger Maple at the
 * ranger station and Fern at the camp desk. Both are grown-ups behind a desk, warm and glad to help.
 * Their faces only ever look kind: listening, smiling, talking, delighted. Never a frown.
 *
 * Local frame, y-down, origin = the middle of the desk's top edge; the figure stands up to y ≈ −205
 * (the ranger's hat) and is cut off by the desk at y = 0. About 170 wide.
 *
 * `drawHelperScene` paints the whole little picture (the wall behind, the helper, the desk with its
 * bell and maps) into a box of SCENE_W × SCENE_H.
 */
import type { HelperId } from '../../content/helpers'
import { blinkAt, circlePath, ellipsePath, inkStroke, paintShape, pixelScale, roundRectPath, shade } from './rig'

export type HelperMood = 'smile' | 'listen' | 'talk' | 'delighted'

export const SCENE_W = 360
export const SCENE_H = 250

interface Look {
  skin: string
  hair: string
  top: string
  /** The ranger's hat (null: none). */
  hat: string | null
  glasses: boolean
}

const LOOKS: Record<HelperId, Look> = {
  ranger: { skin: '#b8774f', hair: '#2f2420', top: '#7d9a5a', hat: '#c79a5b', glasses: false },
  desk: { skin: '#f2c4a0', hair: '#a0522d', top: '#e0a83e', hat: null, glasses: true },
}

const INK = '#4a3328'
const EYE = '#2f1d22'
const MOUTH = '#8a3640'
const TONGUE = '#ee8a8f'

function lw(ctx: CanvasRenderingContext2D): number {
  return Math.max(0.8, 1.6 / pixelScale(ctx))
}

/** Head-and-shoulders of a helper behind the desk (see the frame above). */
export function drawHelper(ctx: CanvasRenderingContext2D, who: HelperId, mood: HelperMood, t: number): void {
  const look = LOOKS[who]
  const w = lw(ctx)
  const breathe = Math.sin(t * 1.6) * 1.2
  ctx.save()
  ctx.translate(0, breathe * 0.4)

  // Shoulders and body.
  const body = new Path2D()
  body.moveTo(-82, 4)
  body.bezierCurveTo(-84, -40, -66, -70, -30, -76)
  body.lineTo(30, -76)
  body.bezierCurveTo(66, -70, 84, -40, 82, 4)
  body.closePath()
  paintShape(ctx, body, look.top, w, (c) => {
    c.fillStyle = shade(look.top, -0.12)
    c.fillRect(30, -80, 60, 90)
  }, INK)
  if (who === 'ranger') rangerShirt(ctx, w)
  else deskCardigan(ctx, w)

  // Neck.
  paintShape(ctx, roundRectPath(-13, -96, 26, 26, 8), shade(look.skin, -0.06), w, undefined, INK)

  // Head tilts a little while listening.
  ctx.save()
  ctx.translate(0, -122)
  ctx.rotate(mood === 'listen' ? -0.08 : mood === 'delighted' ? 0.04 : Math.sin(t * 0.9) * 0.02)
  hairBack(ctx, who, look, w)
  // Ears.
  paintShape(ctx, ellipsePath(-37, 4, 7, 10), look.skin, w, undefined, INK)
  paintShape(ctx, ellipsePath(37, 4, 7, 10), look.skin, w, undefined, INK)
  paintShape(ctx, ellipsePath(0, 0, 36, 40), look.skin, w, (c) => {
    c.fillStyle = shade(look.skin, -0.08)
    c.beginPath()
    c.ellipse(16, 10, 26, 34, 0, 0, Math.PI * 2)
    c.fill()
  }, INK)
  face(ctx, look, mood, t, w)
  hairFront(ctx, who, look, w)
  if (look.hat) rangerHat(ctx, look.hat, w)
  ctx.restore()

  // Hands resting on the desk.
  paintShape(ctx, ellipsePath(-46, -4, 13, 9), look.skin, w, undefined, INK)
  paintShape(ctx, ellipsePath(46, -4, 13, 9), look.skin, w, undefined, INK)
  ctx.restore()
}

function face(ctx: CanvasRenderingContext2D, look: Look, mood: HelperMood, t: number, w: number): void {
  const blink = blinkAt(t, look === LOOKS.ranger ? 0.3 : 0.7)
  const happyEyes = mood === 'delighted'
  // Brows: lifted and soft (listening lifts them a bit more). Never pulled down.
  const lift = mood === 'listen' ? 4 : 2
  ctx.strokeStyle = shade(look.hair, 0.05)
  ctx.lineCap = 'round'
  ctx.lineWidth = 3
  for (const sx of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(sx * 21, -16 - lift)
    ctx.quadraticCurveTo(sx * 13, -21 - lift, sx * 5, -17 - lift)
    ctx.stroke()
  }
  // Eyes.
  for (const sx of [-1, 1]) {
    const ex = sx * 13
    if (happyEyes || blink > 0.6) {
      ctx.strokeStyle = EYE
      ctx.lineWidth = 2.6
      ctx.beginPath()
      ctx.moveTo(ex - 5, -4)
      ctx.quadraticCurveTo(ex, -9, ex + 5, -4)
      ctx.stroke()
    } else {
      ctx.fillStyle = EYE
      ctx.beginPath()
      ctx.ellipse(ex, -4, 4.2, 5.2 * (1 - blink * 0.8), 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(ex + 1.4, -6, 1.5, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  if (look.glasses) {
    ctx.strokeStyle = '#5b3d2e'
    ctx.lineWidth = 2.2
    for (const sx of [-1, 1]) {
      ctx.beginPath()
      ctx.arc(sx * 13, -4, 10, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.moveTo(-3, -5)
    ctx.quadraticCurveTo(0, -8, 3, -5)
    ctx.stroke()
  }
  // Cheeks.
  ctx.fillStyle = 'rgba(240, 120, 110, 0.32)'
  for (const sx of [-1, 1]) {
    ctx.beginPath()
    ctx.ellipse(sx * 22, 10, 7, 4.5, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  // Nose.
  ctx.strokeStyle = shade(look.skin, -0.3)
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-1, 2)
  ctx.quadraticCurveTo(4, 8, -1, 10)
  ctx.stroke()
  // Mouth: always kind. Talking opens and closes it; delighted is a wide open smile.
  const talking = mood === 'talk' ? Math.abs(Math.sin(t * 9)) : 0
  if (mood === 'delighted' || talking > 0.25) {
    const h = mood === 'delighted' ? 9 : 3 + talking * 6
    const m = new Path2D()
    m.moveTo(-11, 17)
    m.quadraticCurveTo(0, 17 + h * 2, 11, 17)
    m.quadraticCurveTo(0, 19, -11, 17)
    ctx.fillStyle = MOUTH
    ctx.fill(m)
    ctx.save()
    ctx.clip(m)
    ctx.fillStyle = TONGUE
    ctx.beginPath()
    ctx.ellipse(0, 18 + h * 1.6, 7, 4, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    ctx.strokeStyle = INK
    ctx.lineWidth = w
    ctx.stroke(m)
  } else {
    ctx.strokeStyle = MOUTH
    ctx.lineWidth = 2.6
    ctx.beginPath()
    ctx.moveTo(-11, 16)
    ctx.quadraticCurveTo(0, mood === 'listen' ? 22 : 25, 11, 16)
    ctx.stroke()
  }
}

function hairBack(ctx: CanvasRenderingContext2D, who: HelperId, look: Look, w: number): void {
  if (who === 'desk') {
    // A big cloud of curls behind the head.
    const puffs: [number, number, number][] = [
      [-38, -14, 18], [-30, -34, 20], [-12, -44, 21], [10, -45, 21], [30, -35, 20], [40, -14, 18], [-42, 8, 15], [42, 8, 15],
    ]
    for (const [x, y, r] of puffs) paintShape(ctx, circlePath(x, y, r), look.hair, w, undefined, INK)
  }
}

function hairFront(ctx: CanvasRenderingContext2D, who: HelperId, look: Look, w: number): void {
  if (who === 'desk') {
    const fringe = new Path2D()
    fringe.moveTo(-34, -14)
    fringe.bezierCurveTo(-30, -42, 30, -46, 34, -14)
    fringe.bezierCurveTo(22, -28, 8, -26, 0, -20)
    fringe.bezierCurveTo(-8, -28, -24, -28, -34, -14)
    paintShape(ctx, fringe, look.hair, w, undefined, INK)
    return
  }
  // The ranger: short dark hair under the hat, with a silver streak.
  const cap = new Path2D()
  cap.moveTo(-36, -6)
  cap.bezierCurveTo(-38, -30, -20, -38, 0, -38)
  cap.bezierCurveTo(20, -38, 38, -30, 36, -6)
  cap.bezierCurveTo(30, -20, 20, -24, 0, -24)
  cap.bezierCurveTo(-20, -24, -30, -20, -36, -6)
  paintShape(ctx, cap, look.hair, w, undefined, INK)
  inkStroke(ctx, [{ x: 22, y: -30 }, { x: 30, y: -16 }], 3, '#cfcfd4', w * 0.6, '#9a9aa3')
}

function rangerHat(ctx: CanvasRenderingContext2D, color: string, w: number): void {
  // A wide flat brim, then the crown with its pinched peak and a dark band.
  paintShape(ctx, ellipsePath(0, -28, 62, 12), color, w, (c) => {
    c.fillStyle = shade(color, -0.15)
    c.fillRect(-70, -26, 140, 20)
  }, INK)
  const crown = new Path2D()
  crown.moveTo(-30, -32)
  crown.lineTo(-22, -66)
  crown.quadraticCurveTo(-10, -60, 0, -76)
  crown.quadraticCurveTo(10, -60, 22, -66)
  crown.lineTo(30, -32)
  crown.closePath()
  paintShape(ctx, crown, color, w, (c) => {
    c.fillStyle = shade(color, -0.1)
    c.fillRect(6, -80, 30, 50)
  }, INK)
  paintShape(ctx, roundRectPath(-30, -42, 60, 9, 3), '#6b4a2c', w, undefined, INK)
}

function rangerShirt(ctx: CanvasRenderingContext2D, w: number): void {
  // Collar, pocket and a little gold badge.
  const collar = new Path2D()
  collar.moveTo(-22, -76)
  collar.lineTo(0, -52)
  collar.lineTo(22, -76)
  ctx.strokeStyle = INK
  ctx.lineWidth = w * 1.4
  ctx.stroke(collar)
  paintShape(ctx, roundRectPath(22, -46, 26, 22, 4), shade('#7d9a5a', -0.06), w, undefined, INK)
  paintShape(ctx, circlePath(-34, -42, 8), '#f2c14e', w, undefined, INK)
  ctx.fillStyle = '#c8952e'
  ctx.beginPath()
  ctx.arc(-34, -42, 3, 0, Math.PI * 2)
  ctx.fill()
}

function deskCardigan(ctx: CanvasRenderingContext2D, w: number): void {
  // A striped shirt between the cardigan's open fronts, and a lanyard with a name card.
  const shirt = new Path2D()
  shirt.moveTo(-20, -76)
  shirt.lineTo(20, -76)
  shirt.lineTo(14, 4)
  shirt.lineTo(-14, 4)
  shirt.closePath()
  paintShape(ctx, shirt, '#f7efe0', w, (c) => {
    c.fillStyle = '#4fb3a9'
    for (let y = -70; y < 4; y += 12) c.fillRect(-24, y, 48, 5)
  }, INK)
  inkStroke(ctx, [{ x: -12, y: -76 }, { x: -6, y: -40 }, { x: 0, y: -30 }], 3, '#e2725b', w * 0.6)
  inkStroke(ctx, [{ x: 12, y: -76 }, { x: 6, y: -40 }, { x: 0, y: -30 }], 3, '#e2725b', w * 0.6)
  paintShape(ctx, roundRectPath(-10, -30, 20, 24, 3), '#ffffff', w, (c) => {
    c.fillStyle = '#e2725b'
    c.fillRect(-10, -30, 20, 6)
  }, INK)
}

/** The little picture: the wall behind, the helper, and the desk in front (SCENE_W × SCENE_H). */
export function drawHelperScene(ctx: CanvasRenderingContext2D, who: HelperId, mood: HelperMood, t: number): void {
  const w = lw(ctx)
  // The wall: warm planks at the ranger station, a striped tent wall with lights at the camp desk.
  if (who === 'ranger') {
    ctx.fillStyle = '#d9b48a'
    ctx.fillRect(-400, 0, SCENE_W + 800, SCENE_H)
    ctx.strokeStyle = 'rgba(120, 80, 50, 0.25)'
    ctx.lineWidth = 2
    for (let y = 22; y < SCENE_H; y += 26) {
      ctx.beginPath()
      ctx.moveTo(-400, y)
      ctx.lineTo(SCENE_W + 400, y)
      ctx.stroke()
    }
    // A window with the mountain in it.
    paintShape(ctx, roundRectPath(22, 26, 92, 70, 8), '#cfe7f5', w, (c) => {
      c.fillStyle = '#9fb7cf'
      c.beginPath()
      c.moveTo(22, 96)
      c.lineTo(60, 44)
      c.lineTo(84, 70)
      c.lineTo(98, 56)
      c.lineTo(114, 96)
      c.fill()
      c.fillStyle = '#ffffff'
      c.beginPath()
      c.moveTo(52, 55)
      c.lineTo(60, 44)
      c.lineTo(68, 55)
      c.fill()
    }, INK)
    // A trail map pinned to the wall.
    paintShape(ctx, roundRectPath(250, 24, 86, 66, 4), '#f6ecd4', w, (c) => {
      c.strokeStyle = '#e2725b'
      c.setLineDash([3, 4])
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(262, 80)
      c.bezierCurveTo(280, 60, 300, 76, 322, 36)
      c.stroke()
      c.setLineDash([])
    }, INK)
  } else {
    ctx.fillStyle = '#f3e3c8'
    ctx.fillRect(-400, 0, SCENE_W + 800, SCENE_H)
    ctx.fillStyle = 'rgba(226, 114, 91, 0.16)'
    for (let x = -384; x < SCENE_W + 400; x += 48) ctx.fillRect(x, 0, 24, SCENE_H)
    // String lights.
    ctx.strokeStyle = '#6b4a2c'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(0, 18)
    ctx.quadraticCurveTo(SCENE_W / 2, 52, SCENE_W, 18)
    ctx.stroke()
    const colors = ['#f2c14e', '#e2725b', '#4fb3a9', '#a98fd8']
    for (let i = 1; i < 9; i++) {
      const x = (i / 9) * SCENE_W
      const y = 18 + Math.sin((i / 9) * Math.PI) * 26
      const glow = 0.75 + 0.25 * Math.sin(t * 2 + i)
      ctx.globalAlpha = glow
      ctx.fillStyle = colors[i % colors.length]
      ctx.beginPath()
      ctx.ellipse(x, y + 7, 5, 7, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
    }
    // A notice board.
    paintShape(ctx, roundRectPath(258, 54, 78, 58, 4), '#c9965f', w, (c) => {
      c.fillStyle = '#fffaf0'
      c.fillRect(266, 62, 28, 20)
      c.fillStyle = '#cfe7f5'
      c.fillRect(300, 66, 28, 24)
    }, INK)
  }

  // The helper, behind the desk.
  ctx.save()
  ctx.translate(SCENE_W / 2, 196)
  drawHelper(ctx, who, mood, t)
  ctx.restore()

  // The desk.
  paintShape(ctx, roundRectPath(-400, 190, SCENE_W + 800, 70, 10), '#a87448', w, (c) => {
    c.fillStyle = '#c08a58'
    c.fillRect(-400, 190, SCENE_W + 800, 12)
    c.strokeStyle = 'rgba(80, 50, 30, 0.3)'
    c.lineWidth = 2
    for (let y = 214; y < 260; y += 14) {
      c.beginPath()
      c.moveTo(-400, y)
      c.lineTo(SCENE_W + 400, y)
      c.stroke()
    }
  }, INK)
  // A bell and a little stack of maps on the desk.
  paintShape(ctx, ellipsePath(70, 191, 16, 4), '#8d8f99', w, undefined, INK)
  const bell = new Path2D()
  bell.moveTo(58, 190)
  bell.quadraticCurveTo(58, 172, 70, 172)
  bell.quadraticCurveTo(82, 172, 82, 190)
  bell.closePath()
  paintShape(ctx, bell, '#f2c14e', w, undefined, INK)
  paintShape(ctx, circlePath(70, 169, 3), '#f2c14e', w, undefined, INK)
  for (let i = 0; i < 3; i++) paintShape(ctx, roundRectPath(262 + i * 3, 178 - i * 5, 54, 12, 2), i % 2 ? '#f6ecd4' : '#cfe7f5', w, undefined, INK)
}
