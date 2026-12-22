/**
 * The ranger station and the camp desk (#/ask/ranger, #/ask/desk; courage update, part 3). A helper
 * behind a desk, glad she came. She asks about something (a misty stretch of a pitch, or where the
 * moved trail went) in one of three ways or in her own words, and the helper answers kindly and gives
 * the beta: the way up as numbered steps and a sketch map, or the new trail round by the waterfall.
 * Asking lifts that mist for good (or opens the moved trail), counts toward the First Question badge
 * and the goat says what it thought. Then she can say thanks, and go back to the climb or to camp.
 *
 * Links: `?about=<section id>` or `?about=trail` starts on that topic; `?from=<pitch>` (from the climb)
 * makes the way out "Back to Pitch N". Without `about`, the helper asks what she'd like to know
 * (model/helpers.ts topicsFor), or says nothing needs asking right now.
 *
 * Camp, not climbing: none of this uses the day's climbing time. Test mode writes nothing.
 */
import './ask/ask.css'
import { animate, now, save, sizeCanvas, update } from '../app/context'
import type { Screen } from '../app/router'
import { ASK_COPY } from '../content/courage'
import { fill } from '../content/copy'
import { ASK, HELPERS, sectionSteps, type HelperId, type MistSection } from '../content/helpers'
import { SCENE_H, SCENE_W, drawHelperScene, type HelperMood } from '../game/art/helpers'
import { getLevel } from '../game/levels'
import { PITCH_IDS, type LevelId } from '../game/types'
import { evaluateBadges } from '../model/badges'
import { goatVoice } from '../model/goatVoice'
import { recordAsk, topicFromParam, topicsFor, type AskTopic } from '../model/helpers'
import { isGoatOut, isPitchOpen, pitchNumber } from '../model/unlocks'
import type { BadgeId } from '../content/badges'
import { button, screenLayout } from '../ui/components'
import { h } from '../ui/dom'
import { talk, type Speaker } from '../ui/talk'
import { goatFace, helperFace, herFace } from './ask/avatars'
import { mistSketch, trailSketch } from './ask/sketch'
import { badgeCards, CardQueue } from './climb/cards'

const HELPER_IDS: readonly HelperId[] = ['ranger', 'desk']

function topicLabel(t: AskTopic): string {
  const n = String(pitchNumber(t.kind === 'trail' ? t.pitch : t.section.level))
  if (t.kind === 'trail') return fill(ASK_COPY.topicTrail, { n })
  return fill(t.again ? ASK_COPY.topicAgain : ASK_COPY.topicMist, { n })
}

/** The beta for a misty stretch: the sketch map and the steps in words. */
function betaCard(section: MistSection): HTMLElement | null {
  const level = getLevel(section.level)
  if (!level) return null
  const n = String(pitchNumber(section.level))
  const canvas = h('canvas', { class: 'ask-map__sketch', role: 'img', 'aria-label': ASK_COPY.sketchLabel })
  const steps = sectionSteps(level, section)
  const card = h(
    'figure',
    { class: 'ask-map' },
    h('figcaption', { class: 'ask-map__title' }, fill(ASK_COPY.betaTitle, { n })),
    canvas,
    h(
      'ol',
      { class: 'ask-map__steps' },
      ...steps.map((s, i) => h('li', {}, h('strong', {}, fill(ASK_COPY.step, { n: String(i + 1) })), ' ', s)),
    ),
  )
  drawWhenSized(canvas, () => mistSketch(canvas, level, section))
  return card
}

function trailCard(pitch: LevelId): HTMLElement {
  const n = pitchNumber(pitch)
  const canvas = h('canvas', { class: 'ask-map__sketch ask-map__sketch--trail', role: 'img', 'aria-label': ASK_COPY.trailSketchLabel })
  const card = h('figure', { class: 'ask-map' }, h('figcaption', { class: 'ask-map__title' }, fill(ASK_COPY.trailTitle, { n: String(n) })), canvas)
  drawWhenSized(canvas, () => trailSketch(canvas, n))
  return card
}

/** Paint once the canvas has a size on screen, and again if the screen changes size. */
function drawWhenSized(canvas: HTMLCanvasElement, paint: () => void): void {
  let tries = 0
  const go = () => {
    if (!canvas.isConnected) {
      if (tries++ < 120) requestAnimationFrame(go)
      return
    }
    if (!sizeCanvas(canvas)) {
      if (tries++ < 120) requestAnimationFrame(go)
      return
    }
    paint()
  }
  requestAnimationFrame(go)
  const onResize = () => {
    if (!canvas.isConnected) {
      window.removeEventListener('resize', onResize)
      return
    }
    paint()
  }
  window.addEventListener('resize', onResize)
}

