/**
 * The goat's stage fright: four chapters, then the festival, then part two ("A new song", chapters
 * 5–7), each chapter with one turn where she coaches the goat. The owner's rule: the goat's fear is
 * never solved by being told not to be scared.
 */
import { describe, expect, it } from 'vitest'
import { fill } from '../../src/content/copy'
import { CAMPFIRE_GOAT, CHAPTERS, FESTIVAL_GOAT, SIGN_GOAT, TRAIL_CALL_GOAT, isBreathe, isCoach, isRecall, type Beat, type CoachBeat } from '../../src/content/goatStory'
import { MAX_GOAT_WORDS, bannedIn, plain, wordCount } from './voice'

const GOAT = { goat: 'Butterscotch' }
const NOT_SCARED = /don'?t be (scared|afraid|nervous)|do not be scared|nothing to be (scared|afraid) of|no need to be|stop being (scared|afraid|nervous)|not scary|you'?re not scared|forget (about )?(being )?scared|calm down|don'?t worry/

/** Every line the goat says in the story and at the festival. */
function goatLines(): [string, string][] {
  const out: [string, string][] = []
  for (const ch of CHAPTERS) {
    ch.beats.forEach((b, i) => {
      if (isCoach(b)) {
        b.options.forEach((o, j) => out.push([`${ch.id}[${i}].options[${j}].reply`, o.reply]))
        out.push([`${ch.id}[${i}].own`, b.own])
      } else if (isBreathe(b)) out.push([`${ch.id}[${i}].after`, b.after])
      else if (isRecall(b)) {
        out.push([`${ch.id}[${i}].intro`, b.intro])
        out.push([`${ch.id}[${i}].none`, b.none])
      } else if (b.who === 'goat') out.push([`${ch.id}[${i}]`, b.text])
    })
    out.push([`${ch.id}.close`, ch.close])
  }
  for (const [k, v] of Object.entries(FESTIVAL_GOAT)) {
    if (typeof v === 'string') out.push([`festival.${k}`, v])
    else v.forEach((t, i) => out.push([`festival.${k}[${i}]`, t]))
  }
  for (const [k, v] of Object.entries(SIGN_GOAT)) out.push([`sign.${k}`, v])
  for (const [k, v] of Object.entries(TRAIL_CALL_GOAT)) out.push([`trailCall.${k}`, v])
  for (const [k, v] of Object.entries(CAMPFIRE_GOAT)) {
    if (typeof v === 'string') out.push([`campfire.${k}`, v])
    else v.forEach((t, i) => out.push([`campfire.${k}[${i}]`, t]))
  }
  return out
}

