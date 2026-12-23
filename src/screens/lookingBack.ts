/**
 * Looking back (#/looking-back; the simpler camp, Decision 105): her real things, in one place to look
 * through, alone or with a grown-up beside her. At the top, the last few she did, each opening its own
 * story (the same sheet as its cairn stone). Under them the four places that keep them: the Cairn, the
 * Weather Station, the Hall of Flops and Letters.
 *
 * Plain facts only: her words and how it went, newest first. No totals to chase and no praise.
 */
import './lookingBack.css'
import { markWordSeen, now, save } from '../app/context'
import type { Screen } from '../app/router'
import { CAMP_COPY, LOOKING_BACK_COPY } from '../content/copy'
import { restingProjects } from '../model/projects'
import { unopenedLetters, totalStones } from '../model/stones'
import type { BraveThing } from '../storage/schema'
import { button, rowButton, screenLayout, tile, type OverlayHandle } from '../ui/components'
import { h } from '../ui/dom'
import { openStoneStory } from './cairn/story'
import { wordCard, type WordBook } from './climb/cards'
import { dayPhrase } from './flops/when'
import { LOG_COPY } from './log/copy'
import { PROJECT_COPY } from './project/copy'

const c = LOOKING_BACK_COPY
/** How many of her latest things show at the top (the Cairn has them all). */
export const LATEST = 3

/** Her done things, newest first. */
export function latestDone(brave: readonly BraveThing[], count = LATEST): BraveThing[] {
  return brave
    .filter((b) => b.status === 'done')
    .sort((a, b) => (b.doneAt ?? b.createdAt).localeCompare(a.doneAt ?? a.createdAt))
    .slice(0, count)
}

export const lookingBackScreen: Screen = (root, ctx) => {
  const d = save()
  const t = now()
  const letters = unopenedLetters(d).length
  const stones = totalStones(d)
  let story: OverlayHandle | null = null
  const open = (id: string) => {
    story?.close()
    story = openStoneStory(id, {
      onClose: () => {
        story = null
      },
      goTo: ctx.navigate,
    })
  }

  const rows = latestDone(d.brave).map((b) => {
    const when = dayPhrase(b.doneAt ?? b.createdAt, t)
    const how = b.outcome ? LOG_COPY.outcome[b.outcome] : ''
    return rowButton({ title: b.text, note: [how, when].filter(Boolean).join(' · '), class: 'lately__row', id: b.id, onClick: () => open(b.id) })
  })

  const stonesTile = tile({ label: CAMP_COPY.cairn, icon: 'cairn', onClick: () => ctx.navigate('/cairn') })
  if (stones) stonesTile.querySelector('.tile__label')?.appendChild(h('span', { class: 'tile__note' }, c.stones(stones)))

  root.appendChild(
    screenLayout({
      class: 'looking-back',
      title: c.title,
      back: () => ctx.back('/camp'),
      backLabel: c.back,
      body: [
        h(
          'section',
          { class: 'group lately' },
          h('h2', { class: 'group__title' }, c.lately),
          ...(rows.length ? rows : [h('p', { class: 'group__empty lately__empty' }, c.empty)]),
        ),
        h(
          'nav',
          { class: 'tiles tiles--calm looking-back__tiles', 'aria-label': c.title },
          stonesTile,
          tile({ label: CAMP_COPY.weather, icon: 'weather', onClick: () => ctx.navigate('/weather') }),
          tile({ label: CAMP_COPY.flops, icon: 'flops', onClick: () => ctx.navigate('/flops') }),
          tile({
            label: CAMP_COPY.letters,
            icon: 'letter',
            count: letters,
            ariaLabel: letters ? CAMP_COPY.lettersUnread(letters) : undefined,
            onClick: () => ctx.navigate('/letters'),
          }),
        ),
        // Only when there are any: a quiet way to the projects she put away.
        restingProjects(d).length
          ? button(PROJECT_COPY.away.title, { variant: 'ghost', class: 'looking-back__away', onClick: () => ctx.navigate('/projects') })
          : null,
      ],
    }),
  )

  // The word "cairn" gets its card the first time a button here says it.
  const words: WordBook = { seen: () => save().glossarySeen, mark: markWordSeen }
  const wordTimer = setTimeout(() => wordCard(words, 'cairn'), 900)

  return () => {
    clearTimeout(wordTimer)
    story?.close()
  }
}