export const askScreen: Screen = (root, ctx) => {
  const who = ctx.params.who as HelperId
  if (!HELPER_IDS.includes(who)) {
    ctx.navigate('/camp', { replace: true })
    return
  }
  const helper = HELPERS[who]
  const d = save()
  const fromParam = ctx.query.get('from')
  const from = fromParam && PITCH_IDS.includes(fromParam as (typeof PITCH_IDS)[number]) ? (fromParam as LevelId) : null
  const c = ASK_COPY

  // The scene: the helper behind the desk; their face follows the conversation.
  let mood: HelperMood = 'smile'
  const sceneCanvas = h('canvas', { class: 'ask__scene', role: 'img', 'aria-label': helper.place })
  const scene = animate(
    sceneCanvas,
    (t) => {
      const size = sizeCanvas(sceneCanvas)
      const g = sceneCanvas.getContext('2d')
      if (!size || !g) return
      // The whole picture fits (the helper's face is never cut off); the wall colour fills the sides.
      const s = Math.min(size.w / SCENE_W, size.h / SCENE_H)
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.fillStyle = who === 'ranger' ? '#d9b48a' : '#f3e3c8'
      g.fillRect(0, 0, sceneCanvas.width, sceneCanvas.height)
      g.setTransform(size.dpr * s, 0, 0, size.dpr * s, (size.dpr * (size.w - SCENE_W * s)) / 2, size.dpr * (size.h - SCENE_H * s))
      drawHelperScene(g, who, mood, t)
    },
    { fps: 30 },
  )

  const conv = talk({ label: helper.place })
  const cards = new CardQueue()
  const helperSays: Speaker = { name: helper.name, side: 'left', avatar: () => helperFace(who), tone: who }
  const her: Speaker = { name: c.you, side: 'right', avatar: () => herFace(d.profile.look), tone: 'her' }
  const goat: Speaker = { name: d.profile.goatName, side: 'left', avatar: () => goatFace(d.profile.look, isGoatOut(d)), tone: 'goat' }

  const go = (path: string) => ctx.navigate(path, { replace: true })
  const leave = () => (from && isPitchOpen(save(), from) ? go(`/climb/${from}`) : ctx.back('/camp'))

  root.appendChild(
    screenLayout({
      class: 'ask',
      title: helper.place,
      back: leave,
      backLabel: from ? fill(c.backToPitch, { n: String(pitchNumber(from)) }) : c.camp,
      body: [h('div', { class: 'ask__frame scene' }, sceneCanvas), conv.el],
    }),
  )

  const talking = async (line: string) => {
    mood = 'talk'
    await conv.say(helperSays, line)
    mood = 'smile'
  }

  /** The way out: back to the climb she came from (or on to the pitch), or camp. */
  const exits = (pitch: LevelId | null, back = false) => {
    const list: HTMLElement[] = []
    if (pitch && isPitchOpen(save(), pitch)) {
      const n = String(pitchNumber(pitch))
      list.push(button(fill(back ? c.backToPitch : c.climbPitch, { n }), { variant: 'primary', icon: 'mountain', onClick: () => go(`/climb/${pitch}`) }))
    }
    list.push(button(c.camp, { variant: list.length ? 'secondary' : 'primary', icon: 'tent', onClick: () => go('/camp') }))
    conv.actions(...list)
  }

  const run = async () => {
    await talking(helper.greet)
    let topic = topicFromParam(save(), who, ctx.query.get('about'))
    if (!topic) {
      const topics = topicsFor(save(), who)
      if (!topics.length) {
        await talking(ASK.nothing[who])
        exits(null)
        return
      }
      topic = await new Promise<AskTopic>((resolve) => {
        conv.actions(
          h('p', { class: 'talk__prompt' }, c.topics),
          ...topics.map((t) => button(topicLabel(t), { variant: 'secondary', class: 'talk__option', onClick: () => resolve(t) })),
        )
      })
    }
    const pitch = topic.kind === 'trail' ? topic.pitch : topic.section.level
    const n = String(pitchNumber(pitch))
    const choices = topic.kind === 'trail' ? ASK.trail : ASK.mist
    mood = 'listen'
    const said = await conv.choose(her, {
      prompt: c.pickLine,
      options: choices.map((ch) => fill(ch.says, { n })),
      own: { label: c.ownWay, field: c.ownLabel, hint: c.ownHint, say: c.say },
    })

    // She asked: that's the brave bit. Saved now (the mist lifts, the trail opens, the badge counts).
    let badges: BadgeId[] = []
    const asked = topic
    update((draft) => {
      recordAsk(draft, asked, now())
      badges = evaluateBadges(draft, now())
    })
    mood = 'delighted'
    const first = said.index === null ? (asked.kind === 'trail' ? ASK.trailOwn : ASK.mistOwn) : choices[said.index].reply
    await conv.say(helperSays, first)
    if (asked.kind === 'trail') {
      await talking(ASK.trailWhy)
      await talking(fill(ASK.trailWay, { n }))
      conv.add(trailCard(asked.pitch))
    } else {
      await talking(asked.again ? ASK.again : ASK.mistIntro)
      const card = betaCard(asked.section)
      if (card) conv.add(card)
    }
    badgeCards(badges, cards)

    await conv.choose(her, {
      prompt: c.thanksPrompt,
      options: ASK.thanks,
      own: { label: c.ownWay, field: c.ownLabel, hint: c.ownHint, say: c.say },
    })
    mood = 'delighted'
    await conv.say(helperSays, ASK.thanksReply)
    mood = 'smile'
    const line = goatVoice().pick('askedHelper', {}, { goatOut: isGoatOut(save()) })
    await conv.say(goat, line.text)
    // Back to the climb she came from (a misty stretch); on to the pitch otherwise (the moved trail).
    exits(pitch, asked.kind === 'mist' && from === pitch)
  }
  void run()

  return () => {
    scene.stop()
    conv.destroy()
    cards.destroy()
    sceneCanvas.width = 0
    sceneCanvas.height = 0
  }
}
