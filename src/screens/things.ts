/**
 * Your things (#/things; the simpler camp, Decision 105): the extras, kept together and off camp's front
 * page so they don't compete with the real things: Wardrobe, Badges, the scrappy sign, and the trail
 * call once it is offered (model/extras.ts).
 */
import './lookingBack.css'
import { now, save } from '../app/context'
import type { Screen } from '../app/router'
import { CAMP_COPY, THINGS_COPY } from '../content/copy'
import { SIGN_COPY, TRAIL_CALL_COPY } from '../content/courage'
import { isTrailCallOffered } from '../model/extras'
import { screenLayout, tile } from '../ui/components'
import { h } from '../ui/dom'

export const thingsScreen: Screen = (root, ctx) => {
  const go = (path: string) => () => ctx.navigate(path)
  root.appendChild(
    screenLayout({
      class: 'things',
      title: THINGS_COPY.title,
      back: () => ctx.back('/camp'),
      backLabel: THINGS_COPY.back,
      body: [
        h(
          'nav',
          { class: 'tiles tiles--calm things__tiles', 'aria-label': THINGS_COPY.title },
          tile({ label: CAMP_COPY.wardrobe, icon: 'wardrobe', onClick: go('/wardrobe') }),
          tile({ label: CAMP_COPY.badges, icon: 'badge', onClick: go('/badges') }),
          tile({ label: SIGN_COPY.tile, icon: 'pencil', onClick: go('/sign'), class: 'things__sign' }),
          isTrailCallOffered(save(), now()) ? tile({ label: TRAIL_CALL_COPY.tile, icon: 'sound-on', onClick: go('/trail-call'), class: 'things__trail-call' }) : null,
        ),
      ],
    }),
  )
}
