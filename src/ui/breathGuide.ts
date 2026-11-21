/**
 * The breathing guide: a soft circle that grows for COURAGE.breatheIn seconds ("Breathe in…") and
 * shrinks for COURAGE.breatheOut seconds ("…and out"), round and round until it is stopped. No timer,
 * no count, nothing to get wrong: it just keeps breathing, and `onBreath` hears about each whole breath.
 *
 * Used by the nerves meter, windy ledges and the goat's night before the festival. The circle's size is
 * a CSS transition (transform only), so it stays smooth on an older iPad; reduced motion keeps the slow
 * grow and shrink (that IS the guide) and drops the shimmer.
 */
import './breath.css'
import { COURAGE } from '../game/tuning'
import { h } from './dom'

export interface BreathWords {
  in: string
  out: string
  label: string
}

export interface BreathGuideOpts {
  words: BreathWords
  /** After each whole breath (in and out), with how many so far. */
  onBreath?: (n: number) => void
  /** 'small' sits in the climb HUD; 'big' fills a card. */
  size?: 'small' | 'big'
}

export interface BreathGuide {
  el: HTMLElement
  /** Whole breaths so far. */
  breaths(): number
  stop(): void
}

export function breathGuide(opts: BreathGuideOpts): BreathGuide {
  const circle = h('span', { class: 'breath__circle' })
  const word = h('span', { class: 'breath__word', 'aria-live': 'polite' }, opts.words.in)
  const el = h(
    'div',
    { class: `breath breath--${opts.size ?? 'small'}`, role: 'img', 'aria-label': opts.words.label },
    h('span', { class: 'breath__ring', 'aria-hidden': 'true' }, circle),
    word,
  )
  let n = 0
  let stopped = false
  let timer: ReturnType<typeof setTimeout> | null = null

  const phase = (inhale: boolean) => {
    if (stopped) return
    const secs = inhale ? COURAGE.breatheIn : COURAGE.breatheOut
    circle.style.transitionDuration = `${secs}s`
    el.classList.toggle('is-in', inhale)
    el.classList.toggle('is-out', !inhale)
    word.textContent = inhale ? opts.words.in : opts.words.out
    timer = setTimeout(() => {
      if (stopped) return
      if (!inhale) {
        n++
        opts.onBreath?.(n)
      }
      phase(!inhale)
    }, secs * 1000)
  }
  // One frame at the small size first, so the first breath in grows from it.
  requestAnimationFrame(() => requestAnimationFrame(() => phase(true)))

  return {
    el,
    breaths: () => n,
    stop: () => {
      stopped = true
      if (timer) clearTimeout(timer)
      timer = null
    },
  }
}
