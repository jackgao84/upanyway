/** The Mountain Festival: the song, the beat window, the tap-along tuning, and no score anywhere. */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { barStart, beatFor, keptGoing, latencyFrom, SONG_WALL_GRACE, songNotes, songOver } from '../../src/audio/festival'
import { CAMPFIRE_COPY, FESTIVAL_COPY } from '../../src/content/courage'
import { CAMPFIRE_FORGOT_BAR, CAMPFIRE_SONG } from '../../src/content/campfireSong'
import { CAMPFIRE_GOAT } from '../../src/content/goatStory'
import { BEATS_PER_BAR, COUNT_IN, SONG, songBeats } from '../../src/content/festivalSong'
import { COURAGE } from '../../src/game/tuning'
import { festivalLatency, isCampfireOpen, recordFestivalShow, setFestivalLatency } from '../../src/model/story'
import { DAY1, fresh } from './fixtures'
import { plain } from './voice'

const SPB = 60 / COURAGE.festivalBpm

describe('the song', () => {
  it('every bar adds up to four beats', () => {
    SONG.forEach((bar, i) => expect(bar.melody.reduce((n, [, b]) => n + b, 0), `bar ${i + 1}`).toBe(BEATS_PER_BAR))
  })

  it('is in G major pentatonic, over G, C, D and Em', () => {
    for (const bar of SONG) {
      for (const [m] of bar.melody) if (m > 0) expect([7, 9, 11, 2, 4], `midi ${m}`).toContain(m % 12)
      expect(['55,59,62', '50,54,57', '52,55,59', '48,52,55']).toContain(bar.chord.join(','))
    }
  })

  it('is short: a count-in bar, then about 50 seconds of song', () => {
    expect(songBeats()).toBe(COUNT_IN + SONG.length * 4)
    expect(songBeats() * SPB).toBeGreaterThan(45)
    expect(songBeats() * SPB).toBeLessThan(60)
    const notes = songNotes()
    expect(notes[0].at).toBeCloseTo(COUNT_IN * SPB)
    for (let i = 1; i < notes.length; i++) expect(notes[i].at).toBeGreaterThan(notes[i - 1].at)
  })
})

describe('tapping the beat', () => {
  it('a tap near a beat finds it; each beat answers once; between beats nothing happens', () => {
    const beats = songBeats()
    expect(beatFor(8 * SPB + 0.05, SPB, beats, new Set())).toBe(8)
    expect(beatFor(8 * SPB - COURAGE.festivalWindow + 0.01, SPB, beats, new Set())).toBe(8)
    expect(beatFor(8 * SPB, SPB, beats, new Set([8]))).toBeNull()
    expect(beatFor(8.5 * SPB, SPB, beats, new Set())).toBeNull()
    expect(beatFor(-2, SPB, beats, new Set())).toBeNull()
    expect(beatFor(beats * SPB + 1, SPB, beats, new Set())).toBeNull()
  })

  it('the window is generous: more than a third of each beat on either side counts', () => {
    expect(COURAGE.festivalWindow * 2).toBeGreaterThan(SPB * 0.66)
    expect(COURAGE.festivalWindow).toBeLessThan(SPB / 2)
  })
})

describe('the end of the song', () => {
  it('ends by the show clock when the audio keeps time', () => {
    expect(songOver(49.9, 49.9, 50)).toBe(false)
    expect(songOver(50.1, 50.1, 50)).toBe(true)
  })
  it('still ends by the wall clock when the audio clock stalls (audio interrupted)', () => {
    expect(songOver(12, 50 + SONG_WALL_GRACE - 0.1, 50)).toBe(false)
    expect(songOver(12, 50 + SONG_WALL_GRACE + 0.1, 50)).toBe(true)
  })
})

