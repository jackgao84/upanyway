/**
 * The Mountain Festival (#/festival; courage update, part 6), the finale of the goat's story. Up on a
 * stage by the lake with the mountain's goats watching, the goat sings an original song
 * (content/festivalSong.ts, synthesised in audio/festival.ts) while she taps the beat on a big drum.
 *
 * No score of any kind (the owner's reject): nothing is counted, a missed beat costs nothing, a tap on
 * the beat just makes the drum sparkle, and the show only ends early if she taps "Stop the show" (or
 * leaves). Before the song: "Remember what you told {goat}?" with the words she typed in the story.
 * "Tune the taps" lines the beat up with this device (taps to clicks; the median offset is saved as
 * `festival.latencyMs`); the first time she starts the song it is offered once, and she can say not now.
 *
 * Once open it can be played as often as she likes. The first show counts for the On Stage badge.
 * Camp, not climbing: none of this uses the day's climbing time. Test mode writes nothing.
 *
 * Campfire Night (#/campfire) is the same show for part two's new song (content/campfireSong.ts), at
 * night by a fire, once chapter 7 has been played: in one bar the goat forgets a word and hums
 * (CAMPFIRE_GOAT.forgot), and the song ends a little wobbly. It records nothing and earns nothing.
 */
import './festival/festival.css'
import { animate, goatAvatar, now, save, sizeCanvas, update } from '../app/context'
import type { Screen } from '../app/router'
import { audio } from '../audio/audio'
import { barStart, beatFor, drumHit, keptGoing, latencyFrom, playSong, playTuneClicks, songNotes, songOver, type SongPlayer, type TuneRun } from '../audio/festival'
import type { BadgeId } from '../content/badges'
import { CAMPFIRE_FORGOT_BAR, CAMPFIRE_SONG } from '../content/campfireSong'
import { fill } from '../content/copy'
import { CAMPFIRE_COPY, FESTIVAL_COPY, GOAT_STORY_COPY } from '../content/courage'
import { COUNT_IN, SONG, type Bar } from '../content/festivalSong'
import { CAMPFIRE_GOAT, FESTIVAL_GOAT } from '../content/goatStory'
import { COURAGE } from '../game/tuning'
import type { SaveData } from '../storage/schema'
import { campfireSinger } from '../game/art/campfireSinger'
import { FEST_H, FEST_W, FestivalArt } from '../game/art/festivalScene'
import { isGoatOut } from '../model/unlocks'
import { evaluateBadges } from '../model/badges'
import { typeset } from '../model/goatVoice'
import { festivalLatency, isCampfireOpen, isChapterOpen, isChapterPlayed, recordFestivalShow, setFestivalLatency } from '../model/story'
import { button, screenLayout, sheet, type OverlayHandle } from '../ui/components'
import { h } from '../ui/dom'
import { goatBubble } from '../ui/goatBubble'
import { badgeCards, CardQueue } from './climb/cards'

type Phase = 'waiting' | 'singing' | 'done'

/** Tuned this visit already (the first Start offers it once). */
let offeredTune = false

type ShowCopy = { -readonly [K in keyof typeof FESTIVAL_COPY]: string }
interface ShowGoat {
  before: readonly [string, string]
  start: string
  end: readonly [string, string]
  keptGoing: string
  stopped: string
  again: string
  /** Said as the goat hums the bar it forgot (Campfire Night). */
  forgot?: string
}

/** One show: the festival, or Campfire Night. */
interface Show {
  copy: ShowCopy
  goat: ShowGoat
  song: readonly Bar[]
  bpm: number
  /** The bar the goat forgets and hums (null: none). */
  forgotBar: number | null
  night: boolean
  isOpen(d: SaveData): boolean
  /** Played before (the goat's "again?" line). */
  playedBefore(d: SaveData): boolean
  /** At Start: what the show records, and the badges it earns. */
  started(draft: SaveData, at: Date): BadgeId[]
}

const FESTIVAL_SHOW: Show = {
  copy: FESTIVAL_COPY,
  goat: FESTIVAL_GOAT,
  song: SONG,
  bpm: COURAGE.festivalBpm,
  forgotBar: null,
  night: false,
  isOpen: (d) => isChapterOpen(d, 'festival'),
  playedBefore: (d) => isChapterPlayed(d, 'festival'),
  started: (draft, at) => {
    recordFestivalShow(draft, at)
    return evaluateBadges(draft, at)
  },
}

const CAMPFIRE_SHOW: Show = {
  copy: { ...FESTIVAL_COPY, ...CAMPFIRE_COPY },
  goat: CAMPFIRE_GOAT,
  song: CAMPFIRE_SONG,
  bpm: COURAGE.campfireBpm,
  forgotBar: CAMPFIRE_FORGOT_BAR,
  night: true,
  isOpen: isCampfireOpen,
  playedBefore: () => false,
  started: () => [],
}

