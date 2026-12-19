/**
 * The Mountain Festival's sound (courage update, part 6), all synthesised: the goat singing the song
 * (content/festivalSong.ts) with a bleaty "baa" voice, soft chords and a gentle pulse under it, the
 * count-in clicks, her drum, and the clicks for "Tune the taps".
 *
 * Timing on an iPad: everything is scheduled ahead on the AudioContext clock (a short look-ahead loop),
 * and taps are measured on the clock of what is actually coming out of the speaker
 * (`getOutputTimestamp`, with a latency fallback), so a tap lines up with the beat she HEARS. Whatever
 * is left (her touch, Bluetooth headphones) is the tap-along calibration's job: `latencyMs`, saved per
 * device. With no running audio (never unlocked) a performance-clock stand-in keeps the show going in
 * silence, beats and all.
 */
import { BEATS_PER_BAR, COUNT_IN, SONG, midiHz, songBeats, type Bar } from '../content/festivalSong'
import { COURAGE } from '../game/tuning'
import { audio } from './audio'

/** Seconds on one clock: what is coming out of the speaker now, and when a tap event happened. */
export interface ShowClock {
  now(): number
  at(eventTimeStamp: number): number
  /** The AudioContext (null: a silent show on the performance clock). */
  ctx: AudioContext | null
}

export function showClock(): ShowClock {
  const ctx = audio.ctx()
  if (!ctx) {
    return { now: () => performance.now() / 1000, at: (ts) => ts / 1000, ctx: null }
  }
  const latency = (): number => {
    const c = ctx as AudioContext & { outputLatency?: number }
    return (c.baseLatency || 0) + (c.outputLatency || 0)
  }
  const stamp = (): { contextTime: number; performanceTime: number } | null => {
    try {
      const s = ctx.getOutputTimestamp?.()
      if (s && typeof s.contextTime === 'number' && typeof s.performanceTime === 'number' && s.performanceTime > 0) {
        return { contextTime: s.contextTime, performanceTime: s.performanceTime }
      }
    } catch {
      // Older WebKit: fall back to the latency estimate.
    }
    return null
  }
  return {
    ctx,
    now: () => {
      const s = stamp()
      return s ? s.contextTime + (performance.now() - s.performanceTime) / 1000 : ctx.currentTime - latency()
    },
    at: (ts) => {
      const s = stamp()
      return s ? s.contextTime + (ts - s.performanceTime) / 1000 : ctx.currentTime - latency() - (performance.now() - ts) / 1000
    },
  }
}

// ---------------------------------------------------------------------------------------------
// Little instruments

function out(): AudioNode | null {
  return audio.out()
}

/**
 * The goat's singing voice: a bleaty "baa" on each note, scooping up into the pitch. `hum`: softer, with
 * a closed "mm" vowel (the forgotten word). `wobble`: the note sags a little and its vibrato widens (a
 * wobbly ending).
 */
