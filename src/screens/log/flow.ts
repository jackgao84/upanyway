/**
 * Logging a real brave thing (#/log), one question per screen, big buttons, under a minute:
 *
 *   1 what (type, or 1b Pick an idea) → 2 forecast → 3 when
 *     "I'll do it later"  → one optional question looking ahead → a plan (addBraveThing) → toast →
 *                           #/plans (the goat greets it there)
 *     "I already did it!" → 4 really → 5 what happened (required) → 6 how it went → 7 one optional
 *                           question looking back → completeBraveThing → #/cairn?new=<id> (the
 *                           stacking animation)
 *
 * The optional questions take turns, one each time (model/reflect.ts, Decision 105): asking them all
 * made logging a form. The last screen has one button; an empty answer is simply left out.
 *
 * #/log/did/:id runs 4–7 for a plan ("I did it!" on Plans).
 * #/log?idea=<id> (a brave idea tapped on the hidden trail's card) starts with that idea chosen, at 2.
 * #/log?project=<id> ("Show it to someone" on a project) asks who she'll show in place of 1.
 *
 * The steps live inside one screen (one history entry): the in-screen Back goes to the previous step
 * and keeps every answer; finishing replaces the entry, so Back from Plans or the cairn goes where she
 * came from, never into a finished flow. Nothing is saved before the last step, so leaving early leaves
 * no trace. Rewards never read the numbers: one stone, whatever the forecast, "really", outcome or any
 * optional answer, and no answer gets a different reaction.
 */
import { animate, fitBox, goatAvatar, now, releaseCanvas, save, sizeCanvas, update } from '../../app/context'
import type { ScreenContext, Unmount } from '../../app/router'
import { audio } from '../../audio/audio'
import { sfx } from '../../audio/sfx'
import type { BadgeId } from '../../content/badges'
import { FRIEND_CHIPS, HAPPENED_CHIPS } from '../../content/happenedChips'
import type { Idea } from '../../content/ideas'
import { LEARN_CHIPS } from '../../content/learnChips'
import { drawPackWithGoat } from '../../game/art/climber'
import type { GoatMood as ArtGoatMood } from '../../game/art/goat'
import { evaluateBadges } from '../../model/badges'
import { goatVoice } from '../../model/goatVoice'
import { visibleIdeas } from '../../model/ideas'
import { projectById } from '../../model/projects'
import { aheadQuestion, backQuestion, wasSlip, type AheadQuestion, type BackQuestion } from '../../model/reflect'
import { addBraveThing, completeBraveThing } from '../../model/stones'
import type { BraveNoticed, BraveOutcome, BraveWillNotice, Project } from '../../storage/schema'
import {
  button,
  card,
  chips,
  progressDots,
  screenLayout,
  setDisabled,
  toast,
} from '../../ui/components'
import { Disposer, h, type Child } from '../../ui/dom'
import { fearScale } from '../../ui/fearScale'
import { goatBubble } from '../../ui/goatBubble'
import { icon } from '../../ui/icons'
import { LOG_COPY } from './copy'
import { SAVED_TOAST_MS, holdBadgesForCairn, notePlanSaved } from './events'
import { answerField, chipFor, clean, question, quickChips } from './fields'
import { ideasView } from './ideasView'
import { OUTCOMES, ticket } from './ticket'

type Step =
  | 'what'
  | 'who'
  | 'ideas'
  | 'forecast'
  | 'howFinished'
  | 'willNotice'
  | 'worry'
  | 'when'
  | 'really'
  | 'happened'
  | 'outcome'
  | 'noticed'
  | 'friend'
  | 'learned'

const BEFORE: readonly Step[] = ['forecast', 'when']
const AFTER: readonly Step[] = ['really', 'happened', 'outcome']

/** "How finished does it feel?" 0 (just started) to 10 (all done), one chip each. */
const FINISHED_NUMBERS: readonly string[] = Array.from({ length: 11 }, (_, i) => String(i))

