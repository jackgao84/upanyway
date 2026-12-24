/**
 * Camp, the hub (#/camp). Her mountain's name, the camp picture — her by the fire, the goat peeking
 * out of the backpack (or, once it has climbed out at Sky Lake, sitting beside her), her real cairn,
 * and every camp decoration her stones have unlocked after the summit — a goat line, and four choices
 * (Decision 105), the ones that help her grow first: Something real (her projects and plans, Decision 106), the goat's story, Climb, and Looking back. Three small links under them: Your things
 * (Wardrobe, Badges, the scrappy sign…), Something hard (Decision 107) and Grown-ups. The camp desk is reached from the climb and the
 * Trail Map, where it is needed.
 *
 * On entry: waiting stones that fit today go on the cairn (a gentle toast offers to go and see
 * them), and a waiting app update is offered (never mid-climb). The goat says one line per visit from
 * its campIdle bag (campKey = this visit, so at most one moral line); the very first visit it names Sky Lake as where they're going, and after
 * the Sky Lake finale the first visit of each day it remembers the top (its summit lines).
 * No clocks, no streaks, no nagging: camp never shows how many plans are still to do.
 *
 * Inside the Family Hub village (the village wrote its address to 'fh-home' on this same origin,
 * village/village-pack.js villageHome()), a "Back to the village" button sits under the mountain's
 * name and opens the village's page. At the game's own address there is no button and camp is as it
 * was. Every other screen leads back to camp, so this is the one way out.
 */
import './camp.css'
import { goatAvatar, now, save, update } from '../app/context'
import type { Screen } from '../app/router'
import { applyUpdateIfSafe, onUpdateReady, updateReady } from '../app/sw-register'
import { CAMP_COPY, fill } from '../content/copy'
import { GOAT_STORY_COPY } from '../content/courage'
import { hasHardDraft } from '../model/hardSession'
import { newChapter, refreshStory } from '../model/story'
import { dayKey } from '../model/clock'
import { goatVoice, scriptedLine, type SpokenLine } from '../model/goatVoice'
import { placeWaitingStones, stoneOrder, unopenedLetters, waitingStones } from '../model/stones'
import { isSunset } from '../model/climbTime'
import { isGoatOut } from '../model/unlocks'
import { newlyUnlockedSince, unlockedDecorations, unlockedItems } from '../model/unlockables'
import type { SaveData } from '../storage/schema'
import { button, screenLayout, setDisabled, tile, toast, type ToastHandle } from '../ui/components'
import { h } from '../ui/dom'
import { goatBubble } from '../ui/goatBubble'
import type { IconName } from '../ui/icons'
import { villageHome } from '../village/village-pack'
import { CLIMB_COPY } from './climb/copy'
import { sunsetLine, sunsetPrompt, type Prompt } from './climb/prompts'
import { campScene, type CampStone } from './campScene'
import { noteArrivals } from './log/events'
import { trailMarkers } from './map/trail'

/** Camp words beyond the shared CAMP_COPY (content/copy.ts). Plain facts, no nagging. */
export const CAMP_SCREEN_COPY = {
  climbNext: (n: number, title: string) => `Pitch ${n}: ${title}`,
  seeCairn: 'See the cairn',
  newAtCamp: (names: string[]) =>
    names.length === 1 ? `Something new came with it: ${names[0]}.` : `New things came with them: ${names.join(', ')}.`,
  /** A new version of the app is waiting (Decision 90): a tap switches to it (a quick reload). */
  update: 'New climbs have arrived!',
} as const

/** Each visit to camp is one camp arrival: the goat says at most one moral line per arrival. */
let campArrivals = 0
/** The day the goat last remembered Sky Lake at camp (its summit lines: once a day, after the finale). */
let summitRecalledOn = ''

/** Her placed stones in cairn order, for the picture. */
export function campStones(d: SaveData): CampStone[] {
  return stoneOrder(d).map((s) => ({ id: s.id, letter: s.kind === 'letter' }))
}

/**
 * Unlocked camp decorations: base id → the colour of its newest colour variant (null = its own
 * colours). Test mode shows every decoration (and keeps the colours her own stones gave them).
 */
export function campDecorations(d: SaveData): Map<string, string | null> {
  const items = d.testMode ? [...unlockedDecorations(d), ...unlockedDecorations({ ...d, testMode: false })] : unlockedDecorations(d)
  const out = new Map<string, string | null>()
  for (const item of items) out.set(item.baseId, item.tint ?? out.get(item.baseId) ?? null)
  return out
}

