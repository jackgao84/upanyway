/**
 * Read the cairn (#/parent/cairn): her brave things in her own words, read-only — so grown-ups can
 * notice the try and cheer. Done brave things show the forecast → how scary it really was, how it
 * went, what she was worried might happen, what happened and what she learned. Plans show their
 * words, forecast and worry only: never a date,
 * never how often she said "Not today" (notTodayCount is not read here at all), never a nudge.
 * A gentle card points to How to cheer before any of it.
 *
 * v6 (the grown-ups' read-out): her optional answers about showing something before it feels finished
 * (how finished it felt, her guess whether anyone would notice a slip, whether anyone did, what she'd
 * tell a friend) show on each brave thing she answered them for, and a plan shows the no-more-changes
 * day she picked. Her answers only: never a total, a rate or a comparison.
 */
import { now, save } from '../../app/context'
import type { Screen } from '../../app/router'
import { activeProjects, nextToTry, restingProjects } from '../../model/projects'
import { totalStones } from '../../model/stones'
import type { BraveThing, Project } from '../../storage/schema'
import { button, emptyState } from '../../ui/components'
import { h } from '../../ui/dom'
import { icon, weatherIcon, weatherLabel } from '../../ui/icons'
import { PARENT_COPY } from './copy'
import { newestFirst, panel, parentLayout, parentPath, shortDate, tag } from './parts'
import { lockDayWords } from '../plans'

const c = PARENT_COPY.cairn

const OUTCOME_TONE = { nailed: 'leaf', wobbly: 'sun', flopped: 'plum' } as const
const OUTCOME_ICON = { nailed: 'check', wobbly: 'heart', flopped: 'stillhere' } as const

/** One side of "Forecast → Really": the weather icon, its name and the number. */
function weather(label: string, level: number): HTMLElement {
  return h(
    'div',
    { class: 'pp-weather' },
    h('span', { class: 'pp-weather__label' }, label),
    weatherIcon(level, 44),
    h('span', { class: 'pp-weather__name' }, weatherLabel(level)),
    h('span', { class: 'pp-weather__num' }, c.scale(level)),
  )
}

function doneItem(b: BraveThing, today: Date): HTMLElement {
  const date = shortDate(b.doneAt ?? b.createdAt, today)
  const tags = [b.oops ? tag(c.oops, 'sun', 'oops') : null, b.outcome ? tag(c.outcome[b.outcome], OUTCOME_TONE[b.outcome], OUTCOME_ICON[b.outcome]) : null]
  return h(
    'li',
    { class: 'pp-item pp-brave' },
    h('div', { class: 'pp-item__top' }, h('span', { class: 'pp-item__date' }, date), h('span', { class: 'pp-brave__tags' }, ...tags)),
    h('p', { class: 'pp-brave__text' }, b.text),
    h(
      'div',
      { class: 'pp-compare', role: 'group', 'aria-label': c.compareLabel(b.forecast, b.really ?? b.forecast) },
      weather(c.forecast, b.forecast),
      h('span', { class: 'pp-compare__arrow', 'aria-hidden': 'true' }, icon('next', 26)),
      typeof b.really === 'number' ? weather(c.really, b.really) : h('div', { class: 'pp-weather pp-weather--none' }, c.noReally),
    ),
    worried(b),
    showing(b),
    b.whatHappened?.trim() ? h('p', { class: 'pp-brave__story' }, h('strong', null, c.happened), ' ', b.whatHappened.trim()) : null,
    b.learned?.trim() ? h('p', { class: 'pp-brave__story pp-brave__learned' }, h('strong', null, c.learned), ' ', b.learned.trim()) : null,
  )
}

/** Her optional answers about showing something unfinished, each only when she gave it. */
function showing(b: BraveThing): HTMLElement | null {
  const line = (label: string, text: string, cls: string) => h('p', { class: `pp-brave__story ${cls}` }, h('strong', null, label), ' ', text)
  const parts = [
    typeof b.finished === 'number' ? h('p', { class: 'pp-brave__story pp-brave__finished' }, c.finished(b.finished)) : null,
    b.willNotice ? line(c.guess, c.willNotice[b.willNotice], 'pp-brave__guess') : null,
    b.noticed ? line(c.noticed, c.noticedAnswer[b.noticed], 'pp-brave__noticed') : null,
    b.friendWords ? line(c.friend, b.friendWords, 'pp-brave__friend') : null,
  ].filter(Boolean) as HTMLElement[]
  return parts.length ? h('div', { class: 'pp-brave__showing' }, ...parts) : null
}

/** Her answer to "What are you worried might happen?", when she gave one (her cairn shows it too). */
function worried(b: BraveThing): HTMLElement | null {
  const w = b.worry?.trim()
  return w ? h('p', { class: 'pp-brave__story pp-brave__worry' }, h('strong', null, c.worried), ' ', w) : null
}