describe('keeping the drum going', () => {
  const beats = songBeats()
  const all = (from: number, to: number) => new Set(Array.from({ length: to - from }, (_, i) => from + i))

  it('says yes when some beats slipped by after she started and she drummed on', () => {
    const taken = all(COUNT_IN, beats)
    taken.delete(COUNT_IN + 6)
    taken.delete(COUNT_IN + 7)
    expect(keptGoing(taken, beats, COUNT_IN)).toBe(true)
    expect(keptGoing(new Set([COUNT_IN + 2, COUNT_IN + 9]), beats, COUNT_IN)).toBe(true)
  })

  it('says no when nothing slipped, when she never tapped, or when she stopped tapping after a slip', () => {
    expect(keptGoing(all(COUNT_IN, beats), beats, COUNT_IN)).toBe(false)
    expect(keptGoing(new Set(), beats, COUNT_IN)).toBe(false)
    expect(keptGoing(all(COUNT_IN, COUNT_IN + 10), beats, COUNT_IN)).toBe(false)
    // Joining late is not a slip: beats before her first tap don't count.
    expect(keptGoing(all(COUNT_IN + 20, beats), beats, COUNT_IN)).toBe(false)
  })

  it('ignores taps in the count-in', () => {
    expect(keptGoing(new Set([0, 2, COUNT_IN]), beats, COUNT_IN)).toBe(false)
  })

  it('the words for it say what happened, with no number and no score', () => {
    expect(plain(FESTIVAL_COPY.keptGoingText)).not.toMatch(/\d/)
  })
})

describe('tune the taps', () => {
  const clicks = Array.from({ length: 8 }, (_, i) => 10 + i * 0.667)

  it('reads the middle of how late her taps land', () => {
    const taps = clicks.map((c, i) => c + 0.12 + (i % 3) * 0.01)
    expect(latencyFrom(clicks, taps)).toBe(130)
  })

  it('ignores stray taps, and needs enough taps to say anything', () => {
    const taps = [...clicks.slice(0, 5).map((c) => c + 0.08), 3, 99]
    expect(latencyFrom(clicks, taps)).toBe(80)
    expect(latencyFrom(clicks, clicks.slice(0, COURAGE.calibrateMinTaps - 1))).toBeNull()
    expect(latencyFrom(clicks, [])).toBeNull()
  })

  it('stays within sensible limits, and a tap far from every click is no reading', () => {
    expect(latencyFrom(clicks, clicks.map((c) => c - 0.3))).toBe(COURAGE.latencyMinMs)
    const sparse = [10, 14, 18, 22, 26, 30]
    expect(latencyFrom(sparse, sparse.map((c) => c + 1.5))).toBeNull()
  })

  it('is saved on the device; test mode keeps it for the visit only', () => {
    const d = fresh()
    expect(festivalLatency(d)).toBeNull()
    setFestivalLatency(d, 140)
    expect(d.festival.latencyMs).toBe(140)
    const t = fresh()
    t.testMode = true
    setFestivalLatency(t, 90)
    expect(t.festival.latencyMs).toBeNull()
    expect(festivalLatency(t)).toBe(90)
  })
})

