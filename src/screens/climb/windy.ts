/**
 * The windy-ledge card (courage update, part 2): when she stands on a windy ledge, a small card in the
 * HUD corner offers Breathe. The breathing circle then goes round (in 4 s, out 6 s) until she leaps,
 * taps Done or Close; after the first whole breath the gusts on that ledge settle. No timer, nothing to
 * fail, never in the way: like the nerves meter it fades while she aims and goes when she leaps.
 */
import './courage.css'
import { BREATH_WORDS, WINDY_COPY } from '../../content/courage'
import { breathGuide, type BreathGuide } from '../../ui/breathGuide'
import { button, iconButton } from '../../ui/components'
import { h } from '../../ui/dom'
import { icon } from '../../ui/icons'

export interface WindyCardOpts {
  /** "Breathe" tapped: the circle starts. */
  onBreathe?(): void
  /** A whole breath. */
  onBreath(n: number): void
  onClose?(): void
}

export interface WindyCard {
  el: HTMLElement
  setAiming(on: boolean): void
  close(): void
}

export function windyCard(opts: WindyCardOpts): WindyCard {
  const c = WINDY_COPY
  let open = true
  let guide: BreathGuide | null = null
  const note = h('p', { class: 'nerves__note' })
  const breatheBtn = button(c.breathe, { variant: 'secondary', icon: 'breath', class: 'windy__breathe', onClick: () => breathe() })
  const done = button(c.done, { variant: 'ghost', class: 'nerves__done', onClick: () => close() })
  done.hidden = true
  const el = h(
    'section',
    { class: 'windy', role: 'group', 'aria-label': c.label },
    iconButton('close', c.close, () => close(), { variant: 'ghost', class: 'windy__close' }),
    h('div', { class: 'nerves__top' }, h('span', { class: 'windy__icon', 'aria-hidden': 'true' }, icon('fog', 36)), h('span', { class: 'nerves__title' }, c.title)),
    h('div', { class: 'nerves__actions' }, breatheBtn),
    note,
    done,
  )

  function breathe(): void {
    if (!open || guide) return
    breatheBtn.parentElement!.hidden = true
    opts.onBreathe?.()
    guide = breathGuide({
      words: BREATH_WORDS,
      onBreath: (n) => {
        if (n === 1) {
          el.classList.add('is-steady')
          note.textContent = c.calm
          done.hidden = false
        }
        opts.onBreath(n)
      },
    })
    el.insertBefore(guide.el, note)
  }

  function close(): void {
    if (!open) return
    open = false
    guide?.stop()
    el.classList.add('is-closing')
    setTimeout(() => el.remove(), 260)
    opts.onClose?.()
  }

  return { el, setAiming: (on) => el.classList.toggle('is-aiming', on), close }
}
