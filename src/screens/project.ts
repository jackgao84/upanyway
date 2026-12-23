/**
 * Projects (Decision 106): something real she keeps coming back to.
 *
 * - #/project/new      what she is working on (one question).
 * - #/project/:id      the project: what she said she'd try next, two buttons (write down a go, show it to
 *                      someone), and the rope: every go and every time she showed it, newest first.
 * - #/project/:id/go   after a go: what happened, then (optional) what she'll try next.
 * - #/projects         the ones she put away, from Looking back.
 *
 * Nothing here counts, dates a gap or asks where she has been, and a go earns nothing. "Show it to someone"
 * is the log flow (an ordinary brave thing, one stone) and leaves the project open.
 */
import './log/log.css'
import './project/project.css'
import { now, save, update } from '../app/context'
import type { Screen } from '../app/router'
import { GO_CHIPS, NEXT_CHIPS, PROJECT_CHIPS } from '../content/projectChips'
import { goatVoice } from '../model/goatVoice'
import { addGo, canStartProject, nextToTry, pickUp, projectById, putAway, restingProjects, ropeMarks, showings, startProject, type RopeMark } from '../model/projects'
import { MAX_GO_CHARS, MAX_PROJECT_CHARS } from '../storage/schema'
import { button, progressDots, rowButton, screenLayout, setDisabled, sheet, toast, type OverlayHandle } from '../ui/components'
import { h } from '../ui/dom'
import { openStoneStory } from './cairn/story'
import { dayPhrase } from './flops/when'
import { LOG_COPY } from './log/copy'
import { noteProject, takeProjectNews } from './log/events'
import { answerField, chipFor, clean, question, quickChips } from './log/fields'
import { goatSpot } from './log/goatSpot'
import { PROJECT_COPY } from './project/copy'

/** The same window the kit's buttons use for an accidental second tap. */
const DOUBLE_TAP_MS = 380

const path = (id: string): string => `/project/${encodeURIComponent(id)}`

function focusQuestion(root: HTMLElement): void {
  try {
    root.querySelector<HTMLElement>('.log__q')?.focus({ preventScroll: true })
  } catch {
    // Old WebKit without focus options: focusing would scroll, and the page is already at the top.
  }
}

/** A line of her own with quick picks under it, and the button that needs the line (or doesn't). */
function lineStep(o: {
  label: string
  placeholder: string
  max: number
  value: string
  picks: readonly string[]
  picksLabel: string
  required: HTMLElement | null
  set: (v: string) => void
  onEnter: () => void
}): HTMLElement[] {
  const sync = (v: string) => {
    o.set(v)
    if (o.required) setDisabled(o.required, !clean(v))
  }
  const field = answerField({
    label: o.label,
    value: o.value,
    placeholder: o.placeholder,
    maxLength: o.max,
    onInput: (v) => {
      sync(v)
      quick.setSelected(chipFor(o.picks, v))
    },
    onEnter: () => {
      field.input.blur()
      o.onEnter()
    },
  })
  field.classList.add('log-field')
  const quick = quickChips(o.picks, o.value, o.picksLabel, (v) => {
    field.setValue(v)
    sync(v)
  })
  sync(o.value)
  return [field, quick]
}

export const startProjectScreen: Screen = (root, ctx) => {
  const c = PROJECT_COPY.start
  if (!canStartProject(save())) {
    ctx.navigate('/plans', { replace: true })
    return
  }
  let text = ''
  let done = false
  const start = () => {
    if (done || !clean(text)) return
    done = true
    let id = ''
    update((d) => {
      id = startProject(d, text, now())?.id ?? ''
    })
    if (!id) {
      // Another tab started a third one meanwhile: her words stay here.
      done = false
      toast(c.full)
      return
    }
    noteProject('projectStarted')
    ctx.navigate(path(id), { replace: true })
  }
  const go = button(c.save, { size: 'big', onClick: start })
  root.appendChild(
    screenLayout({
      class: 'log project-start',
      narrow: true,
      back: () => ctx.back('/plans'),
      backLabel: PROJECT_COPY.back,
      body: [
        h(
          'div',
          { class: 'ask log-ask' },
          ...question(c.q, c.hint),
          ...lineStep({ label: c.label, placeholder: c.placeholder, max: MAX_PROJECT_CHARS, value: '', picks: PROJECT_CHIPS, picksLabel: c.hint, required: go, set: (v) => (text = v), onEnter: start }),
        ),
      ],
      footer: [go],
    }),
  )
  focusQuestion(root)
}

