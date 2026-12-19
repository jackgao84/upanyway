/**
 * Scrappy signs and the trail call (v6): a sign hangs exactly as drawn and can't be taken down by her;
 * the newest few stay up; a sign that won't fit isn't hung; the trail call is marked once it is made;
 * test mode writes nothing.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SIGN_COPY, TRAIL_CALL_COPY } from '../../src/content/courage'
import { clearTestSigns, fitSignImage, hangSign, hungSigns, markTrailCall, trailCallAt } from '../../src/model/signs'
import { MAX_SIGNS, MAX_SIGN_CHARS } from '../../src/storage/schema'
import { DAY1, fresh } from './fixtures'
import { plain } from './voice'

const PIC = 'data:image/jpeg;base64,' + 'A'.repeat(200)

describe('scrappy signs', () => {
  it('hang as drawn; the newest MAX_SIGNS stay up', () => {
    const d = fresh()
    for (let i = 0; i < MAX_SIGNS + 3; i++) hangSign(d, PIC + i, DAY1)
    expect(d.signs).toHaveLength(MAX_SIGNS)
    expect(d.signs[d.signs.length - 1].image).toBe(PIC + (MAX_SIGNS + 2))
    expect(hungSigns(d)).toBe(d.signs)
  })

  it('a picture that is not a small jpeg or png is not hung', () => {
    const d = fresh()
    expect(hangSign(d, 'https://example.com/a.png', DAY1)).toBeNull()
    expect(hangSign(d, 'data:image/jpeg;base64,' + 'A'.repeat(MAX_SIGN_CHARS), DAY1)).toBeNull()
    expect(d.signs).toHaveLength(0)
  })

  it('fitSignImage steps the quality down until it fits, or gives up', () => {
    const tried: number[] = []
    const url = fitSignImage((q) => {
      tried.push(q)
      return 'data:image/jpeg;base64,' + 'A'.repeat(q > 0.4 ? MAX_SIGN_CHARS : 100)
    })
    expect(url?.length).toBeLessThan(MAX_SIGN_CHARS)
    expect(tried).toEqual([0.7, 0.55, 0.4])
    expect(fitSignImage(() => 'x'.repeat(MAX_SIGN_CHARS + 1))).toBeNull()
  })

  it('test mode keeps signs in memory only', () => {
    const d = fresh()
    d.testMode = true
    hangSign(d, PIC, DAY1)
    expect(d.signs).toHaveLength(0)
    expect(hungSigns(d)).toHaveLength(1)
    clearTestSigns()
    expect(hungSigns(d)).toHaveLength(0)
  })

  it('the screen has no undo, no clear and no delete, and no numbers in the time ring', () => {
    const src = readFileSync(new URL('../../src/screens/sign.ts', import.meta.url), 'utf8')
    const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
    expect(code).not.toMatch(/undo|clearRect|splice|delete|remove\(/i)
    for (const w of Object.values(SIGN_COPY)) {
      if (typeof w === 'string') expect(plain(w), w).not.toMatch(/hurry|quick|seconds|\d+ ?s\b|perfect|well done|good job/i)
    }
  })
})

describe('the trail call', () => {
  it('is marked once made; test mode keeps it in memory only', () => {
    const d = fresh()
    expect(trailCallAt(d)).toBeNull()
    markTrailCall(d, DAY1)
    expect(d.trailCall).toEqual({ at: DAY1.toISOString() })
    const t = fresh()
    t.testMode = true
    markTrailCall(t, DAY1)
    expect(t.trailCall).toBeNull()
    expect(trailCallAt(t)).toBe(DAY1.toISOString())
    clearTestSigns()
    expect(trailCallAt(t)).toBeNull()
  })

  it('one take: the screen never offers a retake once it is made', () => {
    const src = readFileSync(new URL('../../src/screens/trailCall.ts', import.meta.url), 'utf8')
    expect(src).not.toMatch(/function retake|recordAgain|c\.again/)
    expect(Object.values(TRAIL_CALL_COPY).join(' ')).not.toMatch(/record again|try another take|redo/i)
    // A failed start saves nothing: markTrailCall comes only after the sound is stored.
    const finish = src.slice(src.indexOf('async function finishCall'))
    expect(finish.indexOf('storeTrailCall')).toBeLessThan(finish.indexOf('markTrailCall'))
  })
})
