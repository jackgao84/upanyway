/**
 * The watchers' two cards (courage update, part 4), blocking like the Fear Forecast (the climb waits):
 * - before the pitch: "If you fall, how many will laugh?", one tap on a number (0 to how many are out);
 * - after the send: "What were they really doing?", each watcher's picture and what it was doing, then
 *   "Guessed 3. Really 0." and the plain count (on their own climbs / not looking / cheering for you).
 * Nobody ever laughs, so there is no "right" guess and nothing is scored.
 */
import { animate, fitBox, goatAvatar, sizeCanvas, type Box } from '../../app/context'
import { fill } from '../../content/copy'
import { WATCHERS_COPY } from '../../content/courage'
import type { SpokenLine } from '../../model/goatVoice'
import { groupCounts, type Watcher } from '../../model/watchers'
import { drawWatcherFigure } from '../../game/render/watchers'
import { button, modal, type OverlayHandle } from '../../ui/components'
import { h } from '../../ui/dom'
import { goatBubble } from '../../ui/goatBubble'
import type { GoatInfo, Prompt } from './prompts'

const c = WATCHERS_COPY

function goatSays(goat: GoatInfo, line: SpokenLine): ReturnType<typeof goatBubble> {
  const b = goatBubble({ avatar: () => goatAvatar(goat.look, { out: goat.out }), name: goat.name, tapToHide: false })
  b.say(line.text, { mood: line.mood, durationMs: 0 })
  return b
}

/** "How many will laugh?": one tap on 0…n. */
export function guessPrompt(goat: GoatInfo, line: SpokenLine, count: number, onPick: (n: number) => void): Prompt {
  const bubble = goatSays(goat, line)
  let picked = false
  let closed = false
  let handle: OverlayHandle | null = null
  const nums = h(
    'div',
    { class: 'watch-guess', role: 'group', 'aria-label': c.guessLabel },
    ...Array.from({ length: count + 1 }, (_, n) =>
      button(String(n), {
        variant: 'secondary',
        class: 'watch-guess__n',
        onClick: () => {
          if (picked) return
          picked = true
          nums.querySelectorAll('.watch-guess__n')[n]?.classList.add('is-picked')
          setTimeout(() => {
            if (closed) return
            handle?.close()
            onPick(n)
          }, 260)
        },
      }),
    ),
  )
  handle = modal({
    title: c.title,
    body: [h('div', { class: 'climb-prompt__goat' }, bubble.el), h('p', { class: 'climb-prompt__sub' }, c.intro), nums],
    dismissible: false,
    class: 'climb-prompt climb-prompt--watch',
    onClose: () => bubble.destroy(),
  })
  return {
    close: () => {
      closed = true
      handle?.close()
    },
  }
}

const BOX: Record<string, Box> = {
  climber: { minX: -20, minY: -50, maxX: 20, maxY: 4 },
  climbing: { minX: -20, minY: -86, maxX: 20, maxY: -20 },
  marmot: { minX: -16, minY: -32, maxX: 16, maxY: 3 },
  bird: { minX: -11, minY: -19, maxX: 11, maxY: 3 },
  pika: { minX: -12, minY: -17, maxX: 12, maxY: 3 },
}

function portrait(w: Watcher): HTMLElement {
  const canvas = h('canvas', { class: 'watch-card__pic', 'aria-hidden': 'true' })
  const box = BOX[w.kind === 'climber' && w.doing === 'climbing' ? 'climbing' : w.kind]
  animate(
    canvas,
    (t) => {
      const size = sizeCanvas(canvas)
      const ctx = canvas.getContext('2d')
      if (!size || !ctx) return
      fitBox(ctx, size, box, 0.04)
      drawWatcherFigure(ctx, w, t)
    },
    { fps: 20 },
  )
  return canvas
}

function countLine(watchers: readonly Watcher[]): string {
  const g = groupCounts(watchers)
  const parts: string[] = []
  if (g.cheer) parts.push(g.cheer === 1 ? c.cheerOne : fill(c.cheer, { n: String(g.cheer) }))
  if (g.away) parts.push(g.away === 1 ? c.awayOne : fill(c.away, { n: String(g.away) }))
  if (g.own) parts.push(g.own === 1 ? c.ownOne : fill(c.own, { n: String(g.own) }))
  return parts.join(' · ')
}

/** "What were they really doing?" after the send. `guess` null: no guess on record. */
export function watchersReveal(goat: GoatInfo, line: SpokenLine, watchers: readonly Watcher[], guess: number | null, onDone: () => void): Prompt {
  const bubble = goatSays(goat, line)
  const cards = h(
    'ul',
    { class: 'watch-cards' },
    ...watchers.map((w) =>
      h(
        'li',
        { class: 'watch-card', dataset: { doing: w.doing } },
        portrait(w),
        h('span', { class: 'watch-card__who sr-only' }, c.kind[w.kind]),
        h('span', { class: 'watch-card__doing' }, c.doing[w.doing]),
      ),
    ),
  )
  const handle = modal({
    title: c.revealTitle,
    body: [
      h('div', { class: 'climb-prompt__goat' }, bubble.el),
      cards,
      h('p', { class: 'watch-compare' }, guess === null ? c.nobody : fill(c.compare, { n: String(guess) })),
      h('p', { class: 'watch-counts' }, countLine(watchers)),
    ],
    dismissible: false,
    class: 'climb-prompt climb-prompt--watch-reveal',
    actions: [{ label: c.keepGoing, icon: 'next', onClick: () => undefined }],
    onClose: () => {
      bubble.destroy()
      for (const cv of cards.querySelectorAll('canvas')) {
        cv.width = 0
        cv.height = 0
      }
      onDone()
    },
  })
  return { close: () => handle.close() }
}
