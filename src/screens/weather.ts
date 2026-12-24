/**
 * The Weather Station (#/weather): her Fear Forecast against how it really was, for every done
 * brave thing (real ones only — never the climb's Looks Scary moments), oldest first, newest last.
 *
 * - The station's sign carries one caption, the brief's own: "Fear forecasts usually come in
 *   stormier than the real weather." Nothing else sums her numbers up — never a score, never praise
 *   that grows with the fear number.
 * - A timeline (cairn/weatherChart.ts) and the list of brave things, each with its pair of weather
 *   icons. Tapping either opens that brave thing's story (the same sheet as its cairn stone).
 * - A friendly empty state until there are 3, saying how many she has.
 * - Guessed vs really (courage update): on each pitch she climbed with watchers out, how many she
 *   guessed would laugh if she fell, and how many really did (always none). Plain facts, no score.
 * - Before it felt finished (v6): things she did while they still felt unfinished (her own "how
 *   finished" answer, 7 or less), each with how it went. A list of her things, never a total.
 * - Will anyone notice? In real life (v6): her guess before beside what she saw afterwards, for real
 *   people watching. Only things she answered both for; every answer reads the same.
 */
import './cairn/cairn.css'
import './cairn/weather.css'
import { now, save } from '../app/context'
import type { Screen } from '../app/router'
import { audio } from '../audio/audio'
import { button, emptyState, pressable, screenLayout, type OverlayHandle } from '../ui/components'
import { h } from '../ui/dom'
import { icon, weatherIcon, weatherLabel } from '../ui/icons'
import { fill } from '../content/copy'
import { WATCHERS_COPY } from '../content/courage'
import { pitchNumber } from '../model/unlocks'
import { tallyTotals } from '../model/watchers'
import type { SaveData } from '../storage/schema'
import { unfinishedShown, noticeGuesses } from '../model/showing'
import { STORY_COPY, WEATHER_COPY } from './cairn/copy'
import { openStoneStory } from './cairn/story'
import { weatherChart, type WeatherChart } from './cairn/weatherChart'
import { WEATHER_MIN, weatherEntries, type WeatherEntry } from './cairn/weatherData'
import { dayPhrase } from './flops/when'

const c = WEATHER_COPY

function row(e: WeatherEntry, t: Date, onPick: (id: string) => void): HTMLElement {
  const when = dayPhrase(e.at, t)
  const el = h(
    'button',
    {
      type: 'button',
      class: 'wx-row',
      'aria-label': c.rowLabel(e.text, when, e.forecast, weatherLabel(e.forecast), e.really, weatherLabel(e.really)),
    },
    h(
      'span',
      { class: 'wx-row__text', 'aria-hidden': 'true' },
      h('span', { class: 'wx-row__what' }, e.text),
      when ? h('span', { class: 'wx-row__when' }, when.charAt(0).toUpperCase() + when.slice(1)) : null,
    ),
    h(
      'span',
      { class: 'wx-row__pair', 'aria-hidden': 'true' },
      h('span', { class: 'wx-bubble wx-bubble--forecast wx-bubble--static' }, weatherIcon(e.forecast, 30)),
      h('span', { class: 'wx-row__arrow' }, '→'),
      h('span', { class: 'wx-bubble wx-bubble--really wx-bubble--static' }, weatherIcon(e.really, 30)),
    ),
  )
  pressable(el)
  el.addEventListener('click', () => onPick(e.id))
  return el
}

/** Guessed vs really: one row per pitch climbed with watchers out, newest first. */
function watchTally(d: SaveData): HTMLElement {
  const w = WATCHERS_COPY
  const rows = [...d.watchers.tally].reverse()
  const totals = tallyTotals(d)
  return h(
    'section',
    { class: 'wx-card wx-watch' },
    h('h2', { class: 'wx-list-title' }, w.tallyTitle),
    h('p', { class: 'wx-watch__caption' }, w.tallyCaption),
    rows.length
      ? h(
          'ul',
          { class: 'wx-watch__list' },
          ...rows.map((r) =>
            h(
              'li',
              { class: 'wx-watch__row' },
              h('span', { class: 'wx-watch__pitch' }, fill(w.tallyPitch, { n: String(pitchNumber(r.pitch)) })),
              h('span', { class: 'wx-watch__pill wx-watch__pill--guess' }, fill(w.tallyGuessed, { n: String(r.guess) })),
              h('span', { class: 'wx-row__arrow', 'aria-hidden': 'true' }, '→'),
              h('span', { class: 'wx-watch__pill wx-watch__pill--really' }, w.tallyReally),
            ),
          ),
        )
      : h('p', { class: 'wx-watch__empty' }, w.tallyEmpty),
    rows.length ? h('p', { class: 'wx-watch__totals' }, fill(w.tallyTotals, { n: String(totals.guessed) })) : null,
  )
}