export const festivalScreen: Screen = (root, ctx) => showScreen(FESTIVAL_SHOW, root, ctx)
export const campfireScreen: Screen = (root, ctx) => showScreen(CAMPFIRE_SHOW, root, ctx)

function showScreen(show: Show, root: HTMLElement, ctx: Parameters<Screen>[1]): ReturnType<Screen> {
  const c = show.copy
  const d = save()
  if (!show.isOpen(d)) {
    ctx.navigate('/story', { replace: true })
    return
  }
  const goatName = d.profile.goatName || 'Goat'
  const vars = { goat: goatName }
  const art = new FestivalArt(show.night ? { night: true, singer: campfireSinger(d.profile.look, isGoatOut(d)) } : {})
  const cards = new CardQueue()
  const spbOf = 60 / show.bpm
  const notes = songNotes(spbOf, show.song)
  const forgotAt = show.forgotBar !== null && show.forgotBar >= 0 ? barStart(show.forgotBar, spbOf) : null
  let saidForgot = false

  let phase: Phase = 'waiting'
  let player: SongPlayer | null = null
  let lastTap = -10
  let tuneSheet: OverlayHandle | null = null
  let tuneRun: TuneRun | null = null

  // ----------------------------------------------------------------- the stage
  const canvas = h('canvas', { class: 'festival__stage', role: 'img', 'aria-label': fill(c.sceneLabel, vars) })
  // The still part of the picture, painted once per size (an older iPad redraws only what moves).
  let backdrop: HTMLCanvasElement | null = null
  let backdropKey = ''
  const loop = animate(
    canvas,
    (t) => {
      const size = sizeCanvas(canvas)
      const g = canvas.getContext('2d')
      if (!size || !g) return
      const s = Math.min(size.w / FEST_W, size.h / FEST_H)
      const fit = [size.dpr * s, 0, 0, size.dpr * s, (size.dpr * (size.w - FEST_W * s)) / 2, size.dpr * (size.h - FEST_H * s)] as const
      const key = `${canvas.width}x${canvas.height}`
      if (key !== backdropKey || !backdrop) {
        backdropKey = key
        backdrop ??= document.createElement('canvas')
        backdrop.width = canvas.width
        backdrop.height = canvas.height
        const b = backdrop.getContext('2d')
        if (b) {
          b.fillStyle = '#9fcb7a'
          b.fillRect(0, 0, backdrop.width, backdrop.height)
          b.setTransform(...fit)
          art.drawBackdrop(b)
        }
      }
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.drawImage(backdrop, 0, 0)
      g.setTransform(...fit)
      let note = 0
      let beatPhase = 0
      if (player && phase === 'singing') {
        const st = player.clock.now() - player.start
        beatPhase = st > 0 ? (st / player.spb) % 1 : 0
        for (const n of notes) {
          if (st >= n.at && st < n.at + n.beats * player.spb * 0.92) note = 1
        }
        ring(st)
        if (forgotAt !== null && !saidForgot && st >= forgotAt && show.goat.forgot) {
          saidForgot = true
          say(show.goat.forgot, 'wobbly', 3200)
        }
        if (songOver(st, performance.now() / 1000 - player.wallStart, player.length)) finish(false)
      }
      art.draw(g, { t, look: d.profile.look, phase, note, sinceTap: performance.now() / 1000 - lastTap, beatPhase })
    },
    { fps: 30 },
  )

  // ----------------------------------------------------------------- the goat and the words
  // Out of the backpack here: its face in the bubble matches the goat on the stage.
  const bubble = goatBubble({ avatar: () => goatAvatar(d.profile.look, { out: true }), name: goatName })
  const say = (text: string, mood: 'calm' | 'happy' | 'scared' | 'giggly' | 'wobbly' = 'calm', ms = 0) =>
    bubble.say(typeset(text), { mood, durationMs: ms })
  const controls = h('div', { class: 'festival__controls' })

  // The drum: the whole pad takes touches; an approach ring closes in on each beat.
  const approach = h('span', { class: 'fest-pad__ring', 'aria-hidden': 'true' })
  const pad = h(
    'button',
    { type: 'button', class: 'fest-pad', 'aria-label': c.padLabel },
    approach,
    h('span', { class: 'fest-pad__skin', 'aria-hidden': 'true' }),
    h('span', { class: 'fest-pad__label' }, c.pad),
  ) as HTMLButtonElement
  const taken = new Set<number>()
  const onTap = (ts: number) => {
    drumHit()
    lastTap = performance.now() / 1000
    pad.classList.remove('is-hit', 'is-tap')
    void pad.offsetWidth
    pad.classList.add('is-tap')
    if (!player || phase !== 'singing') return
    const latency = (festivalLatency(save()) ?? 0) / 1000
    const songTime = player.clock.at(ts) - latency - player.start
    const beat = beatFor(songTime, player.spb, player.beats, taken)
    if (beat !== null) {
      // On a beat: the drum sparkles. Nothing is counted, and a missed beat does nothing at all.
      taken.add(beat)
      pad.classList.add('is-hit')
    }
  }
  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    onTap(e.timeStamp)
  })
  pad.addEventListener('keydown', (e) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    if (!e.repeat) onTap(performance.now())
  })
  // A tap made with the pointer already counted on pointerdown; the click that follows does nothing.
  pad.addEventListener('click', (e) => e.preventDefault())

  function ring(st: number): void {
    if (!player) return
    const k = st / player.spb
    const toNext = Math.ceil(k) - k
    approach.style.transform = `scale(${1 + toNext * 0.32})`
    approach.style.opacity = st < 0 ? '0' : String(0.35 + (1 - toNext) * 0.65)
    countIn.hidden = !(st > -0.6 && st < COUNT_IN * player.spb)
  }

  const countIn = h('p', { class: 'festival__countin' }, c.countIn)
  countIn.hidden = true
  const soundNote = h('p', { class: 'festival__sound' }, c.soundOff)
  const refreshSound = () => {
    soundNote.hidden = !audio.isMuted()
  }
  refreshSound()
  const offAudio = audio.onChange(refreshSound)

  // ----------------------------------------------------------------- phases
  function intro(again: boolean): void {
    phase = 'waiting'
    player?.stop()
    player = null
    if (again) say(show.goat.again, 'wobbly')
    else {
      say(show.goat.before[0], 'scared')
      later(() => {
        if (phase === 'waiting') say(show.goat.before[1], 'wobbly')
      }, 3500)
    }
    const advice = save().story.advice.slice(-3)
    controls.replaceChildren(
      h('p', { class: 'festival__intro' }, fill(c.intro, vars)),
      ...(advice.length
        ? [
            h(
              'section',
              { class: 'festival__remember' },
              h('h2', { class: 'festival__remember-title' }, fill(GOAT_STORY_COPY.remember, vars)),
              h('ul', { class: 'festival__quotes' }, ...advice.map((a) => h('li', null, `“${a.text}”`))),
            ),
          ]
        : []),
      soundNote,
      h(
        'div',
        { class: 'festival__buttons' },
        button(c.start, { variant: 'primary', size: 'big', icon: 'festival', class: 'festival__start', onClick: () => startWanted() }),
        button(c.tune, { variant: 'secondary', icon: 'settings', class: 'festival__tune', onClick: () => openTune(null) }),
      ),
    )
  }

  /** Start: the first time on a device with no tuning, offer "Tune the taps" once. */
  function startWanted(): void {
    if (festivalLatency(save()) === null && !offeredTune) {
      offeredTune = true
      openTune(() => startShow())
      return
    }
    startShow()
  }

  function startShow(): void {
    if (phase === 'singing') return
    phase = 'singing'
    taken.clear()
    saidForgot = false
    let badges: BadgeId[] = []
    update((draft) => {
      badges = show.started(draft, now())
    })
    badgeCards(badges, cards)
    say(show.goat.start, 'happy', 2600)
    controls.replaceChildren(
      countIn,
      soundNote,
      pad,
      button(c.stop, { variant: 'ghost', icon: 'close', class: 'festival__stop', onClick: () => finish(true) }),
    )
    // Give the audio a moment to wake (the Start tap unlocks it on a first visit), then start.
    later(() => {
      if (phase === 'singing') player = playSong(show.song, show.bpm)
    }, audio.ctx() ? 0 : 350)
    requestAnimationFrame(() => pad.focus({ preventScroll: true }))
  }

  function finish(stopped: boolean): void {
    if (phase !== 'singing') return
    phase = 'done'
    // Some beats slipped by and she drummed on: said once, plainly, with nothing counted.
    const kept = !stopped && !!player && keptGoing(taken, player.beats, COUNT_IN)
    player?.stop()
    player = null
    approach.style.opacity = '0'
    if (stopped) say(show.goat.stopped, 'calm')
    else {
      say(show.goat.end[0], 'happy')
      later(() => {
        if (phase === 'done') say(kept ? show.goat.keptGoing : show.goat.end[1], 'giggly')
      }, 4000)
    }
    controls.replaceChildren(
      h('h2', { class: 'festival__end-title' }, stopped ? c.stoppedTitle : fill(c.endTitle, vars)),
      h('p', { class: 'festival__end-text' }, stopped ? c.stoppedText : c.endText),
      ...(kept ? [h('p', { class: 'festival__end-text festival__kept' }, c.keptGoingText)] : []),
      h(
        'div',
        { class: 'festival__buttons' },
        button(c.again, { variant: 'primary', size: 'big', icon: 'festival', onClick: () => intro(true) }),
        button(c.story, { variant: 'secondary', icon: 'book', onClick: () => ctx.navigate('/story') }),
        button(c.camp, { variant: 'ghost', icon: 'tent', onClick: () => ctx.navigate('/camp') }),
      ),
    )
  }

  // ----------------------------------------------------------------- tune the taps
  function openTune(then: (() => void) | null): void {
    // Seen once this visit (from its button or from Start): Start won't offer it again.
    offeredTune = true
    tuneSheet?.close()
    const status = h('p', { class: 'fest-tune__status', 'aria-live': 'polite' })
    const taps: number[] = []
    const tunePad = h('button', { type: 'button', class: 'fest-pad fest-pad--tune', 'aria-label': c.padLabel }, h('span', { class: 'fest-pad__skin', 'aria-hidden': 'true' }), h('span', { class: 'fest-pad__label' }, c.pad)) as HTMLButtonElement
    tunePad.disabled = true
    const tap = (ts: number) => {
      drumHit()
      tunePad.classList.remove('is-tap')
      void tunePad.offsetWidth
      tunePad.classList.add('is-tap')
      if (tuneRun) taps.push(tuneRun.clock.at(ts))
    }
    tunePad.addEventListener('pointerdown', (e) => {
      e.preventDefault()
      tap(e.timeStamp)
    })
    tunePad.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        e.preventDefault()
        tap(performance.now())
      }
    })
    const startBtn = button(c.tuneStart, {
      variant: 'primary',
      icon: 'next',
      onClick: () => {
        if (!audio.ctx() || audio.isMuted()) {
          status.textContent = c.tuneNoSound
          return
        }
        taps.length = 0
        status.textContent = ''
        startBtn.hidden = true
        tunePad.disabled = false
        tunePad.focus({ preventScroll: true })
        const run = playTuneClicks()
        tuneRun = run
        const end = run.clicks[run.clicks.length - 1] - run.clock.now() + run.spb
        later(() => {
          if (tuneRun !== run) return
          tuneRun = null
          tunePad.disabled = true
          const ms = latencyFrom(run.clicks, taps)
          if (ms === null) {
            status.textContent = c.tuneMissed
            startBtn.hidden = false
            startBtn.querySelector('.btn__label')!.textContent = c.tuneAgain
            return
          }
          update((draft) => setFestivalLatency(draft, ms))
          status.textContent = c.tuneDone
          later(() => {
            tuneSheet?.close()
          }, 900)
        }, Math.max(500, end * 1000))
      },
    })
    tuneSheet = sheet({
      title: c.tuneTitle,
      body: [h('p', { class: 'fest-tune__text' }, c.tuneText), tunePad, status],
      actions: [{ label: c.tuneSkip, variant: 'secondary', onClick: () => undefined }, startBtn],
      class: 'fest-tune',
      onClose: () => {
        tuneRun = null
        tuneSheet = null
        if (then) then()
      },
    })
  }

  // ----------------------------------------------------------------- housekeeping
  const timers = new Set<ReturnType<typeof setTimeout>>()
  function later(fn: () => void, ms: number): void {
    const id = setTimeout(() => {
      timers.delete(id)
      fn()
    }, ms)
    timers.add(id)
  }
  // Leaving the app (or the screen going to sleep) is stopping the show.
  const onHidden = () => {
    if (document.visibilityState === 'hidden') finish(true)
  }
  document.addEventListener('visibilitychange', onHidden)

  root.appendChild(
    screenLayout({
      class: 'festival',
      title: c.title,
      back: () => ctx.navigate('/story'),
      backLabel: c.story,
      body: [h('div', { class: 'festival__frame scene' }, canvas), h('div', { class: 'festival__bubble' }, bubble.el), controls],
    }),
  )
  intro(show.playedBefore(d))

  return () => {
    phase = 'done'
    player?.stop()
    tuneSheet?.close()
    for (const id of timers) clearTimeout(id)
    document.removeEventListener('visibilitychange', onHidden)
    offAudio()
    loop.stop()
    art.destroy()
    if (backdrop) {
      backdrop.width = 0
      backdrop.height = 0
    }
    bubble.destroy()
    cards.destroy()
    canvas.width = 0
    canvas.height = 0
  }
}
