/**
 * The helpers' sketch maps (courage update, part 3), drawn like pencil on paper:
 * - `mistSketch`: the misty stretch of a pitch from its camp to the camp above, every ledge and hold
 *   where it really is (from the level data), with the way up as a dotted line and numbered steps
 *   matching the words beside it.
 * (No ctx.roundRect: iPadOS 15 doesn't have it; rig.roundRectPath instead.)
 * - `trailSketch`: the moved trail. The old path to the pitch, blocked by a fallen tree, and the new one
 *   round by the waterfall, past the blue flags and up the wooden steps.
 */
import { fitBox, sizeCanvas, type Box } from '../../app/context'
import { mistCovers, mistTop, type MistSection } from '../../content/helpers'
import type { Level, LevelElement } from '../../game/types'
import { LEDGE_H } from '../../game/types'
import { roundRectPath } from '../../game/art/rig'

const PAPER = '#fbf3df'
const PENCIL = '#5a4636'
const ROUTE = '#e2725b'

function paper(ctx: CanvasRenderingContext2D, box: Box): void {
  ctx.fillStyle = PAPER
  ctx.fillRect(box.minX - 400, box.minY - 400, box.maxX - box.minX + 800, box.maxY - box.minY + 800)
  ctx.strokeStyle = 'rgba(90, 70, 54, 0.09)'
  ctx.lineWidth = 1
  for (let x = Math.floor(box.minX / 24) * 24 - 240; x < box.maxX + 240; x += 24) {
    ctx.beginPath()
    ctx.moveTo(x, box.minY - 240)
    ctx.lineTo(x, box.maxY + 240)
    ctx.stroke()
  }
  for (let y = Math.floor(box.minY / 24) * 24 - 240; y < box.maxY + 240; y += 24) {
    ctx.beginPath()
    ctx.moveTo(box.minX - 240, y)
    ctx.lineTo(box.maxX + 240, y)
    ctx.stroke()
  }
}

/** Where she stands or hangs on an element (sketch coordinates: x right, y down = −altitude). */
function spot(el: LevelElement): { x: number; y: number } {
  return el.kind === 'ledge' ? { x: el.standX ?? el.x + el.w / 2, y: -el.y } : { x: el.x, y: -el.y }
}