function planItem(b: BraveThing): HTMLElement {
  return h(
    'li',
    { class: 'pp-item pp-plan' },
    h('span', { class: 'pp-plan__weather', 'aria-hidden': 'true' }, weatherIcon(b.forecast, 40)),
    h(
      'div',
      { class: 'pp-plan__words' },
      h('p', { class: 'pp-plan__text' }, b.text),
      h(
        'p',
        { class: 'pp-plan__forecast' },
        c.forecastLine(weatherLabel(b.forecast), b.forecast),
        b.oops ? h('span', { class: 'pp-plan__tag' }, ' · ', c.oops) : null,
        b.smallerOf ? h('span', { class: 'pp-plan__tag' }, ' · ', c.smaller) : null,
      ),
      worried(b),
      showing(b),
      b.lockOn ? h('p', { class: 'pp-brave__story pp-plan__lock' }, c.lockDay(lockDayWords(b.lockOn))) : null,
    ),
  )
}

/** A project and her goes, newest first. No dates and no totals: nothing here to check up on. */
function projectItem(p: Project): HTMLElement {
  const next = nextToTry(p)
  return h(
    'li',
    { class: 'pp-item pp-project' },
    h('p', { class: 'pp-brave__text' }, p.text),
    p.restingSince ? h('p', { class: 'pp__text pp__text--faint' }, c.projectAway) : null,
    next && !p.restingSince ? h('p', { class: 'pp-brave__story' }, h('strong', null, c.projectNext), ' ', next) : null,
    ...[...p.goes].reverse().map((g) => h('p', { class: 'pp-brave__story' }, h('strong', null, c.projectGo), ' ', g.happened)),
  )
}

export const readCairnScreen: Screen = (root, ctx) => {
  const d = save()
  const today = now()
  const done = newestFirst(
    d.brave.filter((b) => b.status === 'done'),
    (b) => b.doneAt ?? b.createdAt,
  )
  // Plans in the order she made them: no dates, no "oldest first" pressure either way.
  const plans = d.brave.filter((b) => b.status === 'planned')
  const stones = totalStones(d)
  const letterStones = d.letters.filter((l) => l.stoneDay).length
  const compared = done.filter((b) => typeof b.really === 'number')
  const calmer = compared.filter((b) => (b.really as number) < b.forecast).length

  const stat = (n: number, text: string, iconName: 'cairn' | 'heart' | 'letter', tone: string) =>
    h('div', { class: 'pp-stat', dataset: { tone } }, h('span', { class: 'pp-stat__icon', 'aria-hidden': 'true' }, icon(iconName, 30)), h('span', { class: 'pp-stat__num' }, String(n)), h('span', { class: 'pp-stat__text' }, text))

  const summary = h(
    'div',
    { class: 'pp-stats' },
    stat(stones, c.stonesWord(stones), 'cairn', 'leaf'),
    stat(done.length, c.doneWord(done.length), 'heart', 'coral'),
    letterStones ? stat(letterStones, c.letterWord(letterStones), 'letter', 'sun') : null,
  )

  const cheer = h(
    'div',
    { class: 'callout pp-cheer-card', dataset: { tone: 'coral' } },
    icon('heart', 32),
    h(
      'div',
      { class: 'pp-cheer-card__text' },
      h('strong', { class: 'pp-cheer-card__title' }, c.cheerTitle),
      h('p', null, c.cheerText),
      button(c.cheerLink, { variant: 'secondary', icon: 'book', onClick: () => ctx.navigate(parentPath('cheer')) }),
    ),
  )

  const anyShowing = d.brave.some((b) => typeof b.finished === 'number' || b.willNotice || b.noticed || b.friendWords)
  const donePanel = panel(
    { title: c.doneTitle, icon: 'cairn', tone: 'leaf', lead: compared.length ? c.weather(calmer, compared.length) : undefined },
    anyShowing ? h('p', { class: 'pp__text pp__text--faint pp-showing-note' }, c.showingNote) : null,
    done.length ? h('ul', { class: 'pp-list' }, ...done.map((b) => doneItem(b, today))) : emptyState({ icon: 'cairn', title: c.noneDone, text: c.noneDoneText }),
  )

  const plansPanel = panel(
    { title: c.plansTitle, icon: 'plans', tone: 'sky', lead: c.plansNote },
    plans.length ? h('ul', { class: 'pp-list' }, ...plans.map(planItem)) : h('p', { class: 'pp__text pp__text--faint' }, c.nonePlans),
  )

  const projects = [...activeProjects(d), ...restingProjects(d)]
  const projectsPanel = projects.length
    ? panel({ title: c.projectsTitle, icon: 'rope', tone: 'sun', lead: c.projectsNote }, h('ul', { class: 'pp-list' }, ...projects.map(projectItem)))
    : null

  // Words only: these pages never open that store, not even to say whether it holds anything.
  const hardPanel = panel({ title: c.hardTitle, icon: 'info', tone: 'sky', class: 'pp-hard' }, h('p', { class: 'pp__text' }, c.hardText))

  root.appendChild(
    parentLayout(ctx, {
      title: c.title,
      class: 'parent--cairn',
      body: [h('p', { class: 'pp-page-lead' }, c.lead), summary, cheer, projectsPanel, donePanel, plansPanel, hardPanel],
    }),
  )
}
