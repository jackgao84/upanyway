/** A goat's spot on a page that takes room only while it talks (Plans, a project). Tap to hush it. */
import { goatAvatar } from '../../app/context'
import type { SpokenLine } from '../../model/goatVoice'
import type { SaveData } from '../../storage/schema'
import { h } from '../../ui/dom'
import { goatBubble } from '../../ui/goatBubble'

export interface GoatSpot {
  el: HTMLElement
  talk(line: SpokenLine, ms?: number): void
  destroy(): void
}

export function goatSpot(profile: SaveData['profile']): GoatSpot {
  const bubble = goatBubble({ avatar: () => goatAvatar(profile.look), name: profile.goatName })
  const el = h('div', { class: 'plans__goat' }, bubble.el)
  let timer: ReturnType<typeof setTimeout> | null = null
  const quiet = () => {
    if (timer) clearTimeout(timer)
    timer = null
    el.classList.remove('is-open')
  }
  el.addEventListener('click', quiet)
  return {
    el,
    talk(line, ms = 7000) {
      quiet()
      el.classList.add('is-open')
      bubble.say(line.text, { mood: line.mood, durationMs: ms })
      timer = setTimeout(quiet, ms + 200)
    },
    destroy() {
      quiet()
      bubble.destroy()
    },
  }
}