/** "Did anyone notice a slip?": four answers, the same size, the same tone, the same stone. */
const NOTICED: readonly { id: BraveNoticed; label: string }[] = [
  { id: 'nobody', label: LOG_COPY.noticed.nobody },
  { id: 'someone', label: LOG_COPY.noticed.someone },
  { id: 'none', label: LOG_COPY.noticed.none },
  { id: 'unsure', label: LOG_COPY.noticed.unsure },
]

/** "If you slip, will anyone notice?": four guesses, the same size and tone; checked against what happened. */
const WILL_NOTICE: readonly { id: BraveWillNotice; label: string }[] = [
  { id: 'nobody', label: LOG_COPY.willNotice.nobody },
  { id: 'someone', label: LOG_COPY.willNotice.someone },
  { id: 'everyone', label: LOG_COPY.willNotice.everyone },
  { id: 'unsure', label: LOG_COPY.willNotice.unsure },
]

/** Text limits (one line each; long enough for a sentence). */
const MAX_WHAT = 100
const MAX_WORRY = 100
const MAX_HAPPENED = 140
const MAX_LEARNED = 140
const MAX_FRIEND = 140

/** A beat after a one-tap answer so she sees her pick light up before the next question. */
const ADVANCE_MS = 260

/**
 * The goat riding along in the backpack at the foot of the short questions (tall screens only: on
 * shorter ones the question needs the room). Its face follows the step, never her numbers: curious
 * about the brave thing, a bit nervous while she forecasts (the fear comes along), proud once she
 * did it. The busy steps (ideas, what I learned) leave it out.
 */
const PEEK_MOODS: Partial<Record<Step, ArtGoatMood>> = {
  what: 'curious',
  who: 'nervous',
  forecast: 'nervous',
  howFinished: 'peek',
  willNotice: 'peek',
  worry: 'peek',
  when: 'curious',
  really: 'proud',
  happened: 'peek',
  outcome: 'happy',
}
/** The backpack (origin: the ground under it) and the goat's ears above the rim. */
const PEEK_BOX = { minX: -17, minY: -47, maxX: 17, maxY: 2 }

interface Draft {
  text: string
  ideaId?: string
  /** The project she is showing (Decision 106). */
  projectId?: string
  oops: boolean
  forecast: number | null
  /** "How finished does it feel?" 0–10, or null (not answered or skipped). */
  finished: number | null
  /** "If you slip, will anyone notice?", or null (not asked, or left out). */
  willNotice: BraveWillNotice | null
  worry: string
  really: number | null
  happened: string
  outcome: BraveOutcome | null
  /** "Did anyone notice a slip?", or null (not answered or skipped). */
  noticed: BraveNoticed | null
  /** "What would you tell a friend who did that?" (asked only after a slip; '' = skipped). */
  friend: string
  learned: string
}

export type FlowMode = { kind: 'new' } | { kind: 'plan'; id: string }

