/**
 * The scrappy sign (#/sign; v6, the improvement list). She draws a sign for camp with her finger for
 * about a minute (a ring that slowly empties; never numbers, never "hurry"). There is no undo and no
 * clear: when the ring empties, or she taps "Hang it up", the drawing is hung exactly as drawn, as a
 * small JPEG in the save (model/signs.ts). She can't take it down or redraw it. The signs at camp show
 * underneath, newest first.
 *
 * "Hang it up" comes once she has drawn a line, so an untouched page never hangs by accident; when the
 * ring empties with nothing drawn, the page waits for her. Test mode keeps signs in memory only.
 * Camp, not climbing: none of this uses the day's climbing time.
 */
import './sign/sign.css'
import { goatAvatar, now, save, update } from '../app/context'
import type { Screen } from '../app/router'
import { SIGN_COPY } from '../content/courage'
import { SIGN_GOAT } from '../content/goatStory'
import { COURAGE } from '../game/tuning'
import { typeset } from '../model/goatVoice'
import { fitSignImage, hangSign, hungSigns } from '../model/signs'
import { button, screenLayout } from '../ui/components'
import { h } from '../ui/dom'
import { goatBubble } from '../ui/goatBubble'

const c = SIGN_COPY

/** The drawing's size in canvas pixels, and the hung picture's (small, to keep the save light). */
const DRAW_W = 960
const DRAW_H = 600
const HUNG_W = 320
const HUNG_H = 200
const PAPER = '#fffaf0'
const INKS = ['#4a3328', '#e2725b', '#4fb3a9', '#f2c14e', '#7d6bc2'] as const

/** The signs at camp, newest first. */
export function signBoard(): HTMLElement {
  const signs = [...hungSigns(save())].reverse()
  return h(
    'section',
    { class: 'sign-board' },
    h('h2', { class: 'sign-board__title' }, c.boardTitle),
    signs.length
      ? h('ul', { class: 'sign-board__list' }, ...signs.map((s) => h('li', { class: 'sign-board__item' }, h('img', { src: s.image, alt: c.signLabel, class: 'sign-board__img' }))))
      : h('p', { class: 'sign-board__empty' }, c.boardEmpty),
  )
}

export const signScreen: Screen = (root, ctx) => {
  const d = save()
  const goatName = d.profile.goatName || 'Goat'
  const bubble = goatBubble({ avatar: () => goatAvatar(d.profile.look), name: goatName })
  bubble.say(typeset(SIGN_GOAT.before), { mood: 'happy', durationMs: 0 })

  const canvas = h('canvas', { class: 'sign__canvas', width: DRAW_W, height: DRAW_H, role: 'img', 'aria-label': c.canvasLabel }) as HTMLCanvasElement
  const g = canvas.getContext('2d')
  if (g) {
    g.fillStyle = PAPER
    g.fillRect(0, 0, DRAW_W, DRAW_H)
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.lineWidth = 14
  }
  let ink: string = INKS[0]
  let drew = false
  let hung = false
  let last: { x: number; y: number } | null = null
  const at = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * DRAW_W, y: ((e.clientY - r.top) / r.height) * DRAW_H }
  }
  const dot = (p: { x: number; y: number }) => {
    if (!g) return
    g.fillStyle = ink
    g.beginPath()
    g.arc(p.x, p.y, 7, 0, Math.PI * 2)
    g.fill()
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (hung) return
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    last = at(e)
    dot(last)
    if (!drew) {
      drew = true
      hangBtn.disabled = false
    }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!last || hung || !g) return
    const p = at(e)
    g.strokeStyle = ink
    g.beginPath()
    g.moveTo(last.x, last.y)
    g.lineTo(p.x, p.y)
    g.stroke()
    last = p
  })
  const lift = () => {
    last = null
  }
  canvas.addEventListener('pointerup', lift)
  canvas.addEventListener('pointercancel', lift)

  const swatches = h(
    'div',
    { class: 'sign__inks', role: 'group', 'aria-label': c.colours },
    ...INKS.map((color, i) => {
      const b = h('button', { type: 'button', class: 'sign__ink' + (i === 0 ? ' is-on' : ''), 'aria-label': c.colour(i + 1), 'aria-pressed': i === 0 ? 'true' : 'false', style: `--ink:${color}` }) as HTMLButtonElement
      b.addEventListener('click', () => {
        ink = color
        for (const o of swatches.querySelectorAll('.sign__ink')) {
          o.classList.toggle('is-on', o === b)
          o.setAttribute('aria-pressed', o === b ? 'true' : 'false')
        }
      })
      return b
    }),
  )

  // The ring: full at the start, empty after about a minute. No numbers.
  const ring = h('span', { class: 'sign__ring', role: 'img', 'aria-label': c.ringLabel })
  const started = performance.now()
  let raf = 0
  const tick = () => {
    const left = Math.max(0, 1 - (performance.now() - started) / (COURAGE.signSeconds * 1000))
    ring.style.setProperty('--left', String(left))
    if (left <= 0) {
      // Time's up: hang it as it is (if she drew anything; otherwise the page waits for her).
      if (drew && !hung) hangIt()
      return
    }
    if (!hung) raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)

  const hangBtn = button(c.hang, { variant: 'primary', size: 'big', icon: 'flag', onClick: () => hangIt() }) as HTMLButtonElement
  hangBtn.disabled = true

  const controls = h('div', { class: 'sign__controls' }, swatches, ring, hangBtn)
  const board = h('div', { class: 'sign__board' }, signBoard())

  function hangIt(): void {
    if (hung) return
    hung = true
    cancelAnimationFrame(raf)
    const small = document.createElement('canvas')
    small.width = HUNG_W
    small.height = HUNG_H
    const sg = small.getContext('2d')
    let image: string | null = null
    if (sg) {
      sg.fillStyle = PAPER
      sg.fillRect(0, 0, HUNG_W, HUNG_H)
      sg.drawImage(canvas, 0, 0, HUNG_W, HUNG_H)
      image = fitSignImage((q) => small.toDataURL('image/jpeg', q))
    }
    small.width = 0
    small.height = 0
    let ok = false
    if (image) {
      const pic = image
      update((draft) => {
        ok = hangSign(draft, pic, now()) !== null
      })
    }
    canvas.classList.add('is-hung')
    if (ok) bubble.say(typeset(SIGN_GOAT.after), { mood: 'happy', durationMs: 0 })
    controls.replaceChildren(
      h('h2', { class: 'sign__hung-title' }, ok ? c.hungTitle : c.cantHang),
      h(
        'div',
        { class: 'sign__buttons' },
        button(c.another, { variant: 'primary', size: 'big', icon: 'pencil', onClick: () => ctx.navigate('/sign', { replace: true }) }),
        button(c.camp, { variant: 'secondary', icon: 'tent', onClick: () => ctx.navigate('/camp') }),
      ),
    )
    board.replaceChildren(signBoard())
  }

  root.appendChild(
    screenLayout({
      class: 'sign',
      title: c.title,
      back: () => ctx.navigate('/camp'),
      backLabel: c.camp,
      body: [h('p', { class: 'sign__intro' }, c.intro), h('div', { class: 'sign__bubble' }, bubble.el), h('div', { class: 'sign__frame' }, canvas), controls, board],
    }),
  )

  return () => {
    cancelAnimationFrame(raf)
    bubble.destroy()
    canvas.width = 0
    canvas.height = 0
  }
}
