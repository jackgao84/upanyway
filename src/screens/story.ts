/**
 * The goat's stage fright (courage update, part 5): #/story lists the chapters and the Mountain
 * Festival; #/story/:id plays one chapter as a conversation at camp (ui/talk.ts). At each turn she
 * coaches the goat by picking one of three things to say or typing her own; her own words are kept
 * (model/story.ts addAdvice) and quoted back at the cairn and before the festival.
 *
 * A chapter opens by the rule in model/story.ts (progress since the update, and a week after the one
 * before); test mode opens them all. Camp, not climbing: none of this uses the day's climbing time.
 * Played chapters can be read again; nothing is ever locked away once open.
 */
import './story/story.css'
import { animate, now, save, sizeCanvas, update } from '../app/context'
import type { Screen } from '../app/router'
import { fill } from '../content/copy'
import { BREATH_WORDS, CAMPFIRE_COPY, FESTIVAL_COPY, GOAT_STORY_COPY } from '../content/courage'
import { HELPERS } from '../content/helpers'
import { chapterById, isBreathe, isCoach, isRecall, type Chapter } from '../content/goatStory'
import { STORY_H, STORY_W, drawStoryScene } from '../game/art/storyScene'
import { addAdvice, chapterIndex, isCampfireOpen, chapterNumber, isChapterOpen, isChapterPlayed, latestAdvice, markChapterPlayed, newChapter, refreshStory } from '../model/story'
import { typeset } from '../model/goatVoice'
import { isGoatOut } from '../model/unlocks'
import { CHAPTER_IDS, type ChapterId } from '../storage/schema'
import { breathGuide } from '../ui/breathGuide'
import { button, screenLayout } from '../ui/components'
import { h } from '../ui/dom'
import { talk, type Speaker } from '../ui/talk'
import type { GoatMood } from '../ui/goatBubble'
import { goatFace, helperFace, herFace } from './ask/avatars'

const c = GOAT_STORY_COPY

const goatName = (): string => save().profile.goatName || 'Goat'

/** #/story: the chapters and the festival. */
export const storyScreen: Screen = (root, ctx) => {
  update((d) => {
    refreshStory(d, now())
  })
  const d = save()
  const vars = { goat: goatName() }
  const fresh = newChapter(d)
  // What is open, and only the very next part: the rest would be the same line over and over.
  const shown = CHAPTER_IDS.filter((id) => isChapterOpen(d, id))
  const next = CHAPTER_IDS.find((id) => !isChapterOpen(d, id))
  if (next) shown.push(next)
  const items = shown.map((id) => {
    const open = isChapterOpen(d, id)
    const played = isChapterPlayed(d, id)
    const isFestival = id === 'festival'
    const chapter = isFestival ? null : chapterById(id)
    const title = isFestival ? FESTIVAL_TITLE : (chapter as Chapter).title
    const blurb = isFestival ? fill(FESTIVAL_BLURB, vars) : (chapter as Chapter).blurb
    const kicker = isFestival ? '' : fill(c.chapter, { n: String(chapterNumber(id)) })
    const go = () => ctx.navigate(isFestival ? '/festival' : `/story/${id}`)
    const item = h(
      'li',
      { class: 'story-item' + (open ? '' : ' is-waiting') + (fresh === id ? ' is-new' : ''), dataset: { chapter: id } },
      h(
        'div',
        { class: 'story-item__text' },
        kicker ? h('span', { class: 'story-item__kicker' }, kicker) : null,
        h('h2', { class: 'story-item__title' }, title),
        h('p', { class: 'story-item__blurb' }, open ? blurb : c.notYet),
      ),
      open
        ? h(
            'div',
            { class: 'story-item__go' },
            fresh === id ? h('span', { class: 'story-item__tag' }, c.newTag) : played ? h('span', { class: 'story-item__tag is-done' }, c.doneTag) : null,
            button(isFestival ? (played ? FESTIVAL_AGAIN : FESTIVAL_GO) : played ? c.again : c.read, {
              variant: fresh === id ? 'primary' : 'secondary',
              icon: isFestival ? 'festival' : 'book',
              onClick: go,
            }),
            // After chapter 7: the new song, to play.
            id === CAMPFIRE_AFTER && isCampfireOpen(d)
              ? button(CAMPFIRE_COPY.go, { variant: 'secondary', icon: 'festival', class: 'story-item__campfire', onClick: () => ctx.navigate('/campfire') })
              : null,
          )
        : null,
    )
    // Part two starts after the festival: a small heading over chapter 5.
    if (id !== PART_TWO_FIRST) return [item]
    return [
      h('li', { class: 'story-part' }, h('h2', { class: 'story-part__title' }, c.partTwo), h('p', { class: 'story-part__blurb' }, fill(c.partTwoBlurb, vars))),
      item,
    ]
  }).flat()
  root.appendChild(
    screenLayout({
      class: 'story',
      title: fill(c.title, vars),
      back: () => ctx.navigate('/camp'),
      backLabel: c.camp,
      body: [h('p', { class: 'story__intro' }, fill(c.intro, vars)), h('ol', { class: 'story-list' }, ...items)],
    }),
  )
}

