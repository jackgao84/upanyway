/**
 * The Mountain Festival's stage (courage update, part 6), drawn in code: an evening by Sky-blue water,
 * lanterns on a string, a little wooden stage where she stands with her drum and her goat stands beside
 * her, out of the backpack she's wearing, to sing (the one place it leaves the pack before Sky Lake:
 * Decision 98), and the other goats of the mountain watching from the grass. They sway to the beat and stomp their hooves at
 * the end. They never laugh: their faces are kind, curious or happy, and that's all.
 *
 * FEST_W × FEST_H, y-down. The audience goats are drawn once into small tinted sprites (one canvas per
 * look) and only moved each frame.
 */
import type { ClimberLook } from '../../storage/schema'
import { makeCanvas } from '../render/effects'
import { drawClimber } from './climber'
import { drawGoat, type GoatMood } from './goat'
import { idle } from './poses'
import { aimArm, inkStroke, paintShape, roundRectPath } from './rig'

export const FEST_W = 400
export const FEST_H = 250

const INK = '#4a3328'

export interface FestivalFrame {
  t: number
  look: ClimberLook
  /** 'waiting' before the song, 'singing' during it, 'done' after (the audience stomps). */
  phase: 'waiting' | 'singing' | 'done'
  /** 0..1 while a note is sounding (the goat's mouth, the notes in the air). */
  note: number
  /** Seconds since her last drum tap (her arm swings down). */
  sinceTap: number
  /** 0..1 within the current beat (the audience sways on it). */
  beatPhase: number
}

interface Fan {
  x: number
  y: number
  scale: number
  facing: 1 | -1
  tint: string
  mood: GoatMood
  seed: number
}

const FANS: readonly Fan[] = [
  { x: 40, y: 236, scale: 1.5, facing: 1, tint: '#c8a27a', mood: 'happy', seed: 0.1 },
  { x: 86, y: 242, scale: 1.65, facing: 1, tint: '#9a8f86', mood: 'curious', seed: 0.5 },
  { x: 132, y: 238, scale: 1.45, facing: 1, tint: '#e6d2b5', mood: 'happy', seed: 0.8 },
  { x: 20, y: 212, scale: 1.1, facing: 1, tint: '#7d6b5e', mood: 'curious', seed: 0.3 },
  { x: 66, y: 214, scale: 1.15, facing: 1, tint: '#f1e6d2', mood: 'happy', seed: 0.65 },
  { x: 110, y: 210, scale: 1.05, facing: 1, tint: '#b89c86', mood: 'peek', seed: 0.9 },
]

const SPRITE = 72
const SPRITE_SCALE = 2

export interface FestivalArtOptions {
  /** Campfire Night: a night sky with a moon and stars, a log to stand on and a fire by the audience. */
  night?: boolean
  /**
   * Draws the singing goat in place of the festival's goat on its own hooves (Campfire Night: it sings
   * from the backpack set down beside her, as everywhere at camp before Sky Lake; campfireSinger.ts).
   * Called with the context already moved to where the goat stands.
   */
  singer?: (ctx: CanvasRenderingContext2D, mood: GoatMood, t: number) => void
}

/** Where Campfire Night's fire burns (between the audience and the log). */
const FIRE = { x: 172, y: 214 }

export class FestivalArt {
  private readonly sprites = new Map<string, HTMLCanvasElement>()
  private readonly night: boolean
  private readonly singer: FestivalArtOptions['singer']

  constructor(opts: FestivalArtOptions = {}) {
    this.night = Boolean(opts.night)
    this.singer = opts.singer
  }

  /** One audience goat, drawn once and tinted with its fleece colour. */
  private sprite(fan: Fan): HTMLCanvasElement {
    const key = `${fan.tint}:${fan.mood}`
    let c = this.sprites.get(key)
    if (c) return c
    c = makeCanvas(SPRITE, SPRITE)
    const g = c.getContext('2d')
    if (g) {
      g.translate(SPRITE / 2, SPRITE - 6)
      g.scale(SPRITE_SCALE, SPRITE_SCALE)
      drawGoat(g, { mood: fan.mood, t: 0.4, inBackpack: false, facing: 1 })
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.globalCompositeOperation = 'source-atop'
      g.globalAlpha = 0.42
      g.fillStyle = fan.tint
      g.fillRect(0, 0, SPRITE, SPRITE)
    }
    this.sprites.set(key, c)
    return c
  }

