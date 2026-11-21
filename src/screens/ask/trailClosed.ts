/**
 * The moved trail (courage update, part 3): until she has asked at the camp desk where it went, the
 * pitch whose trail moved shows this card instead of the climb. A wooden "Trail closed" sign across
 * the path, a fallen tree behind it, and one big way on: Ask at the camp desk. Nothing is lost: the
 * pitch, its runs and its stones are all there once she knows the new way.
 */
import { animate, fitBox, sizeCanvas } from '../../app/context'
import { TRAIL_COPY } from '../../content/courage'
import { fill } from '../../content/copy'
import { inkStroke, paintShape, roundRectPath } from '../../game/art/rig'
import { modal, type OverlayHandle } from '../../ui/components'
import { h } from '../../ui/dom'

const INK = '#4a3328'

function drawSign(ctx: CanvasRenderingContext2D, t: number): void {
  const w = 1.6
  // Ground, the fallen tree behind, then the sign on two posts.
  ctx.fillStyle = '#cfe3b4'
  ctx.fillRect(-200, 40, 400, 60)
  paintShape(ctx, roundRectPath(-120, 6, 240, 22, 11), '#a87448', w, (c) => {
    c.fillStyle = '#8a5d38'
    c.fillRect(-120, 18, 240, 10)
  }, INK)
  for (const [x, y, r] of [[112, -6, 26], [134, 12, 20], [96, 20, 18]] as const) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fillStyle = '#7fa65a'
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.lineWidth = w
    ctx.stroke()
  }
  inkStroke(ctx, [{ x: -60, y: 44 }, { x: -60, y: -30 }], 8, '#8a5d38', w, INK)
  inkStroke(ctx, [{ x: 60, y: 44 }, { x: 60, y: -30 }], 8, '#8a5d38', w, INK)
  const sway = Math.sin(t * 1.4) * 0.015
  ctx.save()
  ctx.rotate(sway)
  paintShape(ctx, roundRectPath(-88, -62, 176, 46, 8), '#e9c48e', w, (c) => {
    c.fillStyle = '#d9ad72'
    c.fillRect(-88, -30, 176, 14)
  }, INK)
  ctx.fillStyle = '#7a3a2a'
  ctx.font = '800 22px Nunito, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(TRAIL_COPY.sign, 0, -39)
  ctx.restore()
}

export function trailClosedCard(opts: { pitchNumber: number; onAsk: () => void; onCamp: () => void }): OverlayHandle {
  const c = TRAIL_COPY
  const canvas = h('canvas', { class: 'trail-closed__art', role: 'img', 'aria-label': c.label })
  const loop = animate(
    canvas,
    (t) => {
      const size = sizeCanvas(canvas)
      const ctx = canvas.getContext('2d')
      if (!size || !ctx) return
      fitBox(ctx, size, { minX: -150, minY: -80, maxX: 160, maxY: 60 }, 0.02)
      drawSign(ctx, t)
    },
    { fps: 24 },
  )
  return modal({
    title: c.title,
    art: canvas,
    body: [h('p', { class: 'trail-closed__text' }, fill(c.text, { n: String(opts.pitchNumber) }))],
    dismissible: false,
    class: 'trail-closed',
    actions: [
      { label: c.camp, variant: 'secondary', icon: 'tent', onClick: opts.onCamp },
      { label: c.ask, variant: 'primary', icon: 'question', onClick: opts.onAsk },
    ],
    onClose: () => loop.stop(),
  })
}