function voice(ctx: AudioContext, dest: AudioNode, midi: number, t: number, dur: number, how: { hum?: boolean; wobble?: boolean } = {}): void {
  const f = midiHz(midi)
  const level = how.hum ? 0.06 : 0.16
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(level, t + 0.04)
  g.gain.setValueAtTime(level, t + Math.max(0.05, dur - 0.12))
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08)
  // The "aa" vowel: two soft resonances.
  const f1 = ctx.createBiquadFilter()
  f1.type = 'bandpass'
  f1.frequency.value = how.hum ? 320 : 820
  f1.Q.value = 2.2
  const f2 = ctx.createBiquadFilter()
  f2.type = 'bandpass'
  f2.frequency.value = how.hum ? 900 : 1250
  f2.Q.value = 3
  const mix = ctx.createGain()
  mix.gain.value = 1.4
  const o1 = ctx.createOscillator()
  o1.type = 'sawtooth'
  const o2 = ctx.createOscillator()
  o2.type = 'triangle'
  for (const o of [o1, o2]) {
    o.frequency.setValueAtTime(f * 0.94, t)
    o.frequency.exponentialRampToValueAtTime(f, t + 0.07)
    // A wobbly ending: the note sags a little before it ends.
    if (how.wobble) o.frequency.exponentialRampToValueAtTime(f * 0.97, t + Math.max(0.1, dur))
  }
  o2.detune.value = 6
  // Vibrato that grows into the note, and a quick goat flutter at its start ("ba-a-a").
  const vib = ctx.createOscillator()
  vib.frequency.value = 5.8
  const vibDepth = ctx.createGain()
  vibDepth.gain.setValueAtTime(0, t)
  vibDepth.gain.linearRampToValueAtTime(f * (how.wobble ? 0.02 : 0.008), t + Math.min(0.3, dur))
  vib.connect(vibDepth)
  vibDepth.connect(o1.frequency)
  vibDepth.connect(o2.frequency)
  const flutter = ctx.createOscillator()
  flutter.frequency.value = 11
  const flutterDepth = ctx.createGain()
  flutterDepth.gain.setValueAtTime(0.05, t)
  flutterDepth.gain.linearRampToValueAtTime(0, t + 0.22)
  flutter.connect(flutterDepth)
  flutterDepth.connect(g.gain)
  o1.connect(f1)
  o1.connect(f2)
  o2.connect(mix)
  f1.connect(g)
  f2.connect(g)
  mix.connect(g)
  g.connect(dest)
  const end = t + dur + 0.12
  for (const o of [o1, o2, vib, flutter]) {
    o.start(t)
    o.stop(end)
  }
  o1.onended = () => {
    for (const n of [o1, o2, vib, flutter, vibDepth, flutterDepth, f1, f2, mix, g]) n.disconnect()
  }
}

/** A soft chord under a bar. */
function pad(ctx: AudioContext, dest: AudioNode, notes: readonly number[], t: number, dur: number): void {
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(0.035, t + 0.18)
  g.gain.setValueAtTime(0.035, t + dur - 0.2)
  g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.25)
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 1400
  lp.connect(g)
  g.connect(dest)
  const oscs = notes.map((m) => {
    const o = ctx.createOscillator()
    o.type = 'triangle'
    o.frequency.value = midiHz(m)
    o.connect(lp)
    o.start(t)
    o.stop(t + dur + 0.3)
    return o
  })
  oscs[0].onended = () => {
    for (const n of [...oscs, lp, g]) n.disconnect()
  }
}

/** The pulse: a soft low "bom" on beats 1 and 3, a light shaker on every beat. */
function pulse(ctx: AudioContext, dest: AudioNode, t: number, strong: boolean, click = false): void {
  const g = ctx.createGain()
  const o = ctx.createOscillator()
  if (click) {
    // Count-in and tuning clicks: a clear wooden tick.
    o.type = 'triangle'
    o.frequency.setValueAtTime(1500, t)
    o.frequency.exponentialRampToValueAtTime(900, t + 0.04)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08)
  } else if (strong) {
    o.type = 'sine'
    o.frequency.setValueAtTime(130, t)
    o.frequency.exponentialRampToValueAtTime(55, t + 0.18)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.28, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
  } else {
    o.type = 'triangle'
    o.frequency.setValueAtTime(2600, t)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.035, t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05)
  }
  o.connect(g)
  g.connect(dest)
  o.start(t)
  o.stop(t + 0.35)
  o.onended = () => {
    o.disconnect()
    g.disconnect()
  }
}

/** Her drum, right now: a warm round "bom". */
export function drumHit(): void {
  const ctx = audio.ctx()
  const dest = out()
  if (!ctx || !dest || audio.isMuted()) return
  const t = ctx.currentTime + 0.002
  const g = ctx.createGain()
  const o = ctx.createOscillator()
  o.type = 'sine'
  o.frequency.setValueAtTime(210, t)
  o.frequency.exponentialRampToValueAtTime(95, t + 0.12)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.3, t + 0.006)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22)
  o.connect(g)
  g.connect(dest)
  o.start(t)
  o.stop(t + 0.25)
  o.onended = () => {
    o.disconnect()
    g.disconnect()
  }
}

