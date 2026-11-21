/**
 * Misty stretches (courage update, part 3; content/helpers.ts MIST_SECTIONS): soft cloud banks drawn
 * over the ledges and holds of a stretch she hasn't asked a helper about, so the way up "can't be read
 * from the ground". Drawn over the rock and under her (the renderer's 'ledges' slot), so she is always
 * in sight. Visual only: physics, the preview and the validator never see it.
 *
 * Once she lands somewhere inside a stretch on a climb, its mist thins (she found her own way in);
 * once she has asked, it is gone for good (the climb screen leaves it out).
 */
import { mistCovers, type MistSection } from '../../content/helpers'
import type { Camera } from '../camera'
import type { Level } from '../types'
import { softDot, View } from './effects'

interface Bank {
  section: MistSection
  ids: Set<string>
  x0: number
  x1: number
  y0: number
  y1: number
  /** Puff centres, local to the bank (seeded from the section, the same every time). */
  puffs: { x: number; y: number; r: number; phase: number }[]
  thinned: boolean
}

export class MistLayer {
  private readonly banks: Bank[]
  private readonly view = new View()
  private sprite: HTMLCanvasElement | null = null

  constructor(level: Level, sections: readonly MistSection[]) {
    this.banks = sections.map((section) => {
      const els = mistCovers(level, section)
      let x0 = Infinity
      let x1 = -Infinity
      let y0 = Infinity
      let y1 = -Infinity
      for (const el of els) {
        const left = el.kind === 'ledge' ? el.x : el.x - 18
        const right = el.kind === 'ledge' ? el.x + el.w : el.x + 18
        x0 = Math.min(x0, left - 46)
        x1 = Math.max(x1, right + 46)
        y0 = Math.min(y0, el.y - 50)
        y1 = Math.max(y1, el.y + 70)
      }
      const puffs: Bank['puffs'] = []
      let seed = 0
      for (const ch of section.id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0
      const rnd = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0
        return seed / 4294967296
      }
      for (let y = y0; y <= y1; y += 44) {
        for (let x = x0; x <= x1; x += 52) puffs.push({ x: x + rnd() * 26 - 13, y: y + rnd() * 22 - 11, r: 58 + rnd() * 26, phase: rnd() * 6.28 })
      }
      return { section, ids: new Set(els.map((e) => e.id)), x0, x1, y0, y1, puffs, thinned: false }
    })
  }

  get count(): number {
    return this.banks.length
  }

  /** She landed here: if it is inside a misty stretch, that mist thins for the rest of the climb. */
  landedOn(id: string): void {
    for (const b of this.banks) if (b.ids.has(id)) b.thinned = true
  }

  draw(ctx: CanvasRenderingContext2D, camera: Camera, t: number): void {
    if (!this.banks.length) return
    const v = this.view.from(camera)
    let sprite: HTMLCanvasElement | null = null
    for (const b of this.banks) {
      if (b.y1 + 60 < v.bottom || b.y0 - 60 > v.top) continue
      if (!sprite) {
        sprite = this.sprite ??= softDot(128, '#ffffff', 0.35)
        v.applyWorld(ctx)
      }
      const a = b.thinned ? 0.38 : 0.9
      for (const p of b.puffs) {
        const drift = Math.sin(t * 0.35 + p.phase) * 8
        ctx.globalAlpha = a
        ctx.drawImage(sprite, p.x + drift - p.r, -(p.y + Math.cos(t * 0.3 + p.phase) * 4) - p.r, p.r * 2, p.r * 2)
      }
    }
    ctx.globalAlpha = 1
  }

  destroy(): void {
    if (this.sprite) {
      this.sprite.width = 0
      this.sprite.height = 0
      this.sprite = null
    }
  }
}