/** Campfire Night's show opens after this chapter. */
const CAMPFIRE_AFTER: ChapterId = 'c7'

/** The first chapter of part two, "A new song". */
const PART_TWO_FIRST: ChapterId = 'c5'

// The festival (part 6): the list only needs its title, blurb and buttons.
const FESTIVAL_TITLE = FESTIVAL_COPY.title
const FESTIVAL_BLURB = FESTIVAL_COPY.blurb
const FESTIVAL_GO = FESTIVAL_COPY.go
const FESTIVAL_AGAIN = FESTIVAL_COPY.again

/** #/story/:id — one chapter, as a conversation. */
export const chapterScreen: Screen = (root, ctx) => {
  const id = ctx.params.id as ChapterId
  const chapter = id !== 'festival' ? chapterById(id) : undefined
  const d = save()
  if (!chapter || !isChapterOpen(d, id)) {
    ctx.navigate('/story', { replace: true })
    return
  }
  const vars = { goat: goatName() }
  const n = chapterNumber(id)
  const goatOut = isGoatOut(d)

  let mood: GoatMood = 'calm'
  const sceneCanvas = h('canvas', { class: 'story__scene', role: 'img', 'aria-label': fill(c.sceneLabel, vars) })
  const scene = animate(
    sceneCanvas,
    (t) => {
      const size = sizeCanvas(sceneCanvas)
      const g = sceneCanvas.getContext('2d')
      if (!size || !g) return
      const s = Math.min(size.w / STORY_W, size.h / STORY_H)
      g.setTransform(size.dpr * s, 0, 0, size.dpr * s, (size.dpr * (size.w - STORY_W * s)) / 2, size.dpr * (size.h - STORY_H * s))
      drawStoryScene(g, { chapter: chapter.id, look: d.profile.look, goatOut, mood, t })
    },
    { fps: 30 },
  )

  const conv = talk({ label: chapter.title })
  const goat: Speaker = { name: vars.goat, side: 'left', avatar: () => goatFace(d.profile.look, goatOut), tone: 'goat' }
  const her: Speaker = { name: c.you, side: 'right', avatar: () => herFace(d.profile.look), tone: 'her' }
  const fern: Speaker = { name: HELPERS.desk.name, side: 'left', avatar: () => helperFace('desk'), tone: 'desk' }
  const sceneLine: Speaker = { name: '', side: 'left', tone: 'note' }
  const guides: { stop(): void }[] = []

  root.appendChild(
    screenLayout({
      class: 'story story--chapter',
      title: chapter.title,
      top: h('span', { class: 'story__kicker' }, fill(c.chapter, { n: String(n) })),
      back: () => ctx.navigate('/story'),
      backLabel: c.backToStory,
      body: [h('div', { class: 'story__frame scene' }, sceneCanvas), conv.el],
    }),
  )

  const goatSays = async (text: string, m?: GoatMood) => {
    if (m) mood = m
    await conv.say(goat, typeset(fill(text, vars)))
  }

  const run = async () => {
    for (const beat of chapter.beats) {
      if (isCoach(beat)) {
        const said = await conv.choose(her, {
          prompt: fill(beat.ask, vars),
          options: beat.options.map((o) => fill(o.says, vars)),
          own: { label: c.ownWay, field: fill(c.ownLabel, vars), hint: c.ownHint, say: fill(c.say, vars) },
        })
        if (said.index === null) {
          // Her own words: kept, and quoted back to her later (not in test mode).
          update((draft) => {
            addAdvice(draft, chapter.id, said.text, now())
          })
          await goatSays(beat.own, 'calm')
        } else {
          await goatSays(beat.options[said.index].reply, 'happy')
        }
      } else if (isBreathe(beat)) {
        // The breathing circle, together. Optional: Done whenever she likes.
        await new Promise<void>((resolve) => {
          let said = false
          const guide = breathGuide({
            words: BREATH_WORDS,
            size: 'big',
            onBreath: () => {
              if (said) return
              said = true
              mood = 'calm'
              void goatSays(beat.after, 'calm')
            },
          })
          guides.push(guide)
          conv.add(h('div', { class: 'story__breath' }, guide.el))
          conv.actions(
            button(c.breatheDone, {
              variant: 'secondary',
              icon: 'check',
              onClick: () => {
                guide.stop()
                resolve()
              },
            }),
          )
        })
      } else if (isRecall(beat)) {
        // Her own words, quoted back in her own bubble (the newest she typed). None yet: the goat's line.
        const kept = latestAdvice(save())
        if (kept) {
          await goatSays(beat.intro, 'calm')
          await conv.say(her, `“${kept.text}”`)
        } else await goatSays(beat.none, 'calm')
      } else if (beat.who === 'scene') {
        await conv.say(sceneLine, fill(beat.text, vars))
      } else if (beat.who === 'helper') {
        await conv.say(fern, fill(beat.text, vars))
      } else {
        await goatSays(beat.text, beat.mood)
      }
    }
    update((draft) => markChapterPlayed(draft, chapter.id, now()))
    mood = 'happy'
    conv.add(
      h(
        'div',
        { class: 'story__end' },
        h('h2', { class: 'story__end-title' }, fill(c.closeTitle, { n: String(n) })),
      ),
    )
    await goatSays(chapter.close, 'happy')
    const nextId = CHAPTER_IDS[chapterIndex(chapter.id) + 1]
    const buttons: HTMLElement[] = []
    // The end of part two: the new song, to play.
    if (chapter.id === CAMPFIRE_AFTER && isCampfireOpen(save())) {
      buttons.push(button(CAMPFIRE_COPY.go, { variant: 'primary', icon: 'festival', onClick: () => ctx.navigate('/campfire', { replace: true }) }))
    }
    if (nextId && isChapterOpen(save(), nextId)) {
      buttons.push(
        button(nextId === 'festival' ? FESTIVAL_GO : c.next, {
          variant: 'primary',
          icon: nextId === 'festival' ? 'festival' : 'next',
          onClick: () => ctx.navigate(nextId === 'festival' ? '/festival' : `/story/${nextId}`, { replace: true }),
        }),
      )
    }
    buttons.push(button(c.backToStory, { variant: buttons.length ? 'secondary' : 'primary', icon: 'book', onClick: () => ctx.navigate('/story', { replace: true }) }))
    buttons.push(button(c.camp, { variant: 'ghost', icon: 'tent', onClick: () => ctx.navigate('/camp') }))
    conv.actions(...buttons)
  }
  void run()

  return () => {
    for (const g of guides) g.stop()
    scene.stop()
    conv.destroy()
    sceneCanvas.width = 0
    sceneCanvas.height = 0
  }
}