export const goScreen: Screen = (root, ctx) => {
  const c = PROJECT_COPY.go
  const id = ctx.params.id ?? ''
  const project = projectById(save(), id)
  if (!project || project.restingSince) {
    ctx.navigate(project ? path(id) : '/plans', { replace: true })
    return
  }
  const wasNext = nextToTry(project)
  let happened = ''
  let next = ''
  let done = false

  const finish = () => {
    if (done || !clean(happened)) return
    done = true
    let saved = false
    update((d) => {
      saved = !!addGo(d, id, { happened, next }, now())
    })
    if (saved) noteProject('goLogged')
    ctx.back(path(id))
  }

  function show(step: 'happened' | 'next'): void {
    const first = step === 'happened'
    // The next page's buttons sit where these were: the second tap of a double tap is not an answer to it.
    const shownAt = performance.now()
    const tooSoon = () => performance.now() - shownAt < DOUBLE_TAP_MS
    const forward = () => {
      if (tooSoon()) return
      if (!first) finish()
      else if (clean(happened)) show('next')
    }
    const main = button(first ? c.next : c.save, { size: 'big', iconEnd: first ? 'next' : undefined, onClick: forward })
    const page = screenLayout({
      class: `log project-go project-go--${step}`,
      narrow: true,
      back: () => {
        if (tooSoon()) return
        if (first) ctx.back(path(id))
        else show('happened')
      },
      backLabel: c.back,
      top: progressDots(2, first ? 0 : 1),
      body: [
        h('p', { class: 'project-go__what' }, (project as NonNullable<typeof project>).text),
        h(
          'div',
          { class: 'ask log-ask' },
          ...(first ? question(c.q, wasNext ? c.last(wasNext) : c.hint) : question(c.nextQ, c.nextHint)),
          ...(first
            ? lineStep({ label: c.label, placeholder: c.placeholder, max: MAX_GO_CHARS, value: happened, picks: GO_CHIPS, picksLabel: c.hint, required: main, set: (v) => (happened = v), onEnter: forward })
            : lineStep({ label: c.nextLabel, placeholder: c.nextPlaceholder, max: MAX_GO_CHARS, value: next, picks: NEXT_CHIPS, picksLabel: c.nextHint, required: null, set: (v) => (next = v), onEnter: forward })),
        ),
      ],
      footer: [main],
    })
    root.replaceChildren(page)
    root.scrollTop = 0
    focusQuestion(root)
  }
  show('happened')
  return () => {
    done = true
  }
}

