/**
 * The goat's story pictures (courage update, part 5): her at camp with the backpack set down beside
 * her and the goat peeking out of it (out on its own hooves only after Sky Lake, Decision 54), plus
 * what each chapter is about: the festival poster, three marmots listening, Fern at the festival desk,
 * the stars the night before; in part two, the goat's songbook, the marmots humming along, and
 * Campfire Night under the stars with Fern and the marmots listening. SCENE_W × SCENE_H, y-down, drawn in the storybook style.
 */
import type { ChapterId } from '../../storage/schema'
import type { ClimberLook } from '../../storage/schema'
import { drawClimber, drawPackWithGoat } from './climber'
import { drawCritter } from './critters'
import { drawGoat, type GoatMood } from './goat'
import type { GoatMood as BubbleMood } from '../../ui/goatBubble'
import { drawHelper } from './helpers'
import { sit } from './poses'
import { inkStroke, paintShape, roundRectPath } from './rig'

export const STORY_W = 360
export const STORY_H = 220

const INK = '#4a3328'

export interface StorySceneOpts {
  chapter: Exclude<ChapterId, 'festival'>
  look: ClimberLook
  /** The goat has climbed out at Sky Lake: it sits beside her instead of in the pack. */
  goatOut: boolean
  mood: BubbleMood
  t: number
}

function sky(ctx: CanvasRenderingContext2D, night: boolean): void {
  const g = ctx.createLinearGradient(0, 0, 0, STORY_H)
  if (night) {
    g.addColorStop(0, '#2c2f5a')
    g.addColorStop(1, '#5b5a8c')
  } else {
    g.addColorStop(0, '#bfe3f2')
    g.addColorStop(1, '#f7e7c8')
  }
  ctx.fillStyle = g
  ctx.fillRect(-400, 0, STORY_W + 800, STORY_H)
  // Far mountains, then the meadow.
  ctx.fillStyle = night ? '#3e4374' : '#a9c2d9'
  ctx.beginPath()
  ctx.moveTo(-400, 150)
  ctx.lineTo(40, 70)
  ctx.lineTo(120, 120)
  ctx.lineTo(220, 50)
  ctx.lineTo(330, 130)
  ctx.lineTo(STORY_W + 400, 110)
  ctx.lineTo(STORY_W + 400, STORY_H)
  ctx.lineTo(-400, STORY_H)
  ctx.fill()
  ctx.fillStyle = night ? '#3f6b52' : '#9fcb7a'
  ctx.fillRect(-400, 168, STORY_W + 800, STORY_H)
}

function fire(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  inkStroke(ctx, [{ x: x - 14, y: y + 2 }, { x: x + 14, y: y - 4 }], 5, '#8a5d38', 1)
  inkStroke(ctx, [{ x: x - 14, y: y - 4 }, { x: x + 14, y: y + 2 }], 5, '#8a5d38', 1)
  const f = 1 + Math.sin(t * 9) * 0.08
  ctx.fillStyle = '#f2a93b'
  ctx.beginPath()
  ctx.moveTo(x - 9, y - 2)
  ctx.quadraticCurveTo(x - 6, y - 22 * f, x, y - 26 * f)
  ctx.quadraticCurveTo(x + 6, y - 22 * f, x + 9, y - 2)
  ctx.fill()
  ctx.fillStyle = '#ffe08a'
  ctx.beginPath()
  ctx.moveTo(x - 4, y - 2)
  ctx.quadraticCurveTo(x, y - 14 * f, x + 4, y - 2)
  ctx.fill()
}