  /** Everything that never moves: the sky, the hills, the lake, the lanterns and the stage. */
  drawBackdrop(ctx: CanvasRenderingContext2D): void {
    // Evening sky (Campfire Night: night, a moon and stars), far hills, the lake.
    const n = this.night
    const sky = ctx.createLinearGradient(0, 0, 0, FEST_H)
    sky.addColorStop(0, n ? '#1c2447' : '#6f6aa8')
    sky.addColorStop(0.55, n ? '#36406e' : '#f2b48c')
    sky.addColorStop(1, n ? '#4a4f78' : '#f7d9a8')
    ctx.fillStyle = sky
    ctx.fillRect(-400, 0, FEST_W + 800, FEST_H)
    if (n) {
      ctx.fillStyle = '#fff6d8'
      for (let i = 0; i < 26; i++) {
        const x = ((i * 97) % (FEST_W + 120)) - 60
        const y = 6 + ((i * 53) % 70)
        ctx.globalAlpha = 0.45 + ((i * 37) % 50) / 100
        ctx.fillRect(x, y, 1.6, 1.6)
      }
      ctx.globalAlpha = 1
      const moon = new Path2D()
      moon.arc(336, 42, 14, 0, Math.PI * 2)
      paintShape(ctx, moon, '#fbf1c8', 1, (c) => {
        c.fillStyle = '#efe0a8'
        c.beginPath()
        c.arc(331, 39, 3, 0, Math.PI * 2)
        c.arc(340, 48, 2, 0, Math.PI * 2)
        c.fill()
      }, INK)
    }
    ctx.fillStyle = n ? '#2c3558' : '#8d86b8'
    ctx.beginPath()
    ctx.moveTo(-400, 150)
    ctx.lineTo(60, 90)
    ctx.lineTo(150, 130)
    ctx.lineTo(260, 70)
    ctx.lineTo(FEST_W + 400, 140)
    ctx.lineTo(FEST_W + 400, FEST_H)
    ctx.lineTo(-400, FEST_H)
    ctx.fill()
    ctx.fillStyle = n ? '#3b5a80' : '#7db3df'
    ctx.fillRect(-400, 150, FEST_W + 800, 30)
    ctx.fillStyle = n ? '#4e6a48' : '#9fcb7a'
    ctx.fillRect(-400, 176, FEST_W + 800, FEST_H)

    // Lanterns on a string.
    ctx.strokeStyle = '#4a3328'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(-20, 18)
    ctx.quadraticCurveTo(FEST_W / 2, 64, FEST_W + 20, 18)
    ctx.stroke()
    const colors = ['#f2c14e', '#e2725b', '#4fb3a9', '#a98fd8']
    for (let i = 1; i < 10; i++) {
      const x = (i / 10) * FEST_W
      const y = 18 + Math.sin((i / 10) * Math.PI) * 30
      paintShape(ctx, roundRectPath(x - 6, y, 12, 14, 5), colors[i % colors.length], 1, undefined, INK)
    }

    if (n) {
      // A long log to stand on, and the ring of stones round the fire.
      paintShape(ctx, roundRectPath(206, 168, 178, 18, 9), '#7a5236', 1.4, (c) => {
        c.strokeStyle = '#5e3d27'
        c.lineWidth = 1
        for (let x = 226; x < 380; x += 34) {
          c.beginPath()
          c.moveTo(x, 172)
          c.lineTo(x + 12, 182)
          c.stroke()
        }
      }, INK)
      for (let i = 0; i < 6; i++) paintShape(ctx, roundRectPath(FIRE.x - 26 + i * 9, FIRE.y + 1, 9, 7, 3), '#9a948c', 1, undefined, INK)
      return
    }
    // The stage.
    paintShape(ctx, roundRectPath(200, 168, 190, 22, 6), '#c08a58', 1.4, (c) => {
      c.fillStyle = '#a87448'
      c.fillRect(200, 182, 190, 10)
    }, INK)
    inkStroke(ctx, [{ x: 212, y: 190 }, { x: 212, y: 214 }], 6, '#8a5d38', 1, INK)
    inkStroke(ctx, [{ x: 378, y: 190 }, { x: 378, y: 214 }], 6, '#8a5d38', 1, INK)
  }