// ---------------------------------------------------------------------------------------------
// The show

export interface SongEvent {
  /** Seconds from the first count-in click. */
  at: number
  kind: 'note'
  midi: number
  beats: number
  /** Hummed softly (the forgotten word), and sagging at the end (a wobbly ending). */
  hum?: boolean
  wobble?: boolean
}

/**
 * When each melody note starts, in seconds from the first count-in click (for the goat's mouth and
 * notes). The festival song unless another is given (Campfire Night's).
 */
export function songNotes(spb = 60 / COURAGE.festivalBpm, song: readonly Bar[] = SONG): SongEvent[] {
  const out: SongEvent[] = []
  let beat = COUNT_IN
  for (const bar of song) {
    for (const [midi, beats] of bar.melody) {
      if (midi > 0) {
        const e: SongEvent = { at: beat * spb, kind: 'note', midi, beats }
        if (bar.hum) e.hum = true
        if (bar.wobble) e.wobble = true
        out.push(e)
      }
      beat += beats
    }
  }
  return out
}

/** Seconds from the first count-in click to the start of a bar (0-based, after the count-in). */
export function barStart(bar: number, spb: number): number {
  return (COUNT_IN + bar * BEATS_PER_BAR) * spb
}

export interface SongPlayer {
  clock: ShowClock
  /** Show-clock time of the first count-in click. */
  start: number
  /** Seconds per beat. */
  spb: number
  /** Beats in the whole show (count-in included). */
  beats: number
  /** Seconds the show lasts (to the end of the last note). */
  length: number
  /** Wall-clock time (performance.now() in seconds) of the first count-in click, for `songOver`. */
  wallStart: number
  stop(): void
}

/** Seconds past the song's length by the wall clock after which the show ends anyway. */
export const SONG_WALL_GRACE = 2

/**
 * Is the show over? By the show clock (`sinceStart`), or, if the audio clock stalled (iOS can
 * interrupt or suspend audio mid-song, and then the context's time stops), by the wall clock a
 * moment later, so the end card always comes.
 */
export function songOver(sinceStart: number, wallSinceStart: number, length: number): boolean {
  return sinceStart > length || wallSinceStart > length + SONG_WALL_GRACE
}

/**
 * Start the song: the count-in, then the goat sings with the chords and pulse under her. Scheduling
 * runs a little ahead in small slices, so stopping is immediate and nothing piles up.
 */
export function playSong(song: readonly Bar[] = SONG, bpm: number = COURAGE.festivalBpm): SongPlayer {
  const clock = showClock()
  const ctx = clock.ctx
  const spb = 60 / bpm
  const beats = songBeats(song)
  const start = clock.now() + 0.6
  const wallStart = performance.now() / 1000 + 0.6
  const length = beats * spb + 0.6
  let stopped = false
  let timer: ReturnType<typeof setInterval> | null = null
  if (ctx) {
    // On the context's own clock: the first click at `start` as heard, so schedule it latency earlier.
    const ahead = ctx.currentTime - clock.now()
    const ctxStart = start + ahead
    const notes = songNotes(spb, song)
    let ni = 0
    let bi = 0
    let bar = 0
    const LOOK = 0.25
    const tick = () => {
      if (stopped) return
      const dest = out()
      const horizon = ctx.currentTime + LOOK
      while (bi < beats && ctxStart + bi * spb < horizon) {
        const t = ctxStart + bi * spb
        if (dest && t >= ctx.currentTime - 0.02) pulse(ctx, dest, t, bi % 2 === 0 && bi >= COUNT_IN, bi < COUNT_IN)
        bi++
      }
      while (bar < song.length && ctxStart + (COUNT_IN + bar * BEATS_PER_BAR) * spb < horizon) {
        const t = ctxStart + (COUNT_IN + bar * BEATS_PER_BAR) * spb
        if (dest && t >= ctx.currentTime - 0.02) pad(ctx, dest, song[bar].chord, t, BEATS_PER_BAR * spb)
        bar++
      }
      while (ni < notes.length && ctxStart + notes[ni].at < horizon) {
        const n = notes[ni]
        const t = ctxStart + n.at
        if (dest && t >= ctx.currentTime - 0.02) voice(ctx, dest, n.midi, t, n.beats * spb * 0.92, { hum: n.hum, wobble: n.wobble })
        ni++
      }
    }
    tick()
    timer = setInterval(tick, 60)
  }
  return {
    clock,
    start,
    spb,
    beats,
    length,
    wallStart,
    stop: () => {
      stopped = true
      if (timer) clearInterval(timer)
      timer = null
    },
  }
}

