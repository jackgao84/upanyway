/**
 * Something hard (Decision 107): a page to write down a hard thing without anyone judging it.
 *
 * - #/hard         write something, what she kept (closed: a row says only when), who can see it.
 * - #/hard/write   her words → keep it, show a grown-up, or let it go. Nothing is stored before she picks.
 * - #/hard/:id     one she kept.
 *
 * Showing makes a card to hand over: how she wants to start, her words (or not), and a few lines for the
 * grown-up. Nothing here touches the save: no stone, badge, count or note that she was here. The words live in
 * storage/hardThings.ts, on this device only (undecided ones in memory: model/hardSession.ts). Nobody is told, and the page says so, so the line about telling
 * a trusted grown-up is on every step.
 */
import './log/log.css'
import './hard/hard.css'
import { deviceWord, goatAvatar, now, save } from '../app/context'
import type { Screen } from '../app/router'
import { goatVoice, type SpokenLine } from '../model/goatVoice'
import { hardSession, type HardSession } from '../model/hardSession'
import { MAX_HARD_CHARS } from '../storage/hardThings'
import { button, modal, rowButton, screenLayout, setDisabled, textField, toast } from '../ui/components'
import { h, prefersReducedMotion } from '../ui/dom'
import { goatBubble } from '../ui/goatBubble'
import { icon } from '../ui/icons'
import { dayPhrase } from './flops/when'
import { HARD_COPY } from './hard/copy'
import { question } from './log/fields'
import { goatSpot } from './log/goatSpot'

const c = HARD_COPY

/** The same window the kit's buttons use for an accidental second tap. */
const DOUBLE_TAP_MS = 380
/** How long her words take to fade when she lets them go. */
const FADE_MS = 1100

const safeLine = (): HTMLElement => h('div', { class: 'callout callout--care hard__safe' }, icon('heart', 28), h('p', null, c.safe))
const words = (text: string): HTMLElement => h('p', { class: 'hard__words' }, text)

/** Taps count only once a new step has been up for a moment: the second tap of a double tap isn't an answer. */
function steady(): (fn: () => void) => () => void {
  const at = performance.now()
  return (fn) => () => {
    if (performance.now() - at >= DOUBLE_TAP_MS) fn()
  }
}

function open(root: HTMLElement, page: HTMLElement): void {
  root.replaceChildren(page)
  root.scrollTop = 0
  try {
    root.querySelector<HTMLElement>('.log__q')?.focus({ preventScroll: true })
  } catch {
    // Old WebKit without focus options: the page is already at the top.
  }
}

/** Her words fade, then `then` runs. */
function fade(root: HTMLElement, then: () => void): ReturnType<typeof setTimeout> {
  root.querySelector('.hard')?.classList.add('is-going')
  return setTimeout(then, prefersReducedMotion() ? 0 : FADE_MS)
}

/** "Is it back with you?" → `yes`, which shows her words. */
function askReturned(root: HTMLElement, session: HardSession, back: () => void, yes: () => void): void {
  const s = c.show
  const tap = steady()
  open(
    root,
    screenLayout({
      class: 'log hard hard--returned',
      narrow: true,
      back: tap(back),
      backLabel: s.back,
      body: [h('div', { class: 'ask log-ask' }, ...question(s.returned.q(deviceWord()), s.returned.hint))],
      footer: [
        button(s.returned.yes, {
          size: 'big',
          onClick: tap(() => {
            session.handed = false
            yes()
          }),
        }),
      ],
    }),
  )
}

/** A page with only a way back, while the browser is asked (and a line when it couldn't answer). */
function waitPage(root: HTMLElement, back: () => void, backLabel: string, note?: string): void {
  open(root, screenLayout({ class: 'log hard hard--wait', narrow: true, back, backLabel, body: note ? [h('p', { class: 'group__empty' }, note)] : [] }))
}

/**
 * Pick how to start → the card to hand over → "is it back with you?" → `done`, which shows her words. Once a
 * card has been up, the way back goes through that question too: whoever holds the iPad then may be the
 * grown-up, and one card promises "without what you wrote".
 */
function showSteps(root: HTMLElement, session: HardSession, text: string, done: () => void): void {
  const s = c.show
  const returned = () => askReturned(root, session, pick, done)
  const pick = () => {
    const tap = steady()
    open(
      root,
      screenLayout({
        class: 'log hard hard--pick',
        narrow: true,
        back: tap(() => (session.handed ? returned() : done())),
        backLabel: s.back,
        body: [
          h('div', { class: 'ask log-ask' }, ...question(s.q, s.hint(deviceWord()))),
          h('div', { class: 'group' }, ...s.openers.map((o) => rowButton({ title: o.text, note: o.words ? s.withWords : s.noWords, class: 'hard__opener', onClick: tap(() => card(o)) }))),
          safeLine(),
        ],
      }),
    )
  }
  const card = (o: (typeof s.openers)[number]) => {
    session.handed = true
    const tap = steady()
    open(
      root,
      screenLayout({
        class: 'log hard hard--card',
        narrow: true,
        back: tap(pick),
        backLabel: s.back,
        body: [
          h('h1', { class: 'hard__opening log__q', tabindex: '-1' }, o.text),
          o.words ? words(text) : null,
          h('section', { class: 'hard__grownup' }, h('h2', { class: 'group__title' }, s.grownup), h('p', null, s.grownupText)),
        ],
        footer: [button(s.done, { size: 'big', onClick: tap(returned) })],
      }),
    )
  }
  pick()
}

