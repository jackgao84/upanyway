/**
 * The goat's story, for grown-ups (#/parent/story; courage update, part 5): where each chapter is,
 * exactly what the next one waits for (model/story.ts chapterWait), "Open the next chapter now", the
 * optional "Festival opens on" date, and the advice they typed for the goat (read-only).
 */
import { now, save } from '../../app/context'
import type { Screen } from '../../app/router'
import { chapterById } from '../../content/goatStory'
import { chapterIndex, chapterNumber, chapterWait, nextClosedChapter, openNextChapter, setFestivalDate } from '../../model/story'
import { CHAPTER_IDS, type ChapterId } from '../../storage/schema'
import { button, setDisabled, toast } from '../../ui/components'
import { h } from '../../ui/dom'
import { PARENT_STORY_COPY } from './copy'
import { mutate, panel, para, parentLayout, shortDate, tag } from './parts'

const c = PARENT_STORY_COPY

function partName(id: ChapterId): string {
  if (id === 'festival') return c.festival
  return `${c.chapter(chapterNumber(id))}: ${chapterById(id)?.title ?? ''}`
}

export const parentStoryScreen: Screen = (root, ctx) => {
  const t = now()
  const parts = h('ul', { class: 'pp-story__parts' })
  const next = h('div', { class: 'pp-story__next' })
  const advice = h('div', { class: 'pp-story__advice' })

  const openBtn = button(c.openNow, {
    icon: 'next',
    variant: 'secondary',
    onClick: () => {
      const opened = mutate((d) => openNextChapter(d, now()))
      if (opened) toast(c.openedNow(partName(opened)), { icon: 'festival', tone: 'sun' })
      render()
    },
  })

  const dateInput = h('input', { class: 'field__input pp-story__date', type: 'date', 'aria-label': c.dateLabel }) as HTMLInputElement
  const dateSave = button(c.dateSave, {
    icon: 'check',
    onClick: () => {
      const v = dateInput.value
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) {
        toast(c.dateBad, { icon: 'info' })
        return
      }
      mutate((d) => setFestivalDate(d, v))
      toast(c.dateSaved(v), { icon: 'check', tone: 'leaf' })
      render()
    },
  })
  const dateClear = button(c.dateClear, {
    variant: 'ghost',
    onClick: () => {
      mutate((d) => setFestivalDate(d, ''))
      dateInput.value = ''
      toast(c.dateCleared, { icon: 'check' })
      render()
    },
  })

  function render(): void {
    const d = save()
    parts.replaceChildren(
      ...CHAPTER_IDS.map((id) => {
        const opened = d.story.opened[id]
        const played = d.story.played[id]
        const state = played
          ? id === 'festival'
            ? c.stateFestivalPlayed(shortDate(played, t))
            : c.statePlayed(shortDate(played, t))
          : opened
            ? c.stateOpen(shortDate(opened, t))
            : c.stateWaiting
        return h(
          'li',
          { class: 'pp-story__part', dataset: { part: id } },
          h('strong', null, partName(id)),
          tag(state, played ? 'leaf' : opened ? 'sun' : 'paper'),
        )
      }),
    )
    const w = chapterWait(d, t)
    if (!w) next.replaceChildren(para(c.nextAll))
    else {
      const needs: string[] = []
      if (w.needPlay) {
        const prev = CHAPTER_IDS[chapterIndex(w.id) - 1]
        needs.push(prev === 'festival' ? c.needFestival : c.needPlay(partName(prev)))
      }
      if (w.needProgress) needs.push(c.needProgress(w.needProgress))
      if (w.needDays) needs.push(c.needDays(w.needDays))
      if (w.needDate) needs.push(c.needDate(w.needDate))
      next.replaceChildren(
        para(c.nextLead(partName(w.id))),
        needs.length ? h('ul', { class: 'pp-story__needs' }, ...needs.map((n) => h('li', null, n))) : para(c.ready),
      )
    }
    setDisabled(openBtn, nextClosedChapter(d) === null)
    dateInput.value = d.story.festivalOpensOn
    advice.replaceChildren(
      d.story.advice.length
        ? h(
            'ul',
            { class: 'pp-story__quotes' },
            ...[...d.story.advice].reverse().map((a) => h('li', null, h('span', null, `“${a.text}”`), h('span', { class: 'pp-story__when' }, `${partName(a.chapter)} · ${shortDate(a.at, t)}`))),
          )
        : para(c.adviceNone),
    )
  }
  render()

  root.appendChild(
    parentLayout(ctx, {
      title: c.title,
      class: 'parent--story',
      body: [
        h('p', { class: 'pp-page-lead' }, c.lead),
        save().testMode ? h('p', { class: 'callout pp-test-note' }, c.testNote) : null,
        panel({ title: c.partsTitle, icon: 'book' }, parts),
        panel({ title: c.nextTitle, icon: 'festival' }, next, h('div', { class: 'pp-story__open' }, openBtn, para(c.openNowHint, 'pp-story__hint'))),
        panel({ title: c.dateTitle, icon: 'sun', lead: c.dateLead }, h('div', { class: 'pp-story__date-row' }, dateInput, dateSave, dateClear)),
        panel({ title: c.adviceTitle, icon: 'pencil', lead: c.adviceLead }, advice),
      ],
    }),
  )
}
