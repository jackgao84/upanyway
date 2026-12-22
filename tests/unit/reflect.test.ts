/** One extra question a time (model/reflect.ts, Decision 105). */
import { describe, expect, it } from 'vitest'
import { AHEAD_QUESTIONS, aheadQuestion, BACK_QUESTIONS, backQuestion, wasSlip } from '../../src/model/reflect'
import { defaultSave, type BraveThing, type SaveData } from '../../src/storage/schema'

function withDone(n: number, over: Partial<BraveThing> = {}): SaveData {
  const d = defaultSave()
  d.brave = Array.from({ length: n }, (_, i) => ({
    id: `b${i}`,
    createdAt: '2026-01-01T10:00:00.000Z',
    text: 'A thing',
    oops: false,
    forecast: 5,
    status: 'done',
    notTodayCount: 0,
    stoneDay: null,
    ...over,
  }))
  return d
}
const fresh = { willNotice: null, saidFinished: false }

describe('the one extra question', () => {
  it('meets every question over a few brave things, in turn', () => {
    expect([0, 1, 2].map((n) => aheadQuestion(withDone(n)))).toEqual([...AHEAD_QUESTIONS])
    expect([0, 1, 2, 3].map((n) => backQuestion(withDone(n), { ...fresh, outcome: 'wobbly' }))).toEqual([...BACK_QUESTIONS])
  })

  it('asks what she would tell a friend only after a slip', () => {
    const asked = Array.from({ length: 12 }, (_, n) => backQuestion(withDone(n), { ...fresh, outcome: 'nailed' }))
    expect(asked).not.toContain('friend')
    expect(new Set(asked).size).toBe(3)
    expect([wasSlip('wobbly'), wasSlip('flopped'), wasSlip('nailed'), wasSlip(null)]).toEqual([true, true, false, false])
  })

  it('never asks how finished it felt twice', () => {
    const asked = Array.from({ length: 12 }, (_, n) => backQuestion(withDone(n), { willNotice: null, saidFinished: true, outcome: 'flopped' }))
    expect(asked).not.toContain('howFinished')
  })

  it('always checks a guess about who will notice', () => {
    for (let n = 0; n < 8; n++) expect(backQuestion(withDone(n), { willNotice: 'everyone', saidFinished: false, outcome: 'nailed' })).toBe('noticed')
  })

  it('never looks at her numbers', () => {
    for (const forecast of [0, 5, 10])
      expect(backQuestion(withDone(1, { forecast, really: 10 - forecast }), { ...fresh, outcome: 'wobbly' })).toBe('noticed')
  })
})