/**
 * Deleting can't be undone, so its yes ignores the second tap of a double tap on "Let it go" (the question
 * can open right under her finger).
 */
function askLetGo(): Promise<boolean> {
  return new Promise((resolve) => {
    const at = performance.now()
    let yes = false
    modal({
      title: c.letGo.title,
      body: h('p', null, c.letGo.text),
      dismissible: true,
      class: 'modal--confirm',
      onClose: () => resolve(yes),
      actions: [
        { label: c.letGo.no, variant: 'secondary' },
        {
          label: c.letGo.yes,
          onClick: () => {
            yes = performance.now() - at >= DOUBLE_TAP_MS
            return yes
          },
        },
      ],
    })
  })
}

export const hardScreen: Screen = (root, ctx) => {
  let gone = false
  const session = hardSession(save())
  const spot = goatSpot(save().profile)
  const write = h('div', { class: 'hard__start' })
  const drawWrite = () => {
    const waiting = session.draft.trim() !== ''
    write.replaceChildren(
      button(waiting ? c.carryOn : c.write, { size: 'big', class: 'hard__write', onClick: () => ctx.navigate('/hard/write') }),
      ...(waiting ? [h('p', { class: 'group__empty' }, c.stillHere)] : []),
    )
  }
  drawWrite()
  const list = h('section', { class: 'group hard__kept', hidden: true })
  root.appendChild(
    screenLayout({
      class: 'hard hard--home',
      title: c.title,
      back: () => ctx.navigate('/camp', { replace: true, orBack: true }),
      backLabel: c.back,
      body: [
        h('p', { class: 'hard__intro' }, c.intro),
        session.test ? h('p', { class: 'group__empty hard__test' }, c.test) : null,
        spot.el,
        write,
        list,
        safeLine(),
        h('section', { class: 'group hard__who' }, h('h2', { class: 'group__title' }, c.who.title), h('p', { class: 'group__empty' }, c.who.text(deviceWord()))),
      ],
    }),
  )

  // She may have left while one was still being kept: wait, so the list and the button are both right.
  const saving = session.saving
  void Promise.resolve(saving)
    .then(() => session.box.list())
    .then((things) => {
      if (gone) return
      if (saving) drawWrite()
      if (things?.length === 0) return
      list.hidden = false
      const t = now()
      list.append(
        ...(things ? [h('h2', { class: 'group__title' }, c.kept)] : []),
        ...(things
          ? things.map((x) => rowButton({ title: c.written(dayPhrase(x.at, t)), id: x.id, class: 'hard__row', onClick: () => ctx.navigate(`/hard/${encodeURIComponent(x.id)}`) }))
          : [h('p', { class: 'group__empty' }, c.cantRead)]),
      )
    })

  const said = session.news
  session.news = null
  const timer = said ? setTimeout(() => spot.talk(said === 'hardKept' ? goatVoice().pick('hardKept') : goatVoice().pick('hardLetGo')), 450) : undefined

  return () => {
    gone = true
    clearTimeout(timer)
    spot.destroy()
  }
}