/** Before it felt finished: her unfinished things that she did anyway, and how each went. */
function unfinishedList(d: SaveData, t: Date, onPick: (id: string) => void): HTMLElement | null {
  const items = unfinishedShown(d)
  if (!items.length) return null
  return h(
    'section',
    { class: 'wx-card wx-watch wx-unfinished' },
    h('h2', { class: 'wx-list-title' }, c.unfinishedTitle),
    h('p', { class: 'wx-watch__caption' }, c.unfinishedCaption),
    h(
      'ul',
      { class: 'wx-watch__list' },
      ...items.map((u) => {
        const when = dayPhrase(u.doneAt, t)
        const el = h(
          'button',
          { type: 'button', class: 'wx-unfinished__row' },
          h('span', { class: 'wx-row__what' }, u.text),
          when ? h('span', { class: 'wx-row__when' }, when.charAt(0).toUpperCase() + when.slice(1)) : null,
          h(
            'span',
            { class: 'wx-unfinished__pair' },
            h('span', { class: 'wx-watch__pill wx-watch__pill--guess' }, c.unfinishedFelt(u.finished)),
            h('span', { class: 'wx-row__arrow', 'aria-hidden': 'true' }, '→'),
            h('span', { class: 'wx-watch__pill wx-watch__pill--really' }, STORY_COPY.outcome[u.outcome]),
          ),
        )
        pressable(el)
        el.addEventListener('click', () => onPick(u.id))
        return h('li', null, el)
      }),
    ),
  )
}

/** Will anyone notice? In real life: her guess before beside what she saw afterwards. */
function noticeList(d: SaveData): HTMLElement | null {
  const items = noticeGuesses(d)
  if (!items.length) return null
  return h(
    'section',
    { class: 'wx-card wx-watch wx-notice' },
    h('h2', { class: 'wx-list-title' }, c.noticeTitle),
    h('p', { class: 'wx-watch__caption' }, c.noticeCaption),
    h(
      'ul',
      { class: 'wx-watch__list' },
      ...items.map((n) =>
        h(
          'li',
          { class: 'wx-notice__row' },
          h('span', { class: 'wx-row__what' }, n.text),
          h(
            'span',
            { class: 'wx-unfinished__pair' },
            h('span', { class: 'wx-watch__pill wx-watch__pill--guess', 'aria-label': `${c.noticeGuess}: ${STORY_COPY.willNotice[n.guess]}` }, STORY_COPY.willNotice[n.guess]),
            h('span', { class: 'wx-row__arrow', 'aria-hidden': 'true' }, '→'),
            h('span', { class: 'wx-watch__pill wx-watch__pill--really', 'aria-label': `${c.noticeReally}: ${STORY_COPY.noticed[n.really]}` }, STORY_COPY.noticed[n.really]),
          ),
        ),
      ),
    ),
  )
}

export const weatherScreen: Screen = (root, ctx) => {
  const d = save()
  const t = now()
  const entries = weatherEntries(d)
  let story: OverlayHandle | null = null
  let lastPick = -Infinity
  const pick = (id: string) => {
    const at = performance.now()
    if (at - lastPick < 400) return
    lastPick = at
    audio.tap()
    story?.close()
    story = openStoneStory(id, {
          goTo: ctx.navigate,
      onClose: () => {
        story = null
      },
    })
  }

  let chart: WeatherChart | null = null
  const body: HTMLElement[] = []
  if (entries.length < WEATHER_MIN) {
    // Three slots: the ones she has show their forecast → real weather; the rest wait, dashed.
    const slots = h('div', { class: 'wx-slots', 'aria-hidden': 'true' })
    for (let i = 0; i < WEATHER_MIN; i++) {
      const e = entries[i]
      slots.appendChild(
        e
          ? h('span', { class: 'wx-slot is-filled' }, weatherIcon(e.forecast, 30), h('span', { class: 'wx-slot__arrow' }, '→'), weatherIcon(e.really, 30))
          : h('span', { class: 'wx-slot' }),
      )
    }
    const empty = emptyState({
      icon: h('span', { class: 'wx-empty-art' }, weatherIcon(7, 34), h('span', { class: 'wx-empty-art__arrow' }, '→'), weatherIcon(1, 34)),
      title: c.emptyTitle,
      text: c.emptyHave(entries.length),
      action: button(c.logOne, { icon: 'stone', size: 'big', onClick: () => ctx.navigate('/log') }),
    })
    empty.insertBefore(slots, empty.lastChild)
    body.push(empty)
  } else {
    body.push(
      h(
        'section',
        { class: 'wx-sign' },
        h(
          'div',
          { class: 'wx-sign__head' },
          h('span', { class: 'wx-sign__vane', 'aria-hidden': 'true' }, icon('weather', 40)),
          h('p', { class: 'wx-sign__caption' }, c.caption),
        ),
      ),
    )
    chart = weatherChart(entries, t, pick)
    body.push(
      h(
        'section',
        { class: 'wx-card' },
        h(
          'div',
          { class: 'wx-legend', 'aria-hidden': 'true' },
          h('span', { class: 'wx-legend__item' }, h('span', { class: 'wx-legend__dot wx-legend__dot--forecast' }), c.legendForecast),
          h('span', { class: 'wx-legend__item' }, h('span', { class: 'wx-legend__dot wx-legend__dot--really' }), c.legendReally),
        ),
        chart.el,
        h('p', { class: 'wx-card__hint' }, c.tapHint),
      ),
      h(
        'section',
        { class: 'wx-list-wrap' },
        h('h2', { class: 'wx-list-title' }, c.listTitle),
        h('div', { class: 'wx-list' }, ...entries.map((e) => row(e, t, pick))),
      ),
    )
  }

  const unfinished = unfinishedList(d, t, pick)
  if (unfinished) body.push(unfinished)
  body.push(watchTally(d))
  const notice = noticeList(d)
  if (notice) body.push(notice)

  root.appendChild(
    screenLayout({
      class: 'weather-screen',
      title: c.title,
      back: () => ctx.back('/camp'),
      backLabel: c.back,
      tone: 'ridge',
      body,
    }),
  )

  return () => {
    story?.close()
    chart?.destroy()
  }
}