  /** Campfire Night's fire: flames that flicker, and a warm glow round them. */
  private drawFire(ctx: CanvasRenderingContext2D, t: number): void {
    const glow = ctx.createRadialGradient(FIRE.x, FIRE.y, 4, FIRE.x, FIRE.y, 90)
    glow.addColorStop(0, 'rgba(255, 196, 110, 0.42)')
    glow.addColorStop(1, 'rgba(255, 196, 110, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(FIRE.x - 90, FIRE.y - 90, 180, 180)
    const flames: [string, number, number][] = [['#e2725b', 1, 0], ['#f2a43e', 0.75, 1.7], ['#fbe08a', 0.45, 3.1]]
    for (const [color, size, seed] of flames) {
      const h = (20 + Math.sin(t * 9 + seed) * 4) * size
      const w = 13 * size
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(FIRE.x - w, FIRE.y + 4)
      ctx.quadraticCurveTo(FIRE.x - w * 0.8, FIRE.y - h * 0.6, FIRE.x + Math.sin(t * 6 + seed) * 3, FIRE.y - h)
      ctx.quadraticCurveTo(FIRE.x + w * 0.8, FIRE.y - h * 0.6, FIRE.x + w, FIRE.y + 4)
      ctx.closePath()
      ctx.fill()
    }
  }

  /** What moves: her and her drum, the goat, the notes, the audience. Over drawBackdrop's picture. */
  draw(ctx: CanvasRenderingContext2D, f: FestivalFrame): void {
    if (this.night) this.drawFire(ctx, f.t)
    // Her, with a drum in front; her near arm swings down on each tap.
    ctx.save()
    ctx.translate(250, 168)
    ctx.scale(1.55, 1.55)
    let pose = idle(f.t)
    const swing = f.sinceTap < 0.18 ? 1 - f.sinceTap / 0.18 : 0
    pose = aimArm(pose, 'R', { x: 10, y: -16 + swing * 6 }, 1, 1.4)
    drawClimber(ctx, { look: f.look, pose, expression: f.phase === 'waiting' ? 'scared-but-going' : 'happy', facing: 1, t: f.t })
    // The drum.
    paintShape(ctx, roundRectPath(5, -14, 14, 12, 3), '#e2725b', 0.8, (c) => {
      c.fillStyle = '#fff4dc'
      c.fillRect(5, -14, 14, 3)
    }, INK)
    ctx.restore()

    // The goat, out of the backpack on her back and on its own hooves, singing beside her drum (the festival is
    // the one place before Sky Lake it does: the owner's choice; Decision 98).
    const mood: GoatMood = f.phase === 'waiting' ? 'wobbly' : f.phase === 'done' ? 'happy' : f.note > 0.05 ? 'wheee' : 'happy'
    ctx.save()
    ctx.translate(318, 170)
    ctx.scale(2.2, 2.2)
    if (this.singer) this.singer(ctx, mood, f.t)
    else drawGoat(ctx, { mood, t: f.t, inBackpack: false, earFlap: 0, facing: -1 })
    ctx.restore()

    // Notes floating up while it sings.
    if (f.phase === 'singing') {
      ctx.fillStyle = INK
      for (let i = 0; i < 3; i++) {
        const k = (f.t * 0.6 + i / 3) % 1
        const x = 300 - k * 30 + Math.sin((f.t + i) * 3) * 6
        const y = 120 - k * 70
        ctx.globalAlpha = (1 - k) * (0.4 + 0.6 * f.note)
        ctx.beginPath()
        ctx.ellipse(x, y, 4, 3, -0.4, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillRect(x + 3, y - 13, 1.6, 13)
      }
      ctx.globalAlpha = 1
    }

    // The audience: swaying on the beat, stomping at the end.
    const sway = Math.sin(f.beatPhase * Math.PI * 2)
    for (const fan of FANS) {
      const s = this.sprite(fan)
      const stomp = f.phase === 'done' ? Math.abs(Math.sin(f.t * 9 + fan.seed * 6)) * 4 : 0
      const lean = f.phase === 'singing' ? sway * 0.05 : 0
      const w = (SPRITE / SPRITE_SCALE) * fan.scale
      ctx.save()
      ctx.translate(fan.x, fan.y - stomp)
      ctx.rotate(lean)
      ctx.drawImage(s, -w / 2, -w + 3 * fan.scale, w, w)
      ctx.restore()
    }
  }

  destroy(): void {
    for (const c of this.sprites.values()) {
      c.width = 0
      c.height = 0
    }
    this.sprites.clear()
  }
}