describe('the goat’s story', () => {
  it('chapter 1 tells her, just before her first advice, that her grown-ups can read it', () => {
    const beats = CHAPTERS[0].beats
    const first = beats.findIndex(isCoach)
    const before = beats[first - 1]
    expect('who' in before && before.who, 'said by the goat').toBe('goat')
    expect(plain((before as { text: string }).text)).toMatch(/grown-ups can read what you tell me/)
    expect(plain((before as { text: string }).text)).toMatch(/cheer/)
    // Said once: no other beat in the story repeats it.
    const all = CHAPTERS.flatMap((c) => c.beats).filter((b) => 'who' in b && /grown-ups/i.test(b.text))
    expect(all).toHaveLength(1)
  })

  it('has seven chapters in order (four, then part two after the festival), each with one coaching turn of three choices', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'])
    for (const ch of CHAPTERS) {
      const coach = ch.beats.filter(isCoach) as CoachBeat[]
      expect(coach, ch.id).toHaveLength(1)
      expect(coach[0].options, ch.id).toHaveLength(3)
      expect(coach[0].own.trim(), ch.id).not.toBe('')
    }
    expect(CHAPTERS[3].beats.some(isBreathe), 'the night before: a breath together').toBe(true)
    expect(CHAPTERS[2].beats.some((b) => 'who' in b && b.who === 'helper'), 'chapter 3: the festival desk').toBe(true)
  })

  it('keeps every goat line to 12 words, with its name filled in, and no banned phrase', () => {
    for (const [p, t] of goatLines()) {
      expect(wordCount(fill(t, GOAT)), `${p}: ${t}`).toBeLessThanOrEqual(MAX_GOAT_WORDS)
      expect(bannedIn(fill(t, GOAT)), p).toEqual([])
    }
  })

  it('never solves the fear by telling the goat not to be scared: not her choices, not its replies', () => {
    for (const ch of CHAPTERS) {
      for (const b of ch.beats) {
        if (!isCoach(b)) continue
        for (const o of b.options) {
          expect(plain(o.says), `${ch.id}: ${o.says}`).not.toMatch(NOT_SCARED)
          expect(plain(o.reply), `${ch.id}: ${o.reply}`).not.toMatch(NOT_SCARED)
        }
        expect(plain(b.own)).not.toMatch(NOT_SCARED)
      }
    }
    for (const [p, t] of goatLines()) expect(plain(t), p).not.toMatch(NOT_SCARED)
  })

  it('the fear stays in the room to the end: every chapter closes still scared, or still wobbly, and going', () => {
    for (const ch of CHAPTERS) expect(plain(ch.close), ch.id).toMatch(/scared|knees|scary/)
    expect(plain(FESTIVAL_GOAT.end[0])).toMatch(/scared/)
  })

  it('her words and the scene lines use no banned phrase either', () => {
    for (const ch of CHAPTERS) {
      for (const b of ch.beats) {
        const texts = isCoach(b) ? [b.ask, ...b.options.map((o) => o.says)] : 'who' in b ? [b.text] : []
        for (const t of texts) expect(bannedIn(fill(t, GOAT)), `${ch.id}: ${t}`).toEqual([])
      }
    }
  })

  describe('part two: a new song, sung before it feels ready', () => {
    const [c5, c6, c7] = ['c5', 'c6', 'c7'].map((id) => CHAPTERS.find((c) => c.id === id)!)
    const said = (beats: readonly Beat[], who: 'goat' | 'helper' | 'scene') =>
      beats.filter((b): b is Extract<Beat, { who: string }> => 'who' in b && b.who === who).map((b) => plain(b.text))

    it('chapter 5: the goat says the song "isn\u2019t ready yet", and says yes anyway', () => {
      expect(said(c5.beats, 'goat').some((t) => /isn'?t ready yet/.test(t))).toBe(true)
      const coach = c5.beats.find(isCoach)!
      expect(plain(coach.ask)).toMatch(/ready/)
      expect(plain(c5.close)).toMatch(/isn'?t ready/)
      expect(plain(c5.close)).toMatch(/yes anyway/)
    })

    it('chapter 6: the song is shown unfinished, someone notices, and it stays fine', () => {
      expect(said(c6.beats, 'scene').some((t) => /noticed/.test(t))).toBe(true)
      expect(said(c6.beats, 'helper').some((t) => /noticed/.test(t) && /liked/.test(t))).toBe(true)
      // A day to stop changing it, then only practice at singing it.
      expect(said(c6.beats, 'goat').some((t) => /no more changes/.test(t))).toBe(true)
    })

    it('chapter 7: a slip someone notices, it keeps singing, and the ending is wobbly, not perfect', () => {
      const goat = said(c7.beats, 'goat')
      const scene = said(c7.beats, 'scene')
      const slip = scene.findIndex((t) => /forgot a word/.test(t) && /noticed/.test(t))
      expect(slip, 'the slip, and someone noticing it').toBeGreaterThanOrEqual(0)
      expect(goat.some((t) => /kept singing/.test(t))).toBe(true)
      expect(scene.some((t) => /wobbly/.test(t)), 'the song ends a little wobbly').toBe(true)
      expect(goat.some((t) => /wasn'?t perfect/.test(t))).toBe(true)
      // No line says it went perfectly, or promises it will go well.
      for (const t of [...goat, ...said(c7.beats, 'helper'), plain(c7.close)]) {
        expect(t).not.toMatch(/\bperfect(ly)?!|it'?ll (go|be) (fine|well|great)|you'?ll be (fine|great)|nothing will go wrong/)
      }
    })

    it('chapter 7 quotes her own words back before the song, with a line for when she typed none', () => {
      const i = c7.beats.findIndex(isRecall)
      expect(i, 'a recall beat').toBeGreaterThanOrEqual(0)
      expect(i, 'before her coaching turn and the song').toBeLessThan(c7.beats.findIndex(isCoach))
      const r = c7.beats[i]
      expect(isRecall(r) && r.intro.trim() && r.none.trim()).toBeTruthy()
      expect(CHAPTERS.flatMap((c) => c.beats).filter(isRecall)).toHaveLength(1)
    })
  })
})
