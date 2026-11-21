/**
 * The trailhead card: what she sees at a part of the trail that is still hidden (a fog marker on the
 * Trail Map, the map's big button when the next pitch is hidden, or a hidden pitch opened directly).
 * It can't be misread (Decision 89):
 * - the headline says exactly what is missing, with the number: "1 more stone opens this trail.",
 *   "Climb Pitch 4 to open this trail.", or both in one sentence;
 * - when stones are missing, a row of stones (the ones she has, filled; the ones still needed, empty),
 *   "Every real brave thing you do adds a stone.", a big Go to my cairn button, and two brave ideas,
 *   each a tap away from logging it (#/log?idea=<id>);
 * - when only the pitch below is missing, a big Climb Pitch N button.
 * The rule itself stays exactly as it is (model/unlocks.ts lockReason): this card only says it.
 */
import type { LevelId } from '../../game/types'
import { suggestedIdeas } from '../../model/ideas'
import { pitchNumber, pitchRequirement, type LockReason } from '../../model/unlocks'
import type { SaveData } from '../../storage/schema'
import { button, modal, type OverlayHandle } from '../../ui/components'
import { h } from '../../ui/dom'
import { icon } from '../../ui/icons'
import { MAP_COPY } from './copy'

export interface TrailheadOpts {
  d: SaveData
  levelId: LevelId
  reason: LockReason
  now: Date
  navigate: (path: string) => void
  /** The small button: "Not now" (closes the card) or, with nothing behind it, "Back to camp". */
  closeLabel?: string
  onCloseTap?: () => void
  /** Backdrop tap / Escape closes it (the map: yes; a hidden pitch opened directly: no). */
  dismissible?: boolean
  onClose?: () => void
}

/** The stones row: `have` filled of `need`. */
function stoneRow(have: number, need: number): HTMLElement {
  const label = MAP_COPY.locked.count(have, need)
  const row = h('div', { class: 'trailhead__stones', role: 'img', 'aria-label': label })
  for (let i = 0; i < need; i++) {
    row.appendChild(h('span', { class: `trailhead__stone${i < have ? ' is-have' : ''}`, 'aria-hidden': 'true' }))
  }
  return h('div', { class: 'trailhead__count' }, row, h('p', { class: 'trailhead__count-text', 'aria-hidden': 'true' }, label))
}

export function trailheadCard(opts: TrailheadOpts): OverlayHandle {
  const c = MAP_COPY.locked
  const { needStones, needPitch } = opts.reason
  const below = needPitch ? pitchNumber(needPitch) : 0
  const need = pitchRequirement(opts.levelId)
  const n = pitchNumber(opts.levelId)
  let handle: OverlayHandle | null = null
  const go = (path: string) => () => {
    handle?.close()
    opts.navigate(path)
  }

  const body: HTMLElement[] = [
    h('p', { class: 'trailhead__pitch' }, `Pitch ${n}`),
    h('p', { class: 'trailhead__headline' }, c.headline(needStones, below)),
  ]
  const actions: HTMLElement[] = []
  if (needStones > 0) {
    body.push(stoneRow(need - needStones, need), h('p', { class: 'trailhead__how' }, c.how))
    actions.push(button(c.cairn, { size: 'big', icon: 'cairn', block: true, class: 'trailhead__cairn', onClick: go('/cairn') }))
    const ideas = suggestedIdeas(opts.d, opts.now, 2)
    if (ideas.length) {
      actions.push(
        h(
          'div',
          { class: 'trailhead__ideas' },
          h('p', { class: 'trailhead__ideas-title' }, c.ideas),
          ...ideas.map((idea) => {
            const b = button(idea.text, {
              variant: 'secondary',
              icon: 'idea',
              iconEnd: 'next',
              block: true,
              ariaLabel: c.idea(idea.text),
              class: 'trailhead__idea',
              onClick: go(`/log?idea=${encodeURIComponent(idea.id)}`),
            })
            b.dataset.idea = idea.id
            return b
          }),
        ),
      )
    }
    if (below) {
      actions.push(button(c.climbBelow(below), { variant: 'secondary', icon: 'mountain', block: true, onClick: go(`/climb/${needPitch}`) }))
    }
  } else if (below) {
    actions.push(button(c.climbBelow(below), { size: 'big', icon: 'mountain', block: true, class: 'trailhead__climb', onClick: go(`/climb/${needPitch}`) }))
  }
  actions.push(
    button(opts.closeLabel ?? c.ok, {
      variant: 'secondary',
      block: true,
      class: 'trailhead__close',
      onClick: () => {
        handle?.close()
        opts.onCloseTap?.()
      },
    }),
  )

  handle = modal({
    art: h('span', { class: 'trailmap__fog-art', 'aria-hidden': 'true' }, icon('fog', 52)),
    body,
    actions,
    dismissible: opts.dismissible ?? true,
    class: 'trailmap__card trailhead',
    onClose: opts.onClose,
  })
  return handle
}
