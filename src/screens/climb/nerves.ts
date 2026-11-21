/**
 * The nerves meter (courage update, part 1): a small heart in the climb HUD that fills up when she
 * stands at a Big Leap or the camp before a Looks Scary moment. Two ways to use it, and both give the
 * SAME help (the aiming line from this spot shows more of the leap and her knees stop knocking —
 * information only, the leap itself is unchanged):
 * - "I'm excited!": the thumping becomes jump power (the line glows warm), at once;
 * - "Breathe": the breathing circle (in 4 s, out 6 s, round and round). The help comes with the tap;
 *   after a whole breath the line glows cool and it says "Steady feet."
 * Ignoring it is fine: it never freezes the climb or stops a leap, sits beside the play area (only its
 * own buttons take touches), fades while she aims and goes away when she leaps, leaves the spot or
 * taps Close. It only ever appears at those spots (play.ts nervesSpot), never on ordinary moves.
 */
import './courage.css'
import { BREATH_WORDS, NERVES_COPY } from '../../content/courage'
import { COURAGE } from '../../game/tuning'
import { breathGuide, type BreathGuide } from '../../ui/breathGuide'
import { button, iconButton } from '../../ui/components'
import { h } from '../../ui/dom'
import { icon } from '../../ui/icons'

export interface NervesMeterOpts {
  /** "I'm excited!" tapped (the help is on). */
  onExcited(): void
  /** "Breathe" tapped (the help is on; the circle starts). */
  onBreathe(): void
  /** A whole breath with the circle. */
  onBreath(n: number): void
  /** It went away (Close, Done, a leap, or the climb moving on). */
  onClose?(): void
}

export interface NervesMeter {
  el: HTMLElement
  /** While she aims it fades back, out of her way. */
  setAiming(on: boolean): void
  close(): void
  isOpen(): boolean
}

export function nervesMeter(opts: NervesMeterOpts): NervesMeter {
  const c = NERVES_COPY
  let open = true
  let guide: BreathGuide | null = null
  let closeTimer: ReturnType<typeof setTimeout> | null = null

  const heart = h(
    'span',
    { class: 'nerves__heart', style: { animationDuration: '0.9s' }, 'aria-hidden': 'true' },
    // The meter itself: a warm fill rising inside the heart while it thumps.
    h('span', { class: 'nerves__fill', style: { animationDuration: `${COURAGE.nervesFillTime}s` } }),
    icon('heart', 40),
  )
  const note = h('p', { class: 'nerves__note' })
  const excitedBtn = button(c.excited, { variant: 'secondary', icon: 'excitedheart', class: 'nerves__excited', onClick: () => excited() })
  const breatheBtn = button(c.breathe, { variant: 'secondary', icon: 'breath', class: 'nerves__breathe', onClick: () => breathe() })
  const actions = h('div', { class: 'nerves__actions' }, excitedBtn, breatheBtn)
  const closeBtn = iconButton('close', c.close, () => close(), { variant: 'ghost', class: 'nerves__close' })
  const el = h(
    'section',
    { class: 'nerves', role: 'group', 'aria-label': c.label },
    closeBtn,
    h('div', { class: 'nerves__top' }, heart, h('span', { class: 'nerves__title' }, c.title)),
    actions,
    note,
  )

  function excited(): void {
    if (!open) return
    el.classList.add('is-excited')
    actions.hidden = true
    note.replaceChildren(h('strong', {}, c.excitedDone), ' ', c.helpNote)
    opts.onExcited()
    closeTimer = setTimeout(() => close(), 4200)
  }

  function breathe(): void {
    if (!open || guide) return
    el.classList.add('is-breathing')
    actions.hidden = true
    opts.onBreathe()
    guide = breathGuide({
      words: BREATH_WORDS,
      onBreath: (n) => {
        if (n === 1) {
          el.classList.add('is-steady')
          note.replaceChildren(h('strong', {}, c.calmDone), ' ', c.helpNote)
          done.hidden = false
        }
        opts.onBreath(n)
      },
    })
    const done = button(c.done, { variant: 'ghost', class: 'nerves__done', onClick: () => close() })
    done.hidden = true
    el.insertBefore(guide.el, note)
    el.appendChild(done)
  }

  function close(): void {
    if (!open) return
    open = false
    if (closeTimer) clearTimeout(closeTimer)
    guide?.stop()
    el.classList.add('is-closing')
    setTimeout(() => el.remove(), 260)
    opts.onClose?.()
  }

  return {
    el,
    setAiming: (on) => el.classList.toggle('is-aiming', on),
    close,
    isOpen: () => open,
  }
}
