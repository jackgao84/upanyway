/**
 * A conversation, one bubble at a time (courage update): the ranger station and the camp desk, and the
 * goat's story chapters at camp. Lines come in with a short "…" first, like someone talking; her turn
 * is a few big buttons ("what will you say?") plus "Say it my own way", which opens a one-line text
 * field. Whatever she picks or types shows as her own bubble on the right.
 *
 * Plain DOM; every button ≥ 48 px; the field is ≥ 16 px (no zoom) and ui/keyboard.ts keeps it above
 * the iPad keyboard. Reduced motion: no "…" pause and no slide-in.
 */
import './talk.css'
import { button, textField, setDisabled } from './components'
import { h, prefersReducedMotion } from './dom'

export interface Speaker {
  name: string
  side: 'left' | 'right'
  /** A small picture beside the bubble (its canvas is released when the conversation goes). */
  avatar?: () => HTMLElement
  /** Colour of the name tag and bubble edge. */
  tone?: 'ranger' | 'desk' | 'goat' | 'her' | 'note'
}

export interface ChoiceOpts {
  prompt: string
  options: readonly string[]
  /** Offer "Say it my own way" (a text field). */
  own?: { label: string; field: string; hint: string; say: string; maxLength?: number }
}

/** What she said: the option's index, or null for her own words. */
export interface Choice {
  index: number | null
  text: string
}

export interface Talk {
  el: HTMLElement
  /** Add a line (after a short "…" pause). Resolves once it is on screen. */
  say(speaker: Speaker, text: string): Promise<void>
  /** Add anything (a sketch map, a card) to the conversation. */
  add(node: HTMLElement): void
  /** Her turn: resolves with what she picked or typed (and shows it as her bubble). */
  choose(me: Speaker, opts: ChoiceOpts): Promise<Choice>
  /** Buttons at the end of the conversation (the way out). */
  actions(...buttons: HTMLElement[]): void
  destroy(): void
}

const PAUSE_MS = 650

export function talk(opts: { label: string } = { label: 'Conversation' }): Talk {
  const log = h('div', { class: 'talk__log', role: 'log', 'aria-live': 'polite', 'aria-label': opts.label })
  const turn = h('div', { class: 'talk__turn' })
  const el = h('section', { class: 'talk' }, log, turn)
  let dead = false
  const timers = new Set<ReturnType<typeof setTimeout>>()
  const wait = (ms: number) =>
    new Promise<void>((resolve) => {
      if (ms <= 0 || prefersReducedMotion()) return resolve()
      const id = setTimeout(() => {
        timers.delete(id)
        resolve()
      }, ms)
      timers.add(id)
    })

  const reveal = (node: HTMLElement) => {
    log.appendChild(node)
    // Keep the newest line in view inside the screen's own scroller.
    requestAnimationFrame(() => node.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' }))
  }

  const bubble = (speaker: Speaker, text: string | null) =>
    h(
      'div',
      { class: `talk__line talk__line--${speaker.side}`, dataset: { tone: speaker.tone ?? 'note' } },
      speaker.avatar ? h('span', { class: 'talk__avatar', 'aria-hidden': 'true' }, speaker.avatar()) : null,
      h(
        'div',
        { class: 'talk__bubble' },
        speaker.name ? h('span', { class: 'talk__name' }, speaker.name) : null,
        text === null ? h('span', { class: 'talk__dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')) : h('span', { class: 'talk__text' }, text),
      ),
    )

  return {
    el,
    async say(speaker, text) {
      if (dead) return
      if (!prefersReducedMotion()) {
        const dots = bubble(speaker, null)
        reveal(dots)
        await wait(PAUSE_MS)
        dots.remove()
      }
      if (dead) return
      reveal(bubble(speaker, text))
    },
    add(node) {
      if (!dead) reveal(node)
    },
    choose(me, o) {
      return new Promise<Choice>((resolve) => {
        if (dead) return
        let done = false
        const pick = (choice: Choice) => {
          if (done) return
          done = true
          turn.replaceChildren()
          reveal(bubble(me, choice.text))
          resolve(choice)
        }
        const list = h(
          'div',
          { class: 'talk__options' },
          ...o.options.map((text, index) => button(text, { variant: 'secondary', class: 'talk__option', onClick: () => pick({ index, text }) })),
        )
        let own: HTMLElement | null = null
        if (o.own) {
          const cfg = o.own
          let value = ''
          const sayBtn = button(cfg.say, {
            variant: 'primary',
            icon: 'next',
            class: 'talk__say',
            onClick: () => {
              const text = value.replace(/\s+/g, ' ').trim()
              if (text) pick({ index: null, text })
            },
          })
          setDisabled(sayBtn, true)
          const field = textField({
            label: cfg.field,
            value: '',
            placeholder: cfg.hint,
            maxLength: cfg.maxLength ?? 160,
            enterKeyHint: 'send',
            onInput: (v) => {
              value = v
              setDisabled(sayBtn, v.trim() === '')
            },
            onEnter: (v) => {
              const text = v.replace(/\s+/g, ' ').trim()
              if (text) pick({ index: null, text })
            },
          })
          const box = h('div', { class: 'talk__own-box' }, field, sayBtn)
          box.hidden = true
          const openBtn = button(cfg.label, {
            variant: 'ghost',
            icon: 'pencil',
            class: 'talk__own',
            onClick: () => {
              openBtn.hidden = true
              box.hidden = false
              field.input.focus()
            },
          })
          own = h('div', { class: 'talk__own-wrap' }, openBtn, box)
        }
        turn.replaceChildren(h('p', { class: 'talk__prompt' }, o.prompt), list, ...(own ? [own] : []))
        requestAnimationFrame(() => turn.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' }))
      })
    },
    actions(...buttons) {
      if (dead) return
      turn.replaceChildren(h('div', { class: 'talk__actions' }, ...buttons))
      requestAnimationFrame(() => turn.scrollIntoView({ block: 'nearest', behavior: 'auto' }))
    },
    destroy() {
      dead = true
      for (const id of timers) clearTimeout(id)
      timers.clear()
      for (const c of el.querySelectorAll('canvas')) {
        c.width = 0
        c.height = 0
      }
    },
  }
}
