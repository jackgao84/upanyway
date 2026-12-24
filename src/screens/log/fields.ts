/** The one-line answer pieces the log flow and a project's pages share: question, field, quick picks. */
import { chips, textField, type Chips, type TextField } from '../../ui/components'
import { h, type Child } from '../../ui/dom'

export const clean = (s: string): string => s.trim().replace(/\s+/g, ' ')

/** The chip that matches what's in the field (as setSelected's list). */
export const chipFor = (items: readonly string[], value: string): string[] => {
  const v = clean(value)
  return items.includes(v) ? [v] : []
}

export function question(text: string, hint?: string): Child[] {
  return [h('h1', { class: 'ask__q log__q', tabindex: '-1' }, text), hint ? h('p', { class: 'ask__hint' }, hint) : null]
}

/** A one-line answer field (the question above it is its label). */
export function answerField(opts: {
  label: string
  value: string
  placeholder: string
  maxLength: number
  onInput: (v: string) => void
  onEnter?: () => void
}): TextField {
  return textField({
    label: opts.label,
    hideLabel: true,
    value: opts.value,
    placeholder: opts.placeholder,
    maxLength: opts.maxLength,
    enterKeyHint: opts.onEnter ? 'next' : 'done',
    onInput: opts.onInput,
    onEnter: opts.onEnter,
  })
}

/**
 * Suggestion chips for a one-line answer: a tap fills the field (and lights the chip up), tapping it
 * again empties it; typing something else turns the light off.
 */
export function quickChips(items: readonly string[], value: string, label: string, set: (v: string) => void): Chips {
  const group = chips([...items], (item, _i, on) => set(on ? item : ''), { selected: chipFor(items, value)[0] ?? null, ariaLabel: label })
  group.classList.add('log-chips')
  return group
}