describe('the stage', () => {
  it('her goat climbs out of the backpack to sing on the stage, with her drumming beside it', () => {
    expect(FESTIVAL_COPY.sceneLabel).toMatch(/\{goat\} out of the backpack, singing/)
    expect(FESTIVAL_COPY.sceneLabel).toMatch(/you drumming beside it/)
    // The picture draws her goat on its own hooves, always (she wears the empty pack).
    const src = readFileSync(new URL('../../src/game/art/festivalScene.ts', import.meta.url), 'utf8')
    expect(src).toMatch(/drawGoat\(ctx, \{ mood, t: f\.t, inBackpack: false/)
    expect(src).not.toMatch(/drawPackWithGoat|goatOut/)
  })

  it('everywhere else at camp the goat stays in the pack until Sky Lake', () => {
    const story = readFileSync(new URL('../../src/game/art/storyScene.ts', import.meta.url), 'utf8')
    expect(story).toMatch(/inBackpack: !o\.goatOut/)
  })
})

describe('the show', () => {
  it('the first show counts for the badge and marks the festival played; test mode writes nothing', () => {
    const d = fresh()
    recordFestivalShow(d, DAY1)
    expect(d.stats.festivals).toBe(1)
    expect(d.story.played.festival).toBe(DAY1.toISOString())
    const t = fresh()
    t.testMode = true
    recordFestivalShow(t, DAY1)
    expect(t.stats.festivals).toBe(0)
  })

  it('has no score of any kind on screen', () => {
    for (const text of Object.values(FESTIVAL_COPY)) {
      expect(plain(text), text).not.toMatch(/score|%|percent|stars?\b|grade|accura|perfect|missed|great|good|points|hits?\b/)
    }
  })
})

describe('Campfire Night', () => {
  const CSPB = 60 / COURAGE.campfireBpm

  it('its new song: every bar adds up to four beats, in D major pentatonic over D, G, A and Bm', () => {
    CAMPFIRE_SONG.forEach((bar, i) => expect(bar.melody.reduce((n, [, b]) => n + b, 0), `bar ${i + 1}`).toBe(BEATS_PER_BAR))
    for (const bar of CAMPFIRE_SONG) {
      for (const [m] of bar.melody) if (m > 0) expect([2, 4, 6, 9, 11], `midi ${m}`).toContain(m % 12)
      expect(['50,54,57', '55,59,62', '57,61,64', '47,50,54']).toContain(bar.chord.join(','))
    }
    expect(COURAGE.campfireBpm, 'a little slower than the festival').toBeLessThan(COURAGE.festivalBpm)
  })

  it('is short, and is a different tune from the festival’s', () => {
    expect(songBeats(CAMPFIRE_SONG) * CSPB).toBeGreaterThan(40)
    expect(songBeats(CAMPFIRE_SONG) * CSPB).toBeLessThan(55)
    expect(JSON.stringify(CAMPFIRE_SONG.map((b) => b.melody))).not.toBe(JSON.stringify(SONG.map((b) => b.melody)))
  })

  it('the goat forgets one word in the middle and hums it, and the song ends a little wobbly', () => {
    expect(CAMPFIRE_SONG.filter((b) => b.hum)).toHaveLength(1)
    expect(CAMPFIRE_FORGOT_BAR).toBeGreaterThan(2)
    expect(CAMPFIRE_FORGOT_BAR).toBeLessThan(CAMPFIRE_SONG.length - 3)
    expect(CAMPFIRE_SONG[CAMPFIRE_SONG.length - 1].wobble).toBe(true)
    const notes = songNotes(CSPB, CAMPFIRE_SONG)
    const hummed = notes.filter((n) => n.hum)
    expect(hummed.length).toBeGreaterThan(0)
    expect(hummed[0].at).toBeCloseTo(barStart(CAMPFIRE_FORGOT_BAR, CSPB))
    expect(notes[notes.length - 1].wobble).toBe(true)
    // The festival's song has neither.
    expect(songNotes().some((n) => n.hum || n.wobble)).toBe(false)
  })

  it('opens once chapter 7 has been played (test mode: always), and records nothing', () => {
    const d = fresh()
    expect(isCampfireOpen(d)).toBe(false)
    d.story.played.c7 = DAY1.toISOString()
    expect(isCampfireOpen(d)).toBe(true)
    const t = fresh()
    t.testMode = true
    expect(isCampfireOpen(t)).toBe(true)
    const src = readFileSync(new URL('../../src/screens/festival.ts', import.meta.url), 'utf8')
    expect(src).toMatch(/started: \(\) => \[\]/)
  })

  it('its goat line in the forgotten bar names the slip, and the end keeps the fear', () => {
    expect(plain(CAMPFIRE_GOAT.forgot)).toMatch(/forgot/)
    expect(plain(CAMPFIRE_GOAT.end[0])).toMatch(/wobbly/)
    expect(plain(CAMPFIRE_GOAT.start)).toMatch(/scared/i)
  })

  it('has no score of any kind on screen', () => {
    for (const text of Object.values(CAMPFIRE_COPY)) {
      expect(plain(text), text).not.toMatch(/score|%|percent|stars?\b|grade|accura|perfect|missed|great|good|points|hits?\b/)
    }
  })
})
