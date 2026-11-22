/**
 * The goat's stage fright: four chapters, each with one turn where she coaches the goat. The owner's
 * rule: the goat's fear is never solved by being told not to be scared.
 */
import { describe, expect, it } from 'vitest'
import { fill } from '../../src/content/copy'
import { CHAPTERS, FESTIVAL_GOAT, isBreathe, isCoach, type CoachBeat } from '../../src/content/goatStory'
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
      else if (b.who === 'goat') out.push([`${ch.id}[${i}]`, b.text])
    })
    out.push([`${ch.id}.close`, ch.close])
  }
  for (const [k, v] of Object.entries(FESTIVAL_GOAT)) {
    if (typeof v === 'string') out.push([`festival.${k}`, v])
    else v.forEach((t, i) => out.push([`festival.${k}[${i}]`, t]))
  }
  return out
}

describe('the goat’s story', () => {
  it('chapter 1 tells her, just before her first advice, that her grown-ups can read it', () => {
    const beats = CHAPTERS[0].beats
    const first = beats.findIndex(isCoach)
    const before = beats[first - 1]
    expect(!isCoach(before) && !isBreathe(before) && before.who, 'said by the goat').toBe('goat')
    expect(plain((before as { text: string }).text)).toMatch(/grown-ups can read what you tell me/)
    expect(plain((before as { text: string }).text)).toMatch(/cheer/)
    // Said once: no other beat in the story repeats it.
    const all = CHAPTERS.flatMap((c) => c.beats).filter((b) => !isCoach(b) && !isBreathe(b) && /grown-ups/i.test(b.text))
    expect(all).toHaveLength(1)
  })

  it('has four chapters in order, each with one coaching turn of three choices', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(['c1', 'c2', 'c3', 'c4'])
    for (const ch of CHAPTERS) {
      const coach = ch.beats.filter(isCoach) as CoachBeat[]
      expect(coach, ch.id).toHaveLength(1)
      expect(coach[0].options, ch.id).toHaveLength(3)
      expect(coach[0].own.trim(), ch.id).not.toBe('')
    }
    expect(CHAPTERS[3].beats.some(isBreathe), 'the night before: a breath together').toBe(true)
    expect(CHAPTERS[2].beats.some((b) => !isCoach(b) && !isBreathe(b) && b.who === 'helper'), 'chapter 3: the festival desk').toBe(true)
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
        const texts = isCoach(b) ? [b.ask, ...b.options.map((o) => o.says)] : isBreathe(b) ? [] : [b.text]
        for (const t of texts) expect(bannedIn(fill(t, GOAT)), `${ch.id}: ${t}`).toEqual([])
      }
    }
  })
})
