/**
 * The trail call (#/trail-call; v6, the improvement list, held back: model/extras.ts). She records one
 * short hum or sung line, about COURAGE.trailCallSeconds at most. One take, no retake: once it's made,
 * this screen only plays it. It plays at camp too.
 *
 * The sound is kept on this device only (storage/trailCall.ts, IndexedDB); the save records that she
 * made one (model/signs.ts markTrailCall). Anything that stops a recording (no microphone, a "no" to
 * the microphone, no recorder, nowhere to keep it) saves nothing and does not use up her one take. If
 * the save says she made one but this device doesn't have the sound (another device, or cleared), she
 * can record one here: she never heard that one on this device, so it isn't a retake.
 *
 * Test mode keeps the made-it mark in memory only (the sound itself is never kept in test mode).
 */
import './sign/sign.css'
import { goatAvatar, now, save, update } from '../app/context'
import type { Screen } from '../app/router'
import { TRAIL_CALL_COPY } from '../content/courage'
import { TRAIL_CALL_GOAT } from '../content/goatStory'
import { COURAGE } from '../game/tuning'
import { isTrailCallOffered } from '../model/extras'
import { typeset } from '../model/goatVoice'
import { markTrailCall, trailCallAt } from '../model/signs'
import { loadTrailCall, storeTrailCall } from '../storage/trailCall'
import { button, screenLayout } from '../ui/components'
import { h } from '../ui/dom'
import { goatBubble } from '../ui/goatBubble'

const c = TRAIL_CALL_COPY

/** A recorder type this browser can make (iPad Safari: mp4). '' = its own default. */
function pickMime(): string {
  const can = (t: string) => typeof MediaRecorder !== 'undefined' && typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(t)
  for (const t of ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm']) if (can(t)) return t
  return ''
}

/** Test mode's recording, for this visit only (never stored). */
let testSound: Blob | null = null

/** Play her trail call once, if this device has it. Resolves false when there's nothing to play. */
export async function playTrailCall(): Promise<boolean> {
  const blob = save().testMode ? testSound : await loadTrailCall()
  if (!blob) return false
  const url = URL.createObjectURL(blob)
  const el = new Audio(url)
  const done = () => URL.revokeObjectURL(url)
  el.addEventListener('ended', done, { once: true })
  el.addEventListener('error', done, { once: true })
  try {
    await el.play()
    return true
  } catch {
    done()
    return false
  }
}

export const trailCallScreen: Screen = (root, ctx) => {
  const d = save()
  if (!isTrailCallOffered(d, now())) {
    ctx.navigate('/camp', { replace: true })
    return
  }
  const bubble = goatBubble({ avatar: () => goatAvatar(d.profile.look), name: d.profile.goatName || 'Goat' })
  const body = h('div', { class: 'trail-call__body' })
  const note = h('p', { class: 'trail-call__note', 'aria-live': 'polite' })
  let stream: MediaStream | null = null
  let recorder: MediaRecorder | null = null
  let stopTimer: ReturnType<typeof setTimeout> | null = null
  let raf = 0
  let gone = false

  const stopStream = () => {
    for (const t of stream?.getTracks() ?? []) t.stop()
    stream = null
  }

  function showMade(): void {
    bubble.say(typeset(TRAIL_CALL_GOAT.after), { mood: 'happy', durationMs: 0 })
    note.textContent = c.made
    body.replaceChildren(
      note,
      h(
        'div',
        { class: 'sign__buttons' },
        button(c.play, { variant: 'primary', size: 'big', icon: 'sound-on', class: 'trail-call__play', onClick: () => void playTrailCall() }),
        button(c.camp, { variant: 'secondary', icon: 'tent', onClick: () => ctx.navigate('/camp') }),
      ),
    )
  }

  function showRecord(missing: boolean): void {
    bubble.say(typeset(TRAIL_CALL_GOAT.before), { mood: 'calm', durationMs: 0 })
    note.textContent = missing ? c.missing : ''
    body.replaceChildren(
      h('p', { class: 'trail-call__intro' }, c.intro),
      note,
      h('div', { class: 'sign__buttons' }, button(c.record, { variant: 'primary', size: 'big', icon: 'sound-on', class: 'trail-call__record', onClick: () => void record() }), button(c.camp, { variant: 'secondary', icon: 'tent', onClick: () => ctx.navigate('/camp') })),
    )
  }

  /** Anything that stops a recording: nothing saved, her one take not used. */
  function cantRecord(): void {
    stopStream()
    if (gone) return
    showRecord(false)
    note.textContent = c.noMic
  }

  async function record(): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return cantRecord()
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      return cantRecord()
    }
    if (gone) return stopStream()
    const mime = pickMime()
    try {
      recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream)
    } catch {
      return cantRecord()
    }
    const parts: Blob[] = []
    recorder.addEventListener('dataavailable', (e) => {
      if (e.data && e.data.size > 0) parts.push(e.data)
    })
    recorder.addEventListener('stop', () => {
      stopStream()
      cancelAnimationFrame(raf)
      if (stopTimer) clearTimeout(stopTimer)
      if (gone) return
      const blob = new Blob(parts, { type: recorder?.mimeType || mime || 'audio/mp4' })
      if (!blob.size) return cantRecord()
      void finishCall(blob)
    })
    const ring = h('span', { class: 'sign__ring trail-call__ring', role: 'img', 'aria-label': c.ringLabel })
    ring.style.setProperty('--left', '0')
    body.replaceChildren(h('p', { class: 'trail-call__recording' }, c.recording), h('div', { class: 'sign__buttons' }, ring, button(c.stop, { variant: 'primary', size: 'big', icon: 'check', class: 'trail-call__stop', onClick: () => recorder?.state === 'recording' && recorder.stop() })))
    const started = performance.now()
    const tick = () => {
      const used = Math.min(1, (performance.now() - started) / (COURAGE.trailCallSeconds * 1000))
      ring.style.setProperty('--left', String(used))
      if (used < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    recorder.start()
    stopTimer = setTimeout(() => {
      if (recorder?.state === 'recording') recorder.stop()
    }, COURAGE.trailCallSeconds * 1000)
  }

  async function finishCall(blob: Blob): Promise<void> {
    if (save().testMode) testSound = blob
    else if (!(await storeTrailCall(blob))) return cantRecord()
    if (gone) return
    update((draft) => markTrailCall(draft, now()))
    showMade()
  }

  root.appendChild(
    screenLayout({
      class: 'trail-call sign',
      title: c.title,
      back: () => ctx.navigate('/camp'),
      backLabel: c.camp,
      body: [h('div', { class: 'sign__bubble' }, bubble.el), body],
    }),
  )

  // Made already: play it (if this device has it). Otherwise, the one take.
  if (trailCallAt(d)) {
    showMade()
    if (!d.testMode)
      void loadTrailCall().then((blob) => {
        if (!blob && !gone) showRecord(true)
      })
  } else showRecord(false)

  return () => {
    gone = true
    if (stopTimer) clearTimeout(stopTimer)
    cancelAnimationFrame(raf)
    if (recorder?.state === 'recording') recorder.stop()
    stopStream()
    bubble.destroy()
  }
}