export function runLogFlow(root: HTMLElement, ctx: ScreenContext, mode: FlowMode): Unmount | void {
  let draft: Draft
  if (mode.kind === 'plan') {
    const plan = save().brave.find((b) => b.id === mode.id)
    if (!plan || plan.status !== 'planned') {
      ctx.navigate('/plans', { replace: true })
      return
    }
    draft = {
      text: plan.text,
      ideaId: plan.ideaId,
      projectId: plan.projectId,
      oops: plan.oops,
      forecast: plan.forecast,
      finished: plan.finished ?? null,
      willNotice: plan.willNotice ?? null,
      worry: plan.worry ?? '',
      really: null,
      happened: '',
      outcome: null,
      noticed: null,
      friend: '',
      learned: '',
    }
  } else {
    draft = {
      text: '',
      oops: false,
      forecast: null,
      finished: null,
      willNotice: null,
      worry: '',
      really: null,
      happened: '',
      outcome: null,
      friend: '',
      noticed: null,
      learned: '',
    }
  }
  // A brave idea picked on the hidden trail's card: chosen already, so the flow starts at the forecast.
  const fromCard = mode.kind === 'new' ? visibleIdeas(save()).find((i) => i.id === ctx.query.get('idea')) : undefined
  if (fromCard) {
    draft.text = fromCard.text
    draft.ideaId = fromCard.id
    draft.oops = fromCard.oops
  }

  // Showing a project: the flow starts at who she'll show it to, and every other question is the same.
  const project = mode.kind === 'new' ? projectById(save(), ctx.query.get('project') ?? '') : undefined
  if (project) draft.projectId = project.id
  const first: Step = project ? 'who' : 'what'

  let step: Step = mode.kind === 'plan' ? 'really' : fromCard ? 'forecast' : first
  /** She chose "I already did it!" (the dots grow to show the after part). */
  let did = mode.kind === 'plan'
  /** This time's one optional question: looking ahead (a plan), and looking back (once she says how it went). */
  const ahead: AheadQuestion = aheadQuestion(save(), !!draft.projectId)
  let back: BackQuestion = 'learned'
  let finished = false
  let stepDisposer = new Disposer()
  let advanceTimer: ReturnType<typeof setTimeout> | null = null

  const leave = () => ctx.back(project ? `/project/${encodeURIComponent(project.id)}` : mode.kind === 'plan' ? '/plans' : '/camp')

  // The goat at the foot of the page: one canvas for the whole flow (moved into each step's page,
  // hidden on the steps without it, so its animation loop keeps going).
  const look = save().profile.look
  const peekCanvas = h('canvas', { class: 'log-peek__canvas' })
  const peek = h('div', { class: 'log-peek', 'aria-hidden': 'true' }, peekCanvas)
  let peekMood: ArtGoatMood = 'curious'
  let peekAt = -10
  let peekT = 0
  const peekLoop = animate(
    peekCanvas,
    (t) => {
      peekT = t
      const size = sizeCanvas(peekCanvas)
      const g = peekCanvas.getContext('2d')
      if (!size || !g) return
      fitBox(g, size, PEEK_BOX, 0.02)
      // A little hop when the step changes or she answers.
      const hop = Math.max(0, Math.min(1, (t - peekAt) * 2.6))
      g.translate(0, -Math.sin(hop * Math.PI) * 3.2)
      drawPackWithGoat(g, look, { mood: peekMood, t, inBackpack: true })
    },
    { fps: 30 },
  )
  const hopPeek = () => {
    peekAt = peekT
    peekLoop.redraw()
  }

  function previous(s: Step): Step | null {
    switch (s) {
      case 'what':
      case 'who':
        return null
      case 'ideas':
        return 'what'
      case 'forecast':
        return first
      case 'when':
        return 'forecast'
      case 'really':
        return mode.kind === 'plan' ? null : 'when'
      case 'happened':
        return 'really'
      case 'outcome':
        return 'happened'
      default:
        // The one optional question at the end, looking back or looking ahead.
        return did ? 'outcome' : 'when'
    }
  }

  function goBack(): void {
    const p = previous(step)
    if (p) go(p)
    else leave()
  }

  function dots(): HTMLElement {
    const after = [...AFTER, back]
    const start: readonly Step[] = [first, ...BEFORE]
    const path: readonly Step[] = mode.kind === 'plan' ? after : did ? [...start, ...after] : [...start, ahead]
    const at = path.indexOf(step === 'ideas' ? 'what' : step)
    return progressDots(path.length, Math.max(0, at))
  }

  function go(next: Step): void {
    if (finished) return
    if (advanceTimer) clearTimeout(advanceTimer)
    advanceTimer = null
    step = next
    render()
  }

  /** Move on after a one-tap answer (once, even if she taps twice). */
  function advance(next: Step): void {
    if (advanceTimer) return
    hopPeek()
    advanceTimer = setTimeout(() => {
      advanceTimer = null
      go(next)
    }, ADVANCE_MS)
  }

  function brief(): HTMLElement {
    return ticket({
      text: draft.text,
      oops: draft.oops,
      forecast: step === 'forecast' ? null : draft.forecast,
      really: did && step !== 'really' ? draft.really : null,
    })
  }

  function layout(body: Child[], footer?: Child[], extraClass = ''): HTMLElement {
    return screenLayout({
      class: `log log--${step}${extraClass ? ' ' + extraClass : ''}`,
      tone: 'coral',
      narrow: step !== 'ideas',
      back: goBack,
      backLabel: previous(step) ? LOG_COPY.back : mode.kind === 'plan' ? LOG_COPY.toPlans : project ? LOG_COPY.back : LOG_COPY.toCamp,
      title: step === 'ideas' ? LOG_COPY.ideas.title : undefined,
      top: step === 'ideas' ? undefined : dots(),
      body: [h('div', { class: 'log-step' }, ...body, peek)],
      footer: footer as HTMLElement[] | undefined,
    })
  }

  // ---------------------------------------------------------------------------------------------
  // Steps

  function whatStep(): HTMLElement {
    const c = LOG_COPY.what
    const next = button(LOG_COPY.next, { size: 'big', iconEnd: 'next', onClick: () => submit() })
    const sync = () => setDisabled(next, !clean(draft.text))
    const submit = () => {
      draft.text = clean(draft.text)
      if (!draft.text) return
      field.input.blur()
      go('forecast')
    }
    const field = answerField({
      label: c.label,
      value: draft.text,
      placeholder: c.placeholder,
      maxLength: MAX_WHAT,
      onInput: (v) => {
        draft.text = v
        // An emptied field is a new thing: it no longer comes from the idea card.
        if (!v.trim()) {
          draft.ideaId = undefined
          draft.oops = false
        }
        sync()
      },
      onEnter: () => submit(),
    })
    field.classList.add('log-field')
    sync()
    const pick = button(c.pick, { variant: 'secondary', size: 'big', icon: 'idea', onClick: () => go('ideas'), class: 'log-pick' })
    return layout([h('div', { class: 'ask log-ask' }, ...question(c.q), field, pick)], [next])
  }

  /** Showing a project: who for (someone at home first), or her own words. */
  function whoStep(p: Project): HTMLElement {
    const c = LOG_COPY.who
    const people = [
      { label: c.home, text: c.text.home(p.text) },
      { label: c.friend, text: c.text.friend(p.text) },
      { label: c.few, text: c.text.few(p.text) },
    ]
    const next = button(LOG_COPY.next, { size: 'big', iconEnd: 'next', onClick: () => submit() })
    const sync = () => {
      setDisabled(next, !clean(draft.text))
      quick.setSelected(people.filter((x) => x.text === clean(draft.text)).map((x) => x.label))
    }
    const submit = () => {
      draft.text = clean(draft.text)
      if (!draft.text) return
      field.input.blur()
      go('forecast')
    }
    const field = answerField({
      label: c.label,
      value: draft.text,
      placeholder: LOG_COPY.what.placeholder,
      maxLength: MAX_WHAT,
      onInput: (v) => {
        draft.text = v
        sync()
      },
      onEnter: () => submit(),
    })
    field.classList.add('log-field')
    const labels = people.map((x) => x.label)
    const quick = quickChips(labels, '', c.q, (label) => {
      draft.text = people.find((x) => x.label === label)?.text ?? ''
      field.setValue(draft.text)
      sync()
    })
    sync()
    return layout([h('div', { class: 'ask log-ask' }, ...question(c.q, c.hint), quick, field)], [next])
  }

  function ideasStep(): HTMLElement {
    const onPick = (idea: Idea) => {
      if (advanceTimer) return
      draft.text = idea.text
      draft.ideaId = idea.id
      draft.oops = idea.oops
      advance('forecast')
    }
    return layout(ideasView({ ideas: visibleIdeas(save()), selectedId: draft.ideaId, onPick, scroller: root }))
  }

  function weatherStep(q: string, label: string, value: number | null, onPick: (n: number) => void, next: Step): HTMLElement {
    const scale = fearScale({ value, label, onPick: (n) => onPick(n) })
    scale.classList.add('log-fear')
    // Coming back to a question she has answered: Next keeps the answer (a tap changes it).
    const footer = value === null ? undefined : [button(LOG_COPY.next, { size: 'big', iconEnd: 'next', onClick: () => go(next) })]
    return layout([brief(), h('div', { class: 'ask log-ask' }, ...question(q, LOG_COPY.tapWeather), scale)], footer)
  }

  /** The last screen's one button: save the plan, or add the stone. An empty answer is left out. */
  function lastButton(): HTMLElement {
    return did
      ? button(LOG_COPY.learned.done, { size: 'big', icon: 'stone', onClick: () => finish() })
      : button(LOG_COPY.savePlan, { size: 'big', icon: 'plans', onClick: () => saveForLater() })
  }

  /** The one optional question at the end of the flow, with its one button. */
  function lastStep(...content: Child[]): HTMLElement {
    let goat: HTMLElement | null = null
    if (did && draft.outcome === 'flopped') {
      // Respect, never a joke: the goat's flop line, and where her flop will hang.
      const bubble = goatBubble({ avatar: () => goatAvatar(look), name: save().profile.goatName, tapToHide: false })
      stepDisposer.add(() => bubble.destroy())
      const line = goatVoice().pick('flopLogged')
      const timer = setTimeout(() => bubble.say(line.text, { mood: line.mood, durationMs: 0 }), 300)
      stepDisposer.add(() => clearTimeout(timer))
      goat = h(
        'div',
        { class: 'log-flop' },
        bubble.el,
        h('p', { class: 'callout log-flop__note', dataset: { tone: 'plum' } }, icon('flops', 30), h('span', null, LOG_COPY.learned.flop)),
      )
    }
    return layout([brief(), goat, h('div', { class: 'ask log-ask' }, ...content)], [lastButton()])
  }

  /**
   * How finished it feels (a plan) or felt (done): 0–10, a tap picks and a second tap clears it. Not the
   * weather scale on purpose: that one means pressure, and this is a different question.
   */
  function howFinishedStep(): HTMLElement {
    const c = LOG_COPY.howFinished
    const numbers = chips(
      [...FINISHED_NUMBERS],
      (_item, i, on) => {
        draft.finished = on ? i : null
      },
      { selected: draft.finished === null ? null : String(draft.finished), ariaLabel: did ? c.labelDid : c.label },
    )
    numbers.classList.add('log-chips', 'log-finished')
    return lastStep(...question(did ? c.qDid : c.q, c.hint), numbers)
  }

  /** Cards the same size and tone, of which she may pick one (a second tap clears it). */
  function pickOne<T extends string>(items: readonly { id: T; label: string }[], cls: string, value: T | null, set: (v: T | null) => void): HTMLElement {
    let now = value
    const els = items.map((it) =>
      card({
        title: it.label,
        tone: 'sky',
        class: `log-choice ${cls}`,
        selected: value === it.id,
        onClick: () => {
          now = now === it.id ? null : it.id
          set(now)
          items.forEach((o, i) => {
            els[i].classList.toggle('is-selected', o.id === now)
            els[i].setAttribute('aria-pressed', String(o.id === now))
          })
        },
      }),
    )
    return h('div', { class: 'log-choices log-choices--three' }, ...els)
  }

  /** "If you slip, will anyone notice?" (a plan): her guess, checked later against what happened. */
  function willNoticeStep(): HTMLElement {
    const c = LOG_COPY.willNotice
    return lastStep(...question(c.q, c.hint), pickOne(WILL_NOTICE, 'log-choice--will-notice', draft.willNotice, (v) => (draft.willNotice = v)))
  }

  /** "Which part will be hardest?" (a plan): one line. */
  function worryStep(): HTMLElement {
    const c = LOG_COPY.worry
    const field = answerField({
      label: c.label,
      value: draft.worry,
      placeholder: c.placeholder,
      maxLength: MAX_WORRY,
      onInput: (v) => {
        draft.worry = v
      },
    })
    return lastStep(...question(c.q, c.hint), field)
  }

  function whenStep(): HTMLElement {
    const c = LOG_COPY.when
    const later = card({
      title: c.later,
      text: c.laterHint,
      icon: icon('plans', 40),
      tone: 'sky',
      class: 'log-choice',
      onClick: () => {
        did = false
        go(ahead)
      },
    })
    const done = card({
      title: c.did,
      text: c.didHint,
      icon: icon('check', 40),
      tone: 'leaf',
      class: 'log-choice',
      onClick: () => {
        did = true
        go('really')
      },
    })
    return layout([brief(), h('div', { class: 'ask log-ask' }, ...question(c.q), h('div', { class: 'log-choices log-choices--two' }, later, done))])
  }

  function happenedStep(): HTMLElement {
    const c = LOG_COPY.happened
    const next = button(LOG_COPY.next, { size: 'big', iconEnd: 'next', onClick: () => submit() })
    const sync = () => setDisabled(next, !clean(draft.happened))
    const submit = () => {
      draft.happened = clean(draft.happened)
      if (!draft.happened) return
      field.input.blur()
      go('outcome')
    }
    const field = answerField({
      label: c.label,
      value: draft.happened,
      placeholder: c.placeholder,
      maxLength: MAX_HAPPENED,
      onInput: (v) => {
        draft.happened = v
        quick.setSelected(chipFor(HAPPENED_CHIPS, v))
        sync()
      },
      onEnter: () => submit(),
    })
    const quick = quickChips(HAPPENED_CHIPS, draft.happened, c.hint, (v) => {
      draft.happened = v
      field.setValue(v)
      sync()
    })
    sync()
    return layout([brief(), h('div', { class: 'ask log-ask' }, ...question(c.q, c.hint), field, quick)], [next])
  }

  function outcomeStep(): HTMLElement {
    const choices = OUTCOMES.map((o) =>
      card({
        title: o.label,
        icon: o.art(),
        tone: o.tone,
        class: 'log-choice log-choice--outcome',
        selected: draft.outcome === o.id ? true : undefined,
        onClick: () => {
          if (advanceTimer) return
          draft.outcome = o.id
          back = backQuestion(save(), { outcome: o.id, willNotice: draft.willNotice, saidFinished: draft.finished !== null && back !== 'howFinished', project: !!draft.projectId })
          advance(back)
        },
      }),
    )
    return layout([brief(), h('div', { class: 'ask log-ask' }, ...question(LOG_COPY.outcome.q), h('div', { class: 'log-choices log-choices--three' }, ...choices))])
  }

  /**
   * "Did anyone notice a slip?": every answer is treated the same (no praise, no different face, no
   * different stone): someone sometimes does notice, and that is fine.
   */
  function noticedStep(): HTMLElement {
    const c = LOG_COPY.noticed
    return lastStep(...question(c.q, c.hint), pickOne(NOTICED, 'log-choice--noticed', draft.noticed, (v) => (draft.noticed = v)))
  }

  /** A one-line answer with suggestion chips under it. */
  function lineWithChips(
    c: { q: string; hint: string; label: string; placeholder: string },
    items: readonly string[],
    value: string,
    maxLength: number,
    set: (v: string) => void,
  ): HTMLElement {
    const field = answerField({
      label: c.label,
      value,
      placeholder: c.placeholder,
      maxLength,
      onInput: (v) => {
        set(v)
        quick.setSelected(chipFor(items, v))
      },
    })
    const quick = quickChips(items, value, c.hint, (v) => {
      set(v)
      field.setValue(v)
    })
    return lastStep(...question(c.q, c.hint), field, quick)
  }

  /** After a slip: the kind words she'd give a friend, tried on for herself. */
  const friendStep = () => lineWithChips(LOG_COPY.friend, FRIEND_CHIPS, draft.friend, MAX_FRIEND, (v) => (draft.friend = v))
  const learnedStep = () => lineWithChips(LOG_COPY.learned, LEARN_CHIPS, draft.learned, MAX_LEARNED, (v) => (draft.learned = v))

  // ---------------------------------------------------------------------------------------------
  // Saving

  function saveForLater(): void {
    if (finished || draft.forecast === null) return
    finished = true
    let id = ''
    update((dd) => {
      id = addBraveThing(
        dd,
        { text: draft.text, forecast: draft.forecast ?? 0, finished: draft.finished, willNotice: draft.willNotice, ideaId: draft.ideaId, projectId: draft.projectId, oops: draft.oops, worry: clean(draft.worry) },
        now(),
      ).id
    })
    notePlanSaved(id)
    if (audio.isRunning()) sfx.bleat('happy')
    toast(LOG_COPY.saved, { icon: 'plans', tone: 'sky', durationMs: SAVED_TOAST_MS })
    ctx.navigate('/plans', { replace: true, orBack: true })
  }

  function finish(): void {
    if (finished || draft.really === null || !draft.outcome || !clean(draft.happened)) return
    finished = true
    let id = mode.kind === 'plan' ? mode.id : ''
    let badges: BadgeId[] = []
    /** Older waiting stones that went on first (they hop onto the cairn before the new one drops). */
    let before: string[] = []
    const t = now()
    update((dd) => {
      if (mode.kind === 'new') {
        id = addBraveThing(
          dd,
          { text: draft.text, forecast: draft.forecast ?? 0, finished: draft.finished, willNotice: draft.willNotice, ideaId: draft.ideaId, projectId: draft.projectId, oops: draft.oops, worry: clean(draft.worry) },
          t,
        ).id
      }
      before = completeBraveThing(
        dd,
        id,
        {
          really: draft.really ?? 0,
          whatHappened: clean(draft.happened),
          outcome: draft.outcome ?? 'wobbly',
          noticed: draft.noticed,
          friendWords: wasSlip(draft.outcome) ? clean(draft.friend) : '',
          learned: clean(draft.learned),
        },
        t,
      ).waitingPlaced
      badges = evaluateBadges(dd, t)
    })
    // The stone first: the badges wait until it has landed on the cairn.
    holdBadgesForCairn(badges)
    ctx.navigate(`/cairn?new=${[...before, id].map(encodeURIComponent).join(',')}`, { replace: true })
  }

  // ---------------------------------------------------------------------------------------------

  function build(): HTMLElement {
    switch (step) {
      case 'what':
        return whatStep()
      case 'who':
        return whoStep(project as Project)
      case 'ideas':
        return ideasStep()
      case 'forecast':
        return weatherStep(LOG_COPY.forecast.q, LOG_COPY.forecast.label, draft.forecast, (n) => {
          draft.forecast = n
          advance('when')
        }, 'when')
      case 'howFinished':
        return howFinishedStep()
      case 'willNotice':
        return willNoticeStep()
      case 'worry':
        return worryStep()
      case 'when':
        return whenStep()
      case 'really':
        return weatherStep(LOG_COPY.really.q, LOG_COPY.really.label, draft.really, (n) => {
          draft.really = n
          advance('happened')
        }, 'happened')
      case 'happened':
        return happenedStep()
      case 'outcome':
        return outcomeStep()
      case 'noticed':
        return noticedStep()
      case 'friend':
        return friendStep()
      case 'learned':
        return learnedStep()
    }
  }

  function render(): void {
    stepDisposer.dispose()
    stepDisposer = new Disposer()
    const active = document.activeElement
    if (active instanceof HTMLElement && root.contains(active)) active.blur()
    while (root.firstChild) root.removeChild(root.firstChild)
    // (The last question after a flop has the goat's bubble instead.)
    const mood = did && step === 'howFinished' ? undefined : PEEK_MOODS[step]
    peek.hidden = !mood
    if (mood && mood !== peekMood) {
      peekMood = mood
      hopPeek()
    }
    root.appendChild(build())
    root.scrollTop = 0
    const q = root.querySelector<HTMLElement>('.log__q, h1.layout__title')
    if (q) {
      q.setAttribute('tabindex', '-1')
      try {
        q.focus({ preventScroll: true })
      } catch {
        // Old WebKit without focus options: focusing would scroll, and the page is already at the top.
      }
    }
  }

  render()

  return () => {
    finished = true
    if (advanceTimer) clearTimeout(advanceTimer)
    stepDisposer.dispose()
    peekLoop.stop()
    releaseCanvas(peekCanvas)
  }
}