export function mistSketch(canvas: HTMLCanvasElement, level: Level, section: MistSection): void {
  const size = sizeCanvas(canvas)
  const ctx = canvas.getContext('2d')
  if (!size || !ctx) return
  const camp = level.elements.find((e) => e.id === section.belowCamp)
  const top = mistTop(level, section)
  const chain = [camp, ...mistCovers(level, section), top].filter((e): e is LevelElement => !!e)
  const box: Box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
  for (const el of chain) {
    const x0 = el.kind === 'ledge' ? el.x : el.x - 14
    const x1 = el.kind === 'ledge' ? el.x + el.w : el.x + 14
    box.minX = Math.min(box.minX, x0 - 20)
    box.maxX = Math.max(box.maxX, x1 + 20)
    box.minY = Math.min(box.minY, -el.y - 60)
    box.maxY = Math.max(box.maxY, -el.y + LEDGE_H + 16)
  }
  fitBox(ctx, size, box, 0.05)
  paper(ctx, box)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // The rock: every ledge and hold on the way.
  for (const el of chain) {
    ctx.strokeStyle = PENCIL
    ctx.lineWidth = 3
    if (el.kind === 'ledge') {
      ctx.fillStyle = el.camp ? '#e7d3b0' : '#efe2c6'
      const shape = roundRectPath(el.x, -el.y, el.w, Math.min(LEDGE_H, el.h ?? LEDGE_H), 8)
      ctx.fill(shape)
      ctx.stroke(shape)
      if (el.camp) {
        // A little tent.
        const cx = el.x + el.w * 0.25
        ctx.fillStyle = '#e2725b'
        ctx.beginPath()
        ctx.moveTo(cx - 14, -el.y)
        ctx.lineTo(cx, -el.y - 22)
        ctx.lineTo(cx + 14, -el.y)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
      }
    } else {
      ctx.fillStyle = '#f2c14e'
      ctx.beginPath()
      ctx.arc(el.x, -el.y, 10, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    }
  }

  // The way up: a dotted line, step numbers along it.
  ctx.strokeStyle = ROUTE
  ctx.lineWidth = 4
  ctx.setLineDash([2, 9])
  for (let i = 0; i + 1 < chain.length; i++) {
    const a = spot(chain[i])
    const b = spot(chain[i + 1])
    const lift = chain[i + 1].kind === 'ledge' ? -30 : 0
    ctx.beginPath()
    ctx.moveTo(a.x, a.y - 30)
    ctx.quadraticCurveTo((a.x + b.x) / 2, Math.min(a.y, b.y) - 70, b.x, b.y + lift)
    ctx.stroke()
  }
  ctx.setLineDash([])
  ctx.font = 'bold 22px Nunito, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 0; i + 1 < chain.length; i++) {
    const a = spot(chain[i])
    const b = spot(chain[i + 1])
    const mx = (a.x + b.x) / 2
    const my = Math.min(a.y, b.y) - 52
    ctx.fillStyle = ROUTE
    ctx.beginPath()
    ctx.arc(mx, my, 15, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.fillText(String(i + 1), mx, my + 1)
  }
}

export function trailSketch(canvas: HTMLCanvasElement, pitchNumber: number): void {
  const size = sizeCanvas(canvas)
  const ctx = canvas.getContext('2d')
  if (!size || !ctx) return
  const box: Box = { minX: 0, minY: 0, maxX: 320, maxY: 220 }
  fitBox(ctx, size, box, 0.04)
  paper(ctx, box)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  // Camp at the bottom, the pitch's flag at the top.
  ctx.fillStyle = '#e2725b'
  ctx.strokeStyle = PENCIL
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(140, 205)
  ctx.lineTo(160, 178)
  ctx.lineTo(180, 205)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(160, 40)
  ctx.lineTo(160, 12)
  ctx.stroke()
  ctx.fillStyle = '#f2c14e'
  ctx.beginPath()
  ctx.moveTo(160, 12)
  ctx.lineTo(184, 19)
  ctx.lineTo(160, 26)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = PENCIL
  ctx.font = 'bold 18px Nunito, system-ui, sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(pitchNumber), 188, 20)

  // The old trail, straight up, faint, blocked by a fallen tree.
  ctx.strokeStyle = 'rgba(90, 70, 54, 0.35)'
  ctx.lineWidth = 3
  ctx.setLineDash([4, 8])
  ctx.beginPath()
  ctx.moveTo(160, 172)
  ctx.lineTo(160, 46)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.strokeStyle = PENCIL
  ctx.fillStyle = '#a87448'
  ctx.lineWidth = 2.5
  const log = roundRectPath(126, 104, 70, 12, 6)
  ctx.fill(log)
  ctx.stroke(log)
  ctx.fillStyle = '#7fa65a'
  ctx.beginPath()
  ctx.arc(200, 108, 13, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  // The waterfall on the left.
  ctx.strokeStyle = '#5b8fd6'
  ctx.lineWidth = 3
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.moveTo(52 + i * 8, 50)
    ctx.bezierCurveTo(46 + i * 8, 90, 60 + i * 8, 120, 52 + i * 8, 160)
    ctx.stroke()
  }

  // The new trail: round by the waterfall, past blue flags, up the steps.
  ctx.strokeStyle = ROUTE
  ctx.lineWidth = 4
  ctx.setLineDash([2, 9])
  ctx.beginPath()
  ctx.moveTo(156, 172)
  ctx.bezierCurveTo(110, 168, 88, 150, 92, 112)
  ctx.bezierCurveTo(96, 70, 120, 50, 154, 44)
  ctx.stroke()
  ctx.setLineDash([])
  for (const [fx, fy] of [[104, 150], [90, 110], [112, 66]] as const) {
    ctx.strokeStyle = PENCIL
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(fx, fy)
    ctx.lineTo(fx, fy - 18)
    ctx.stroke()
    ctx.fillStyle = '#5b8fd6'
    ctx.beginPath()
    ctx.moveTo(fx, fy - 18)
    ctx.lineTo(fx + 12, fy - 14)
    ctx.lineTo(fx, fy - 10)
    ctx.closePath()
    ctx.fill()
  }
  // Wooden steps near the top.
  ctx.strokeStyle = '#a87448'
  ctx.lineWidth = 3
  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    ctx.moveTo(126 + i * 7, 60 - i * 4)
    ctx.lineTo(140 + i * 7, 58 - i * 4)
    ctx.stroke()
  }
}