// ---------------------------------------------------------------------------------------------
// Tune the taps

export interface TuneRun {
  clock: ShowClock
  /** Show-clock times of the clicks she taps along with (after the lead-in). */
  clicks: number[]
  /** Show-clock time of the very first lead-in click. */
  start: number
  spb: number
  stop(): void
}

/** Four lead-in clicks, then COURAGE.calibrateClicks clicks to tap with (90 a minute). */
export function playTuneClicks(): TuneRun {
  const clock = showClock()
  const ctx = clock.ctx
  const spb = 60 / 90
  const lead = 4
  const start = clock.now() + 0.6
  const clicks = Array.from({ length: COURAGE.calibrateClicks }, (_, i) => start + (lead + i) * spb)
  const dest = out()
  if (ctx && dest) {
    const ahead = ctx.currentTime - clock.now()
    for (let i = 0; i < lead + COURAGE.calibrateClicks; i++) pulse(ctx, dest, start + ahead + i * spb, false, true)
  }
  return { clock, clicks, start, spb, stop: () => undefined }
}

/**
 * How late her taps land after the clicks (ms), from the taps she made: each tap is matched to the
 * nearest click within 0.35 s; with at least COURAGE.calibrateMinTaps matches, the median offset
 * (clamped to the tuning's limits). Null when there weren't enough taps to tell.
 */
export function latencyFrom(clicks: readonly number[], taps: readonly number[]): number | null {
  const offsets: number[] = []
  const used = new Set<number>()
  for (const tap of taps) {
    let best = -1
    let bestD = Infinity
    clicks.forEach((c, i) => {
      const d = Math.abs(tap - c)
      if (d < bestD && !used.has(i)) {
        bestD = d
        best = i
      }
    })
    if (best >= 0 && bestD <= 0.35) {
      used.add(best)
      offsets.push(tap - clicks[best])
    }
  }
  if (offsets.length < COURAGE.calibrateMinTaps) return null
  offsets.sort((a, b) => a - b)
  const mid = offsets.length >> 1
  const median = offsets.length % 2 ? offsets[mid] : (offsets[mid - 1] + offsets[mid]) / 2
  return Math.round(Math.min(COURAGE.latencyMaxMs, Math.max(COURAGE.latencyMinMs, median * 1000)))
}

/**
 * Is this tap on a beat? `songTime`: seconds since the first count-in click, already corrected for
 * her calibration. Returns the beat's index (each beat answers once: pass the ones already taken), or
 * null. The window is generous on purpose (COURAGE.festivalWindow).
 */
/**
 * Did she keep the drum going after some beats slipped by? True when, after her first beat on the
 * drum, at least one song beat went untapped and she tapped a later beat anyway. Count-in beats
 * don't count. Only ever a yes or no for one plain sentence at the end: never a number or a score.
 */
export function keptGoing(taken: ReadonlySet<number>, beats: number, countIn: number): boolean {
  let started = false
  let slipped = false
  for (let i = countIn; i < beats; i++) {
    if (taken.has(i)) {
      if (slipped) return true
      started = true
    } else if (started) slipped = true
  }
  return false
}

export function beatFor(songTime: number, spb: number, beats: number, taken: ReadonlySet<number>): number | null {
  const i = Math.round(songTime / spb)
  if (i < 0 || i >= beats || taken.has(i)) return null
  return Math.abs(songTime - i * spb) <= COURAGE.festivalWindow ? i : null
}