export const campScreen: Screen = (root, ctx) => {
  // A new version waiting (found on launch, back in the foreground or online): a small button she
  // taps when she likes; the page then reloads once into it. Never applied without the tap here.
  // Not while words on Something hard wait for her to decide: the reload would lose them.
  const offerUpdate = () => updateReady() && !hasHardDraft(save())
  const updateButton = button(CAMP_SCREEN_COPY.update, {
    icon: 'download',
    variant: 'secondary',
    class: 'camp__update-btn',
    onClick: () => {
      if (offerUpdate() && applyUpdateIfSafe()) setDisabled(updateButton, true)
      else updateRow.hidden = !offerUpdate()
    },
  })
  const updateRow = h('div', { class: 'camp__update', hidden: !offerUpdate() }, updateButton)
  const offUpdate = onUpdateReady(() => {
    updateRow.hidden = !offerUpdate()
  })

  // Stones that waited (over a day's cap) go on now if today has room.
  let placed: string[] = []
  let unlockedNow: string[] = []
  if (waitingStones(save()).length) {
    const before = save().testMode ? -1 : unlockedItems(save()).length
    update((d) => {
      placed = placeWaitingStones(d, now())
    })
    // Their hop onto the cairn plays at the next cairn visit, by the toast's button or the Cairn tile.
    noteArrivals(placed)
    if (placed.length && before >= 0) unlockedNow = newlyUnlockedSince(before, save()).map((i) => i.name)
  }

  // The goat's story: a part whose time has come opens now (never in test mode; camp isn't climbing).
  update((draft) => {
    refreshStory(draft, now())
  })
  const d = save()
  const c = CAMP_COPY
  const s = CAMP_SCREEN_COPY
  const fresh = newChapter(d)
  const storyNote = fresh === 'festival' ? GOAT_STORY_COPY.tileFestival : fresh ? GOAT_STORY_COPY.tileNew : null
  const goatOut = isGoatOut(d)
  const firstVisit = !d.flags.firstCampVisit
  if (firstVisit) {
    update((draft) => {
      draft.flags.firstCampVisit = true
    })
  }

  const go = (path: string) => () => ctx.navigate(path)
  const letters = unopenedLetters(d).length
  const stones = campStones(d)
  const here = trailMarkers(d, false).find((m) => m.current)
  // Today's climbing time is used: the Climb tile says so calmly, and a tap shows the sunset card
  // right here (no lock, no sad state; camp, cairn and the Hall stay open).
  const sunset = isSunset(d, now())
  let sunsetCard: Prompt | null = null
  const climb = () => {
    if (!isSunset(save(), now())) return ctx.navigate('/map')
    if (sunsetCard) return
    sunsetCard = sunsetPrompt({ look: d.profile.look, name: d.profile.goatName, out: isGoatOut(d) }, sunsetLine(now()), () => {
      sunsetCard?.close()
      sunsetCard = null
    }, CLIMB_COPY.sunset.stay)
  }
  const climbNote = sunset ? CLIMB_COPY.sunset.tileNote : here ? s.climbNext(here.n, here.title) : null

  const sceneCanvas = h('canvas', { class: 'camp__canvas', role: 'img', 'aria-label': c.sceneLabel(d.profile.mountainName || 'your mountain') })
  const bubble = goatBubble({ avatar: () => goatAvatar(d.profile.look, { out: goatOut }), name: d.profile.goatName })
  const sceneFrame = h('div', { class: 'camp__scene scene' }, sceneCanvas)

  /** A tile with a small line of plain fact under its name. */
  const withNote = (el: HTMLButtonElement, note: string | null): HTMLButtonElement => {
    if (note) el.querySelector('.tile__label')?.appendChild(h('span', { class: 'tile__note' }, note))
    return el
  }

  const goat = d.profile.goatName || 'Goat'
  const storyTitle = fill(GOAT_STORY_COPY.title, { goat })
  const storyLine = storyNote ?? c.storyNote
  const backLine = letters ? c.backLetters(letters) : c.backNote
  const choice = (o: { label: string; note: string | null; icon: IconName; cls: string; onClick: () => void }) =>
    withNote(tile({ label: o.label, icon: o.icon, wide: true, class: o.cls, onClick: o.onClick, ariaLabel: o.note ? `${o.label}. ${o.note}` : undefined }), o.note)

  const tiles = h(
    'div',
    { class: 'tiles tiles--calm camp__tiles' },
    choice({ label: c.real, note: c.realNote, icon: 'stone', cls: 'camp__real', onClick: go('/plans') }),
    choice({ label: storyTitle, note: storyLine, icon: 'festival', cls: 'camp__story' + (storyNote ? ' has-news' : ''), onClick: go('/story') }),
    choice({ label: c.climb, note: climbNote, icon: 'mountain', cls: 'camp__climb' + (sunset ? ' is-sunset' : ''), onClick: climb }),
    choice({ label: c.back, note: backLine, icon: 'cairn', cls: 'camp__back' + (letters ? ' has-news' : ''), onClick: go('/looking-back') }),
  )

  // The way back to the village, only when this page runs inside it. The save is written on the way
  // out as on any page hide (main.ts flushes on 'pagehide').
  const villageButton = villageHome()
    ? button(c.village, {
        icon: 'house',
        variant: 'secondary',
        class: 'camp__village',
        onClick: () => {
          const home = villageHome()
          if (home) window.location.assign(home)
        },
      })
    : null

  root.appendChild(
    screenLayout({
      class: 'camp' + (villageButton ? ' camp--village' : ''),
      title: d.profile.mountainName || c.kicker,
      top: villageButton ?? undefined,
      body: [
        h(
          'div',
          { class: 'camp__grid' + (goatOut ? ' camp--goat-out' : '') },
          h('div', { class: 'camp__left' }, sceneFrame, h('div', { class: 'camp__bubble' }, bubble.el)),
          h(
            'div',
            { class: 'camp__right' },
            updateRow,
            tiles,
            h(
              'div',
              { class: 'camp__links' },
              button(c.things, { variant: 'ghost', class: 'camp__things', onClick: go('/things') }),
              button(c.hard, { variant: 'ghost', class: 'camp__hard', onClick: go('/hard') }),
              h('span', { class: 'camp__grownups' }, button(c.grownups, { variant: 'ghost', onClick: go('/parent') })),
            ),
          ),
        ),
      ],
    }),
  )

  const scene = campScene(sceneCanvas, { look: d.profile.look, stones, goatOut, decorations: campDecorations(d) })

  // The goat: its first-ever camp line names Sky Lake; after that, one idle line per visit (more if
  // she taps the picture). Idle lines come from the shuffle-bag (no back-to-back repeats).
  const campKey = `camp:${++campArrivals}`
  const idleLine = () => goatVoice().pick('campIdle', {}, { campKey, goatOut })
  const say = (line: SpokenLine, ms?: number) => bubble.say(line.text, { mood: line.mood, durationMs: ms })
  // After Sky Lake, the first visit of a day: the goat remembers the top (its summit lines).
  const today = dayKey(now())
  const recall = !firstVisit && d.summit.finaleSeen && !d.testMode && summitRecalledOn !== today
  if (recall) summitRecalledOn = today
  const first = firstVisit
    ? scriptedLine('firstCamp')
    : recall
      ? goatVoice().pick('summit', { mountain: d.profile.mountainName }, { goatOut })
      : idleLine()
  const timer = setTimeout(() => say(first, firstVisit ? 0 : 9000), 500)
  let lastPoke = -Infinity
  sceneFrame.addEventListener('click', () => {
    const t = performance.now()
    if (t - lastPoke < 600) return
    lastPoke = t
    say(idleLine(), 7000)
  })

  // A card for stones that waited and just went on (with a way to watch them hop onto the cairn).
  const cards: ToastHandle[] = []
  if (placed.length) {
    const message = h(
      'span',
      { class: 'camp-toast' },
      h('span', { class: 'camp-toast__text' }, c.waitingPlaced(placed.length)),
      unlockedNow.length ? h('span', { class: 'camp-toast__extra' }, s.newAtCamp(unlockedNow.slice(0, 3))) : null,
      button(s.seeCairn, {
        variant: 'secondary',
        iconEnd: 'next',
        class: 'camp-toast__go',
        onClick: () => ctx.navigate(`/cairn?new=${placed.map(encodeURIComponent).join(',')}`),
      }),
    )
    cards.push(toast(message, { icon: 'cairn', tone: 'leaf', durationMs: 9000 }))
  }

  return () => {
    sunsetCard?.close()
    clearTimeout(timer)
    offUpdate()
    scene.stop()
    bubble.destroy()
    // The cards belong to camp ("See the cairn" means nothing on another screen).
    cards.forEach((t) => t.close())
  }
}