function poster(ctx: CanvasRenderingContext2D, t: number): void {
  inkStroke(ctx, [{ x: 262, y: 176 }, { x: 262, y: 90 }], 5, '#8a5d38', 1, INK)
  inkStroke(ctx, [{ x: 334, y: 176 }, { x: 334, y: 90 }], 5, '#8a5d38', 1, INK)
  paintShape(ctx, roundRectPath(250, 64, 96, 80, 6), '#c9965f', 1.2, undefined, INK)
  const sway = Math.sin(t * 1.2) * 0.02
  ctx.save()
  ctx.translate(298, 70)
  ctx.rotate(sway)
  paintShape(ctx, roundRectPath(-38, 0, 76, 66, 3), '#fff7e6', 1.2, (c) => {
    c.fillStyle = '#e2725b'
    c.fillRect(-38, 0, 76, 14)
  }, INK)
  ctx.fillStyle = '#ffffff'
  ctx.font = '800 8px Nunito, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('MOUNTAIN', 0, 5)
  ctx.fillText('FESTIVAL', 0, 11.5)
  // Music notes and a little lake.
  ctx.fillStyle = '#5b8fd6'
  ctx.beginPath()
  ctx.ellipse(0, 52, 26, 6, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = INK
  for (const [nx, ny] of [[-16, 32], [6, 26], [20, 36]] as const) {
    ctx.beginPath()
    ctx.ellipse(nx, ny, 3, 2.2, -0.4, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillRect(nx + 2, ny - 10, 1.2, 10)
  }
  ctx.restore()
}

function stars(ctx: CanvasRenderingContext2D, t: number): void {
  ctx.fillStyle = '#fff6d8'
  for (let i = 0; i < 26; i++) {
    const x = (i * 97) % STORY_W
    const y = 8 + ((i * 53) % 90)
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + i)
    ctx.beginPath()
    ctx.arc(x, y, 1.2 + (i % 3) * 0.5, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  ctx.fillStyle = '#fff3c4'
  ctx.beginPath()
  ctx.arc(300, 34, 14, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#2c2f5a'
  ctx.beginPath()
  ctx.arc(306, 30, 12, 0, Math.PI * 2)
  ctx.fill()
}

const ART_MOOD: Record<BubbleMood, GoatMood> = {
  calm: 'peek',
  happy: 'happy',
  scared: 'nervous',
  giggly: 'laugh',
  wobbly: 'wobbly',
}

/** The goat's songbook, open on a rock: lines of song, one crossed out, a wobbly star at the top. */
function songbook(ctx: CanvasRenderingContext2D, t: number): void {
  paintShape(ctx, roundRectPath(262, 158, 76, 16, 6), '#9a9a8e', 1.2, undefined, INK)
  ctx.save()
  ctx.translate(300, 140)
  ctx.rotate(-0.05 + Math.sin(t * 0.8) * 0.01)
  paintShape(ctx, roundRectPath(-34, -18, 34, 36, 3), '#fff7e6', 1.2, undefined, INK)
  paintShape(ctx, roundRectPath(0, -18, 34, 36, 3), '#fff7e6', 1.2, undefined, INK)
  ctx.strokeStyle = '#8fa3c0'
  ctx.lineWidth = 1
  for (let i = 0; i < 4; i++) {
    const y = -6 + i * 7
    ctx.beginPath()
    ctx.moveTo(-29, y)
    ctx.lineTo(-5, y)
    ctx.moveTo(5, y)
    ctx.lineTo(i === 3 ? 14 : 29, y)
    ctx.stroke()
  }
  // One line scribbled out, and a wobbly star.
  ctx.strokeStyle = '#e2725b'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(4, 2)
  for (let x = 4; x <= 30; x += 4) ctx.lineTo(x, x % 8 === 0 ? -1 : 3)
  ctx.stroke()
  ctx.fillStyle = '#f2c14e'
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2
    const r = (i % 2 ? 2.6 : 6) * (1 + Math.sin(t * 3 + i) * 0.06)
    ctx.lineTo(-17 + Math.cos(a) * r, -12 + Math.sin(a) * r)
  }
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

/** Marmots by the fire, listening: one munching, one clapping, one napping, at these x positions. */
function marmots(ctx: CanvasRenderingContext2D, t: number, at: readonly number[]): void {
  const doing: ('munching' | 'napping' | 'cheering')[] = ['munching', 'cheering', 'napping']
  at.forEach((x, i) => {
    ctx.save()
    ctx.translate(x, 178)
    ctx.scale(1.5, 1.5)
    drawCritter(ctx, 'marmot', doing[i % doing.length], t + x, -1)
    ctx.restore()
  })
}

/** Little music notes drifting up from the goat (part two: the new song, hummed). */
function notes(ctx: CanvasRenderingContext2D, t: number): void {
  ctx.fillStyle = INK
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.35 + i / 3) % 1
    const x = 214 + i * 12 + Math.sin(t * 2 + i) * 4
    const y = 146 - p * 60
    ctx.globalAlpha = 1 - p
    ctx.beginPath()
    ctx.ellipse(x, y, 3, 2.2, -0.4, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillRect(x + 2, y - 10, 1.2, 10)
  }
  ctx.globalAlpha = 1
}

export function drawStoryScene(ctx: CanvasRenderingContext2D, o: StorySceneOpts): void {
  const night = o.chapter === 'c4' || o.chapter === 'c7'
  sky(ctx, night)
  if (night) stars(ctx, o.t)
  fire(ctx, 150, 176, o.t)

  // Her, sitting by the fire.
  ctx.save()
  ctx.translate(86, 176)
  ctx.scale(1.25, 1.25)
  drawClimber(ctx, { look: o.look, pose: sit(o.t), expression: 'happy', facing: 1, t: o.t })
  ctx.restore()

  // The goat: in the backpack set down beside her (or, after Sky Lake, on its own hooves).
  const goat = { mood: ART_MOOD[o.mood], t: o.t, inBackpack: !o.goatOut, earFlap: 0 }
  ctx.save()
  ctx.translate(196, 178)
  ctx.scale(1.9, 1.9)
  if (o.goatOut) drawGoat(ctx, { ...goat, facing: -1 })
  else drawPackWithGoat(ctx, o.look, { ...goat, facing: -1 })
  ctx.restore()

  if (o.chapter === 'c1') poster(ctx, o.t)
  else if (o.chapter === 'c2') {
    // Three marmots by the fire, listening (one munching, one napping, one clapping).
    marmots(ctx, o.t, [266, 300, 334])
  } else if (o.chapter === 'c5') songbook(ctx, o.t)
  else if (o.chapter === 'c6') {
    // The marmots are back, humming along with the unfinished middle.
    marmots(ctx, o.t, [266, 300, 334])
    notes(ctx, o.t)
  } else if (o.chapter === 'c7') {
    // Campfire Night: two marmots and Fern round the fire, the song drifting up.
    marmots(ctx, o.t, [252, 284])
    ctx.save()
    ctx.translate(330, 150)
    ctx.scale(0.42, 0.42)
    drawHelper(ctx, 'desk', 'smile', o.t)
    ctx.restore()
    notes(ctx, o.t)
  } else if (o.chapter === 'c3') {
    // Fern at the festival desk by the lake.
    ctx.fillStyle = '#7db3df'
    ctx.beginPath()
    ctx.ellipse(300, 172, 80, 10, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.save()
    ctx.translate(300, 150)
    ctx.scale(0.42, 0.42)
    drawHelper(ctx, 'desk', 'smile', o.t)
    ctx.restore()
    paintShape(ctx, roundRectPath(254, 148, 92, 28, 4), '#a87448', 1.2, (c) => {
      c.fillStyle = '#c08a58'
      c.fillRect(254, 148, 92, 5)
    }, INK)
  }
}
