/**
 * Windy ledges, drawn (courage update, part 2; content/windyLedges.ts). Gusts come and go on a slow,
 * friendly rhythm (COURAGE.windyPeriod / windyGust) on the real-time clock: air streaks and a few
 * leaves sweep across the ledge while one blows, and `strength()` tells the climber how far to lean.
 * Visual only: nothing here is read by physics, the preview or the validator.
 *
 * `calm(id)` (after a whole breath with the circle) eases that ledge's gusts away over two seconds,
 * and they stay settled for the rest of the climb.
 */
import { COURAGE } from '../tuning'
import type { Camera } from '../camera'
import type { Ledge, Level } from '../types'
import { smoothstep, View } from './effects'

const STREAKS = 7
const LEAVES = 4
const CALM_EASE = 2

interface WindyLedge {
  ledge: Ledge
  /** A per-ledge offset so two windy ledges never gust together. */
  offset: number
  calmAt: number | null
}

export class WindyLedges {
  private readonly ledges: WindyLedge[]
  private readonly view = new View()

  constructor(level: Level, ids: readonly string[]) {
    this.ledges = ids
      .map((id) => level.elements.find((e) => e.id === id))
      .filter((e): e is Ledge => !!e && e.kind === 'ledge')
      .map((ledge, i) => ({ ledge, offset: i * 1.7 + 0.6, calmAt: null }))
  }

  get count(): number {
    return this.ledges.length
  }

  has(id: string): boolean {
    return this.ledges.some((w) => w.ledge.id === id)
  }

  isCalm(id: string): boolean {
    return this.ledges.some((w) => w.ledge.id === id && w.calmAt !== null)
  }

  /** Settle this ledge's gusts (from real-time `t`, seconds). */
  calm(id: string, t: number): void {
    for (const w of this.ledges) if (w.ledge.id === id && w.calmAt === null) w.calmAt = t
  }

  /** 0..1: how hard it is gusting on this ledge at real-time `t` (0 when calm or not windy). */
  strength(id: string, t: number): number {
    const w = this.ledges.find((x) => x.ledge.id === id)
    return w ? this.amount(w, t) : 0
  }

  /** True while a gust is starting on this ledge (for a soft whoosh once per gust). */
  gustStarting(id: string, t: number, dt: number): boolean {
    const w = this.ledges.find((x) => x.ledge.id === id)
    if (!w || w.calmAt !== null) return false
    const p = this.phase(w, t)
    return p >= 0 && p < dt
  }

  private phase(w: WindyLedge, t: number): number {
    const period = COURAGE.windyPeriod
    return (((t + w.offset) % period) + period) % period
  }

  private amount(w: WindyLedge, t: number): number {
    const p = this.phase(w, t)
    const g = COURAGE.windyGust
    let a = p < g ? smoothstep(p / 0.45) * (1 - smoothstep((p - (g - 0.6)) / 0.6)) : 0
    if (w.calmAt !== null) a *= 1 - smoothstep((t - w.calmAt) / CALM_EASE)
    return a
  }

  /** Air streaks and leaves across each windy ledge on screen (in front of the climber). */
  draw(ctx: CanvasRenderingContext2D, camera: Camera, t: number): void {
    if (!this.ledges.length) return
    const v = this.view.from(camera)
    let drawn = false
    for (const w of this.ledges) {
      const a = this.amount(w, t)
      if (a <= 0.01) continue
      const l = w.ledge
      // Off screen: skip.
      if (l.y + 140 < v.bottom || l.y - 30 > v.top) continue
      if (!drawn) {
        v.applyWorld(ctx)
        ctx.lineCap = 'round'
        drawn = true
      }
      const p = this.phase(w, t)
      const x0 = l.x - 50
      const span = l.w + 100
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.55 * a})`
      ctx.lineWidth = 2.2
      for (let i = 0; i < STREAKS; i++) {
        const k = ((p * 0.9 + i / STREAKS) % 1 + 1) % 1
        const sx = x0 + k * span
        const sy = -(l.y + 12 + ((i * 37) % 70))
        const len = 22 + ((i * 13) % 18)
        ctx.beginPath()
        ctx.moveTo(sx, sy)
        ctx.quadraticCurveTo(sx + len * 0.5, sy - 4, sx + len, sy)
        ctx.stroke()
      }
      for (let i = 0; i < LEAVES; i++) {
        const k = ((p * 0.7 + i / LEAVES + 0.13) % 1 + 1) % 1
        const lx = x0 + k * span
        const ly = -(l.y + 20 + ((i * 29) % 60) + Math.sin((t + i) * 5) * 6)
        ctx.save()
        ctx.translate(lx, ly)
        ctx.rotate((t * 4 + i) % (Math.PI * 2))
        ctx.globalAlpha = 0.85 * a
        ctx.fillStyle = i % 2 ? '#9cc56b' : '#e7a64f'
        ctx.beginPath()
        ctx.ellipse(0, 0, 4.2, 2.1, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    }
    ctx.globalAlpha = 1
  }
}