export const projectScreen: Screen = (root, ctx) => {
  const c = PROJECT_COPY.page
  const id = ctx.params.id ?? ''
  const found = projectById(save(), id)
  if (!found) {
    ctx.navigate('/plans', { replace: true })
    return
  }
  const project = found
  const d = save()
  const t = now()
  let open: OverlayHandle | null = null
  const spot = goatSpot(d.profile)
  const resting = !!project.restingSince

  const next = nextToTry(project)
  /** The newest go's idea already heads the page. */
  const newest = project.goes[project.goes.length - 1]

  const mark = (m: RopeMark): HTMLElement => {
    const when = dayPhrase(m.at, t)
    if (m.kind === 'go') {
      return h(
        'li',
        { class: 'rope__mark' },
        h('p', { class: 'rope__words' }, m.go.happened),
        m.go.next && (m.go !== newest || resting) ? h('p', { class: 'rope__next' }, c.nextWas(m.go.next)) : null,
        h('p', { class: 'rope__when' }, when.charAt(0).toUpperCase() + when.slice(1)),
      )
    }
    const how = m.brave.outcome ? LOG_COPY.outcome[m.brave.outcome] : ''
    return h(
      'li',
      { class: 'rope__mark rope__mark--shown' },
      rowButton({
        title: m.brave.text,
        note: [c.shown, how, when].filter(Boolean).join(' · '),
        id: m.brave.id,
        onClick: () => {
          open?.close()
          open = openStoneStory(m.brave.id)
        },
      }),
    )
  }

  const askAway = () => {
    open?.close()
    open = sheet({
      title: `${c.away}?`,
      body: [h('p', null, c.awayText)],
      actions: [
        { label: c.awayNo, variant: 'secondary' },
        {
          label: c.awayYes,
          onClick: () => {
            update((dd) => putAway(dd, id, now()))
            ctx.back('/plans')
          },
        },
      ],
    })
  }

  const planned = showings(d, id).planned
  const room = canStartProject(d)

  root.appendChild(
    screenLayout({
      class: 'project' + (resting ? ' project--resting' : ''),
      title: c.title,
      back: () => ctx.back('/plans'),
      // She may have come from her plans, a stone's story or the ones she put away.
      backLabel: PROJECT_COPY.go.back,
      body: [
        h('h2', { class: 'project__name' }, project.text),
        spot.el,
        resting
          ? h(
              'div',
              { class: 'project__resting' },
              h('p', { class: 'group__empty' }, room ? c.resting : `${c.resting} ${c.noRoom}`),
              room
                ? button(c.pickUp, {
                    variant: 'secondary',
                    class: 'project__pickup',
                    onClick: () => {
                      update((dd) => {
                        pickUp(dd, id)
                      })
                      ctx.navigate(path(id), { replace: true })
                    },
                  })
                : null,
            )
          : h(
              'div',
              { class: 'project__now' },
              next ? h('div', { class: 'project__next' }, h('span', { class: 'group__title' }, c.next), h('p', { class: 'project__next-words' }, next)) : null,
              h(
                'div',
                { class: 'project__actions' },
                button(c.go, { size: 'big', class: 'project__go', onClick: () => ctx.navigate(`${path(id)}/go`) }),
                button(c.show, { variant: 'secondary', size: 'big', class: 'project__show', onClick: () => ctx.navigate(`/log?project=${encodeURIComponent(id)}`) }),
              ),
              h('p', { class: 'project__show-note' }, c.showNote),
            ),
        planned.length
          ? h('section', { class: 'group' }, h('h3', { class: 'group__title' }, c.waiting), ...planned.map((b) => rowButton({ title: b.text, class: 'project__planned', id: b.id, onClick: () => ctx.navigate('/plans') })))
          : null,
        h(
          'section',
          { class: 'group' },
          h('h3', { class: 'group__title' }, c.rope),
          h('ol', { class: 'rope' }, ...ropeMarks(d, project).map(mark), h('li', { class: 'rope__mark rope__mark--start' }, h('p', { class: 'rope__when' }, c.started(dayPhrase(project.createdAt, t))))),
          project.goes.length ? null : h('p', { class: 'group__empty' }, c.empty),
        ),
        resting ? null : button(c.away, { variant: 'ghost', class: 'project__away', onClick: askAway }),
      ],
    }),
  )

  const news = takeProjectNews()
  const line = news === 'projectStarted' ? goatVoice().pick('projectStarted') : news === 'goLogged' ? goatVoice().pick('goLogged') : null
  const timer = line ? setTimeout(() => spot.talk(line), 450) : undefined

  return () => {
    clearTimeout(timer)
    open?.close()
    spot.destroy()
  }
}

export const putAwayScreen: Screen = (root, ctx) => {
  const c = PROJECT_COPY.away
  const list = restingProjects(save())
  root.appendChild(
    screenLayout({
      class: 'looking-back',
      title: c.title,
      back: () => ctx.back('/looking-back'),
      backLabel: c.back,
      body: [
        h(
          'section',
          { class: 'group' },
          ...(list.length
            ? list.map((p) => rowButton({ title: p.text, id: p.id, class: 'project-row', onClick: () => ctx.navigate(path(p.id)) }))
            : [h('p', { class: 'group__empty' }, c.empty)]),
        ),
      ],
    }),
  )
}