export const hardWriteScreen: Screen = (root, ctx) => {
  const session = hardSession(save())
  const profile = save().profile
  const bubble = goatBubble({ avatar: () => goatAvatar(profile.look), name: profile.goatName })
  let line: SpokenLine | null = null
  let busy = false
  let gone = false
  let timer: ReturnType<typeof setTimeout> | undefined
  const text = () => session.draft.trim()

  const leave = (what: 'hardKept' | 'hardLetGo') => {
    if (gone) return
    session.news = what
    ctx.navigate('/hard', { replace: true, orBack: true })
  }

  const write = () => {
    const tap = steady()
    const next = button(c.writing.next, {
      size: 'big',
      onClick: tap(() => {
        if (text()) choose()
      }),
    })
    const field = textField({
      label: c.writing.label,
      hideLabel: true,
      value: session.draft,
      placeholder: c.writing.placeholder,
      multiline: true,
      maxLength: MAX_HARD_CHARS,
      onInput: (v) => {
        session.draft = v
        setDisabled(next, !text())
      },
    })
    field.classList.add('hard__field')
    setDisabled(next, !text())
    open(
      root,
      screenLayout({
        class: 'log hard hard--write',
        narrow: true,
        // With words on the page she always gets to say what happens to them.
        back: tap(() => (text() ? choose() : ctx.navigate('/hard', { replace: true, orBack: true }))),
        backLabel: c.writing.back,
        body: [h('div', { class: 'ask log-ask' }, ...question(c.writing.q, c.writing.hint), field), safeLine()],
        footer: [next],
      }),
    )
  }

  const keep = async () => {
    if (busy) return
    busy = true
    // Out of the draft while it is being kept, so leaving now can't show it twice; back in it if that fails.
    const mine = text()
    session.draft = ''
    const saving = session.box.keep(mine, now()).then((kept) => {
      if (!kept) session.draft = [mine, session.draft].filter((t) => t.trim()).join('\n\n')
      return !!kept
    })
    session.saving = saving
    const kept = await saving
    if (session.saving === saving) session.saving = null
    busy = false
    if (kept) leave('hardKept')
    else toast(c.choose.cantKeep)
  }

  const letGo = async () => {
    if (busy) return
    busy = true
    const yes = await askLetGo()
    if (!yes || gone) {
      busy = false
      return
    }
    session.draft = ''
    timer = fade(root, () => leave('hardLetGo'))
  }

  const choose = () => {
    const tap = steady()
    line ??= goatVoice().pick('hardWritten')
    const n = c.choose
    const mine = text()
    open(
      root,
      screenLayout({
        class: 'log hard hard--choose',
        narrow: true,
        back: tap(() => {
          if (!busy) write()
        }),
        backLabel: n.back,
        body: [
          words(mine),
          h('div', { class: 'hard__goat' }, bubble.el),
          h('div', { class: 'ask log-ask' }, ...question(n.q)),
          h(
            'div',
            { class: 'group hard__choices' },
            rowButton({ title: n.keep, note: session.test ? n.testNote : n.keepNote(deviceWord()), class: 'hard__keep', onClick: tap(() => void keep()) }),
            rowButton({
              title: n.show,
              note: n.showNote,
              class: 'hard__show',
              onClick: tap(() => {
                if (!busy) showSteps(root, session, mine, choose)
              }),
            }),
            rowButton({ title: n.letGo, note: n.letGoNote, class: 'hard__letgo', onClick: tap(() => void letGo()) }),
          ),
          safeLine(),
        ],
      }),
    )
    bubble.say(line.text, { mood: line.mood, durationMs: 0 })
  }

  const home = () => ctx.navigate('/hard', { replace: true, orBack: true })
  const begin = () => {
    if (session.handed) askReturned(root, session, home, write)
    else write()
  }
  if (session.saving) {
    // The one before is still being kept: if that fails its words come back here, so wait before drawing them.
    waitPage(root, home, c.writing.back)
    void session.saving.then(() => {
      if (!gone) begin()
    })
  } else begin()
  return () => {
    gone = true
    clearTimeout(timer)
    bubble.destroy()
  }
}

export const hardReadScreen: Screen = (root, ctx) => {
  const id = ctx.params.id ?? ''
  const session = hardSession(save())
  let busy = false
  let gone = false
  let timer: ReturnType<typeof setTimeout> | undefined
  const home = () => ctx.navigate('/hard', { replace: true, orBack: true })

  const letGo = async () => {
    if (busy) return
    busy = true
    const yes = await askLetGo()
    const done = yes && !gone && (await session.box.letGo(id))
    if (gone) return
    if (!done) {
      busy = false
      if (yes) toast(c.letGo.cant)
      return
    }
    timer = fade(root, () => {
      session.news = 'hardLetGo'
      home()
    })
  }

  const read = (text: string, when: string) => {
    const tap = steady()
    const n = c.choose
    open(
      root,
      screenLayout({
        class: 'log hard hard--read',
        narrow: true,
        back: home,
        backLabel: c.read.back,
        body: [
          h('h1', { class: 'group__title log__q', tabindex: '-1' }, c.written(when)),
          words(text),
          h(
            'div',
            { class: 'group hard__choices' },
            rowButton({
              title: n.show,
              note: n.showNote,
              class: 'hard__show',
              onClick: tap(() => {
                if (!busy) showSteps(root, session, text, () => read(text, when))
              }),
            }),
            rowButton({ title: n.letGo, note: n.letGoNote, class: 'hard__letgo', onClick: tap(() => void letGo()) }),
          ),
          safeLine(),
        ],
      }),
    )
  }

  // A way back is there from the start, however long the browser takes to open it.
  waitPage(root, home, c.read.back)
  void session.box.list().then((things) => {
    if (gone) return
    const found = things?.find((x) => x.id === id)
    const show = () => found && read(found.text, dayPhrase(found.at, now()))
    if (found && session.handed) askReturned(root, session, home, show)
    else if (found) show()
    else if (things) home()
    else waitPage(root, home, c.read.back, c.cantRead)
  })
  return () => {
    gone = true
    clearTimeout(timer)
  }
}
