/**
 * The courage update, end to end on every project (WebKit with touch: iPad both ways and a phone).
 *
 * - The save: a v3 save from before the update (the made-up fixture the unit tests use) loads, is
 *   migrated to v4 (and on to the current version) with everything she had kept, and the raw v3
 *   text is kept as the backup.
 * - Each new feature in test mode (everything open; nothing written to her record): the nerves meter
 *   (both ways), a windy ledge's breath, a misty stretch → the camp desk, the moved trail at the desk,
 *   watchers (guess → what they were really doing), the goat's story (her own words), the festival
 *   (stop, sing again, the whole song).
 * - What test mode skips by design, for real: the moved trail blocking its pitch until she asks, the
 *   watchers' tally on the Weather Station, her advice quoted at the cairn, the grown-ups' story page,
 *   and the festival's first show (its badge).
 */
import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'
import { ASK_COPY, CAMPFIRE_COPY, FESTIVAL_COPY, SIGN_COPY, TRAIL_CALL_COPY, GOAT_STORY_COPY, NERVES_COPY, TRAIL_COPY, WATCHERS_COPY, WINDY_COPY } from '../src/content/courage'
import { fill } from '../src/content/copy'
import { ASK, HELPERS } from '../src/content/helpers'
import { CAMPFIRE_GOAT, CHAPTERS, FESTIVAL_GOAT } from '../src/content/goatStory'
import { GOAT_LINES } from '../src/content/goatLines'
import { PARENT_STORY_COPY } from '../src/screens/parent/copy'
import { typeset } from '../src/model/goatVoice'
import { KEYS } from '../src/storage/keys'
import { CURRENT_SCHEMA_VERSION, type SaveData } from '../src/storage/schema'
import {
  CLIMB_CANVAS,
  answerPrompt,
  buttonNamed,
  checkScreen,
  climberSave,
  expect,
  expectRoute,
  gotoCamp,
  leapDrag,
  loadSolution,
  logDoneBraveThing,
  mainHeading,
  openGrownups,
  openParentPage,
  pendingPrompt,
  readSave,
  replaySolutions,
  seedSave,
  sendPitches,
  tap,
  test,
  typeInto,
  waitClimbPause,
  withPin,
  withRecovery,
} from './helpers'

test.describe.configure({ timeout: 180_000 })

const GOAT = 'Pebble'

/** A climber who has finished the first run, with a PIN; `test` turns test mode on. */
function seeded(opts: { test?: boolean } = {}): SaveData {
  const d = withRecovery(withPin(climberSave()))
  d.testMode = !!opts.test
  return d
}

async function climb(page: Page, levelId: string): Promise<void> {
  await page.goto(`./#/climb/${levelId}`)
  await expectRoute(page, `/climb/${levelId}`)
  await expect(page.locator(CLIMB_CANVAS)).toBeVisible()
}

/** One of the goat's lines from a group, as she sees it. */
function goatSaid(group: keyof typeof GOAT_LINES): RegExp {
  const alts = GOAT_LINES[group].map((l) => typeset(l.text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  return new RegExp(alts.join('|'))
}

const bubble = (page: Page) => page.locator('.climb-hud .goat-bubble__text')

// ---------------------------------------------------------------------------------------------

test('a save from before the update loads at the current version with everything kept (the migration)', async ({ page }) => {
  const raw = readFileSync(new URL('../tests/unit/fixtures/save-v3.json', import.meta.url), 'utf8')
  const v3 = JSON.parse(raw) as Record<string, unknown>
  await page.addInitScript(
    ({ key, json }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, json)
    },
    { key: KEYS.save, json: raw },
  )
  await gotoCamp(page)
  const d = await readSave(page)
  expect(d.schemaVersion, 'v3 → v4 → … current').toBe(CURRENT_SCHEMA_VERSION)
  for (const k of ['brave', 'letters', 'pitches', 'badges', 'poses', 'grownupFlops', 'customIdeas', 'hiddenIdeas', 'profile', 'parent', 'looksScary']) {
    expect((d as unknown as Record<string, unknown>)[k], `${k} is kept`).toEqual(v3[k])
  }
  expect(d.stats).toMatchObject(v3.stats as Record<string, number>)
  expect(d.story).toMatchObject({ baseStones: 2, baseSends: 3, opened: { c1: d.story.since } })
  expect(d.watchers.from).toBe('p03')
  expect(d.helpers.closedTrail).toBe('p02')
  const backup = await page.evaluate((key) => localStorage.getItem(key), KEYS.backup)
  expect(backup, 'the v3 text is kept as the backup').toBe(raw)
  // Camp shows the new tiles; chapter 1 is waiting.
  await expect(page.locator('.camp__story .tile__note')).toHaveText(GOAT_STORY_COPY.tileNew)
  await checkScreen(page, 'camp after the update')
})

// ---------------------------------------------------------------------------------------------
// The nerves meter

test('test mode: the nerves meter at a Big Leap — “I’m excited!” lengthens the aiming line', async ({ page }) => {
  await seedSave(page, seeded({ test: true }))
  await climb(page, 'p02')
  const big = loadSolution('p02').steps.find((s) => s.from === 'c1')!
  await replaySolutions(page, 'p02', { guess: 0 }, { stopAt: 'c1' })
  const meter = page.locator('.nerves')
  await expect(meter).toBeVisible()
  await expect(meter).toContainText(NERVES_COPY.title)
  await expect(bubble(page)).toHaveText(goatSaid('nervesMeter'))
  expect((await page.evaluate(() => window.__upanyway!.climb.state()))?.steady).toBe(false)
  await tap(buttonNamed(meter, NERVES_COPY.excited))
  await expect(meter).toContainText(NERVES_COPY.excitedDone)
  expect((await page.evaluate(() => window.__upanyway!.climb.state()))?.steady).toBe(true)
  await expect(meter).toHaveCount(0, { timeout: 8_000 })
  await leapDrag(page, big.angle, big.power)
  await expect.poll(async () => (await page.evaluate(() => window.__upanyway!.climb.state()))?.elementId).toBe(big.to)
  const d = await readSave(page)
  expect(d.stats.excited, 'test mode writes nothing').toBe(0)
  expect(d.badges.excited).toBeUndefined()
})

test('test mode: the nerves meter never blocks — a leap with the breathing circle still going', async ({ page }) => {
  await seedSave(page, seeded({ test: true }))
  await climb(page, 'p02')
  const big = loadSolution('p02').steps.find((s) => s.from === 'c1')!
  await replaySolutions(page, 'p02', { guess: 0 }, { stopAt: 'c1' })
  const meter = page.locator('.nerves')
  await expect(meter).toBeVisible()
  await tap(buttonNamed(meter, NERVES_COPY.breathe))
  await expect(meter.locator('.breath')).toBeVisible()
  expect((await page.evaluate(() => window.__upanyway!.climb.state()))?.steady, 'the same help as excited').toBe(true)
  // Leap straight away: the meter is no gate.
  await leapDrag(page, big.angle, big.power)
  await expect(meter).toHaveCount(0)
  await expect.poll(async () => (await page.evaluate(() => window.__upanyway!.climb.state()))?.elementId).toBe(big.to)
})

// ---------------------------------------------------------------------------------------------
// Windy ledges

test('test mode: a windy ledge settles after one whole breath (in 4 s, out 6 s)', async ({ page }) => {
  await seedSave(page, seeded({ test: true }))
  await climb(page, 'p01')
  await replaySolutions(page, 'p01', { guess: 1 }, { stopAt: 'b3' })
  const card = page.locator('.windy')
  await expect(card).toBeVisible()
  await expect(card).toContainText(WINDY_COPY.title)
  await expect(bubble(page)).toHaveText(goatSaid('windyLedge'))
  await tap(buttonNamed(card, WINDY_COPY.breathe))
  await expect(card.locator('.breath__word')).toHaveText(/Breathe in/)
  await expect(card.locator('.breath__word')).toHaveText(/and out/, { timeout: 6_000 })
  await expect(card).toContainText(WINDY_COPY.calm, { timeout: 9_000 })
  await expect(bubble(page)).toHaveText(goatSaid('windCalm'))
  await checkScreen(page, 'a windy ledge')
  expect((await readSave(page)).stats.calmBreaths, 'test mode writes nothing').toBe(0)
})

// ---------------------------------------------------------------------------------------------
// The ranger station and the camp desk

test('test mode: a misty stretch → the camp desk → the beta, step by step', async ({ page }) => {
  const before = seeded({ test: true })
  await seedSave(page, before)
  await climb(page, 'p01')
  await replaySolutions(page, 'p01', { guess: 1 }, { stopAt: 'c2' })
  await expect(bubble(page)).toHaveText(goatSaid('mistAhead'))
  const ask = page.locator('.climb-hud__ask')
  await expect(ask).toHaveText(ASK_COPY.askDesk)
  await tap(ask)
  await expectRoute(page, '/ask/desk')
  await expect(mainHeading(page)).toHaveText(HELPERS.desk.place)
  await expect(page.locator('.talk__log')).toContainText(HELPERS.desk.greet)
  const said = fill(ASK.mist[2].says, { n: '1' })
  await tap(page.locator('.talk__option', { hasText: said }))
  await expect(page.locator('.talk__line--right').last()).toContainText(said)
  await expect(page.locator('.talk__log')).toContainText(ASK.mist[2].reply)
  await expect(page.locator('.ask-map__steps li')).toHaveCount(3)
  await tap(page.locator('.talk__option', { hasText: ASK.thanks[0] }))
  await expect(page.locator('.talk__log')).toContainText(ASK.thanksReply)
  await expect(page.locator('.talk__log')).toContainText(goatSaid('askedHelper'))
  await checkScreen(page, 'the camp desk')
  await tap(buttonNamed(page.locator('.talk__actions'), fill(ASK_COPY.backToPitch, { n: '1' })))
  await expectRoute(page, '/climb/p01')
  const d = await readSave(page)
  expect(d.helpers, 'test mode writes nothing').toEqual(before.helpers)
  expect(d.stats.questions).toBe(0)
})

test('test mode: the moved trail at the camp desk, in her own words', async ({ page }) => {
  const d0 = seeded({ test: true })
  d0.helpers.closedTrail = 'p03'
  await seedSave(page, d0)
  await gotoCamp(page)
  await tap(page.locator('.camp__climb'))
  await expectRoute(page, '/map')
  await tap(page.locator('.trailmap__desk'))
  await expectRoute(page, '/ask/desk')
  await tap(page.locator('.talk__option', { hasText: fill(ASK_COPY.topicTrail, { n: '3' }) }))
  await tap(buttonNamed(page, ASK_COPY.ownWay))
  await typeInto(page.getByRole('textbox', { name: ASK_COPY.ownLabel }), 'Where did the trail go, please?')
  await tap(buttonNamed(page, ASK_COPY.say))
  await expect(page.locator('.talk__line--right').last()).toContainText('Where did the trail go, please?')
  await expect(page.locator('.talk__log')).toContainText(ASK.trailOwn)
  await expect(page.locator('.talk__log')).toContainText(ASK.trailWhy)
  await expect(page.locator('.ask-map__sketch--trail')).toBeVisible()
  await tap(page.locator('.talk__option', { hasText: ASK.thanks[1] }))
  await tap(buttonNamed(page.locator('.talk__actions'), fill(ASK_COPY.climbPitch, { n: '3' })))
  await expectRoute(page, '/climb/p03')
  await expect.poll(() => pendingPrompt(page)).not.toBe('moved')
  expect((await readSave(page)).helpers).toEqual(d0.helpers)
})

test('the moved trail blocks its pitch until she asks at the camp desk where it went', async ({ page }) => {
  const d0 = seeded()
  d0.helpers.closedTrail = 'p02'
  sendPitches(d0, 1)
  await seedSave(page, d0)
  await page.goto('./#/climb/p02')
  await expectRoute(page, '/climb/p02')
  await expect.poll(() => pendingPrompt(page)).toBe('moved')
  const card = page.getByRole('dialog', { name: TRAIL_COPY.title })
  await expect(card).toContainText(fill(TRAIL_COPY.text, { n: '2' }))
  await tap(buttonNamed(card, TRAIL_COPY.ask))
  await expectRoute(page, '/ask/desk')
  await tap(page.locator('.talk__option', { hasText: fill(ASK.trail[0].says, { n: '2' }) }))
  await expect(page.locator('.talk__log')).toContainText(ASK.trail[0].reply)
  await expect(page.locator('.talk__log')).toContainText(fill(ASK.trailWay, { n: '2' }))
  await tap(page.locator('.talk__option', { hasText: ASK.thanks[0] }))
  await tap(buttonNamed(page.locator('.talk__actions'), fill(ASK_COPY.climbPitch, { n: '2' })))
  await expectRoute(page, '/climb/p02')
  expect(await waitClimbPause(page)).toBe('ready')
  const d = await readSave(page)
  expect(d.helpers.trailAsked).toBeTruthy()
  expect(d.stats.questions).toBe(1)
  expect(d.badges['first-question']).toBeTruthy()
})

// ---------------------------------------------------------------------------------------------
// Watchers

async function sendWithWatchers(page: Page, guess: number): Promise<void> {
  await climb(page, 'p01')
  await expect.poll(() => pendingPrompt(page), { timeout: 15_000 }).toBe('guess')
  const card = page.getByRole('dialog', { name: WATCHERS_COPY.title })
  await expect(card).toContainText(WATCHERS_COPY.intro)
  await expect(card.locator('.watch-guess__n')).toHaveCount(5)
  await answerPrompt(page, { guess })
  await replaySolutions(page, 'p01')
  await expect.poll(() => pendingPrompt(page), { timeout: 15_000 }).toBe('watchers')
  const reveal = page.getByRole('dialog', { name: WATCHERS_COPY.revealTitle })
  await expect(reveal.locator('.watch-card')).toHaveCount(4)
  await expect(reveal).toContainText(fill(WATCHERS_COPY.compare, { n: String(guess) }))
  await expect(reveal).toContainText(WATCHERS_COPY.doing.cheering)
  // What each was doing: never laughing (the goat may say nobody laughed; the watchers never do).
  await expect(reveal.locator('.watch-cards')).not.toContainText(/laugh|point|frown/i)
  await tap(buttonNamed(reveal, WATCHERS_COPY.keepGoing))
  await expect.poll(() => pendingPrompt(page)).toBe('betamap')
}

test('test mode: watchers — the guess, then what they were really doing', async ({ page }) => {
  await seedSave(page, seeded({ test: true }))
  await sendWithWatchers(page, 2)
  expect((await readSave(page)).watchers.tally, 'test mode writes nothing').toEqual([])
})

test('watchers for real: the guess goes into the Weather Station’s Guessed vs really', async ({ page }) => {
  const d0 = seeded()
  d0.watchers.from = 'p01'
  await seedSave(page, d0)
  await sendWithWatchers(page, 3)
  const d = await readSave(page)
  expect(d.watchers.tally.map((t) => [t.pitch, t.guess])).toEqual([['p01', 3]])
  await page.goto('./#/weather')
  await expectRoute(page, '/weather')
  const tally = page.locator('.wx-watch')
  await expect(tally).toContainText(WATCHERS_COPY.tallyTitle)
  await expect(tally.locator('.wx-watch__row')).toHaveCount(1)
  await expect(tally.locator('.wx-watch__row')).toContainText(fill(WATCHERS_COPY.tallyGuessed, { n: '3' }))
  await expect(tally.locator('.wx-watch__row')).toContainText(WATCHERS_COPY.tallyReally)
  await checkScreen(page, 'weather: guessed vs really')
})

// ---------------------------------------------------------------------------------------------
// The goat's story

test('test mode: the goat’s story — every part open, a chapter coached in her own words', async ({ page }) => {
  await seedSave(page, seeded({ test: true }))
  await gotoCamp(page)
  await tap(page.locator('.camp__story'))
  await expectRoute(page, '/story')
  await expect(mainHeading(page)).toHaveText(fill(GOAT_STORY_COPY.title, { goat: GOAT }))
  await expect(page.locator('.story-item')).toHaveCount(8)
  await expect(page.locator('.story-item.is-waiting')).toHaveCount(0)
  await expect(page.locator('.story-part__title')).toHaveText(GOAT_STORY_COPY.partTwo)
  await checkScreen(page, 'the story list')
  await tap(page.locator('.story-item[data-chapter="c2"]').getByRole('button'))
  await expectRoute(page, '/story/c2')
  await tap(buttonNamed(page, GOAT_STORY_COPY.ownWay))
  await typeInto(page.getByRole('textbox', { name: fill(GOAT_STORY_COPY.ownLabel, { goat: GOAT }) }), 'A squeak is fine, keep going')
  await tap(buttonNamed(page, fill(GOAT_STORY_COPY.say, { goat: GOAT })))
  const c2 = CHAPTERS[1]
  const coach = c2.beats.find((b) => 'ask' in b) as { own: string }
  await expect(page.locator('.talk__log')).toContainText(typeset(coach.own))
  await expect(page.locator('.story__end-title')).toHaveText(fill(GOAT_STORY_COPY.closeTitle, { n: '2' }), { timeout: 20_000 })
  await expect(page.locator('.talk__log')).toContainText(typeset(c2.close))
  await checkScreen(page, 'a chapter')
  await tap(buttonNamed(page, GOAT_STORY_COPY.next))
  await expectRoute(page, '/story/c3')
  const d = await readSave(page)
  expect(d.story.advice, 'test mode keeps nothing').toEqual([])
  expect(d.story.played).toEqual({})
})

test('the story for real: her advice is kept, quoted at the cairn, and the grown-ups can bring things forward', async ({ page }) => {
  await seedSave(page, seeded())
  await gotoCamp(page)
  await expect(page.locator('.camp__story .tile__note')).toHaveText(GOAT_STORY_COPY.tileNew)
  await tap(page.locator('.camp__story'))
  // What is open, and only the next part.
  await expect(page.locator('.story-item.is-waiting')).toHaveCount(1)
  await expect(page.locator('.story-part')).toHaveCount(0)
  await expect(page.locator('.story-item.is-new')).toHaveAttribute('data-chapter', 'c1')
  await tap(page.locator('.story-item[data-chapter="c1"]').getByRole('button'))
  await expectRoute(page, '/story/c1')
  await tap(buttonNamed(page, GOAT_STORY_COPY.ownWay))
  // Before her first advice, the goat says her grown-ups can read it.
  await expect(page.locator('.talk__log')).toContainText(typeset((CHAPTERS[0].beats.find((b) => 'who' in b && /grown-ups/.test(b.text)) as { text: string }).text))
  await typeInto(page.getByRole('textbox', { name: fill(GOAT_STORY_COPY.ownLabel, { goat: GOAT }) }), 'Pick one friendly face')
  await tap(buttonNamed(page, fill(GOAT_STORY_COPY.say, { goat: GOAT })))
  await expect(page.locator('.story__end-title')).toBeVisible({ timeout: 20_000 })
  let d = await readSave(page)
  expect(d.story.advice.map((a) => [a.chapter, a.text])).toEqual([['c1', 'Pick one friendly face']])
  expect(d.story.played.c1).toBeTruthy()

  // A brave thing: the cairn quotes her words back.
  await page.goto('./#/log')
  await logDoneBraveThing(page, { text: 'Sang in the shower loudly' })
  const quote = page.locator('.toast', { hasText: fill(GOAT_STORY_COPY.remember, { goat: GOAT }) })
  await expect(quote).toBeVisible({ timeout: 12_000 })
  await expect(quote).toContainText('“Pick one friendly face”')
  d = await readSave(page)
  expect(d.story.quotedOn).toBeTruthy()

  // The grown-ups' page: what it waits for, open the next chapter now, a festival date.
  await gotoCamp(page)
  await openGrownups(page)
  await openParentPage(page, PARENT_STORY_COPY.title, '/parent/story')
  await expect(page.locator('.pp-story__quotes')).toContainText('Pick one friendly face')
  await expect(page.locator('.pp-story__needs li').first()).toBeVisible()
  await tap(buttonNamed(page, PARENT_STORY_COPY.openNow))
  await expect(page.locator('.pp-story__part[data-part="c2"]')).toContainText(/Open since/)
  await page.locator('.pp-story__date').fill('2026-12-24')
  await tap(buttonNamed(page, PARENT_STORY_COPY.dateSave))
  await checkScreen(page, 'grown-ups: the goat’s story')
  d = await readSave(page)
  expect(d.story.opened.c2).toBeTruthy()
  expect(d.story.festivalOpensOn).toBe('2026-12-24')
})

// ---------------------------------------------------------------------------------------------
// The Mountain Festival

test('test mode: the festival — stop the show, sing again, then the whole song (no score anywhere)', async ({ page }) => {
  await seedSave(page, seeded({ test: true }))
  await page.goto('./#/festival')
  await expectRoute(page, '/festival')
  await expect(mainHeading(page)).toHaveText(FESTIVAL_COPY.title)
  // The goat is out of the backpack, on the stage by itself, with her drumming beside it.
  await expect(page.locator('.festival__stage')).toHaveAttribute('aria-label', fill(FESTIVAL_COPY.sceneLabel, { goat: GOAT }))
  await checkScreen(page, 'the festival')
  await tap(buttonNamed(page, FESTIVAL_COPY.start))
  // First start on this device: "Tune the taps" is offered once; not now.
  const tune = page.getByRole('dialog', { name: FESTIVAL_COPY.tuneTitle })
  await expect(tune).toBeVisible()
  await tap(buttonNamed(tune, FESTIVAL_COPY.tuneSkip))
  const pad = page.locator('.fest-pad').first()
  await expect(pad).toBeVisible()
  for (let i = 0; i < 4; i++) {
    await tap(pad, { gapMs: 300 })
  }
  await tap(buttonNamed(page, FESTIVAL_COPY.stop))
  await expect(page.locator('.festival__end-title')).toHaveText(FESTIVAL_COPY.stoppedTitle)
  await expect(page.locator('.festival .goat-bubble__text')).toHaveText(typeset(FESTIVAL_GOAT.stopped))
  await tap(buttonNamed(page, FESTIVAL_COPY.again))
  await tap(buttonNamed(page, FESTIVAL_COPY.start))
  await expect(page.getByRole('dialog', { name: FESTIVAL_COPY.tuneTitle }), 'offered once a visit').toHaveCount(0)
  await tap(pad, { gapMs: 300 })
  // The whole song (about 52 s): the end card, with nothing counted.
  await expect(page.locator('.festival__end-title')).toHaveText(fill(FESTIVAL_COPY.endTitle, { goat: GOAT }), { timeout: 80_000 })
  await expect(page.locator('.festival__controls')).not.toContainText(/%|score|stars?|grade|hits|missed/i)
  const d = await readSave(page)
  expect(d.stats.festivals, 'test mode writes nothing').toBe(0)
})

test('test mode: Campfire Night — the new song by the fire, from the story list, with no score', async ({ page }) => {
  await seedSave(page, seeded({ test: true }))
  await page.goto('./#/story')
  await expectRoute(page, '/story')
  await tap(page.locator('.story-item[data-chapter="c7"] .story-item__campfire'))
  await expectRoute(page, '/campfire')
  await expect(mainHeading(page)).toHaveText(CAMPFIRE_COPY.title)
  await expect(page.locator('.festival__stage')).toHaveAttribute('aria-label', fill(CAMPFIRE_COPY.sceneLabel, { goat: GOAT }))
  await checkScreen(page, 'campfire night')
  await tap(buttonNamed(page, FESTIVAL_COPY.start))
  const tune = page.getByRole('dialog', { name: FESTIVAL_COPY.tuneTitle })
  if (await tune.isVisible().catch(() => false)) await tap(buttonNamed(tune, FESTIVAL_COPY.tuneSkip))
  const pad = page.locator('.fest-pad').first()
  await expect(pad).toBeVisible()
  await tap(pad, { gapMs: 300 })
  await tap(buttonNamed(page, FESTIVAL_COPY.stop))
  await expect(page.locator('.festival__end-title')).toHaveText(FESTIVAL_COPY.stoppedTitle)
  await expect(page.locator('.festival .goat-bubble__text')).toHaveText(typeset(CAMPFIRE_GOAT.stopped))
  await expect(page.locator('.festival__controls')).not.toContainText(/%|score|stars?|grade|hits|missed/i)
  const d = await readSave(page)
  expect(d.stats.festivals, 'records nothing').toBe(0)
})

test('Campfire Night waits for chapter 7', async ({ page }) => {
  await seedSave(page, seeded())
  await page.goto('./#/campfire')
  await expectRoute(page, '/story')
  await expect(page.locator('.story-item__campfire')).toHaveCount(0)
})

test('the festival for real: the first show earns On Stage; Tune the taps can be tried any time', async ({ page }) => {
  const d0 = seeded()
  d0.story.opened.festival = new Date().toISOString()
  await seedSave(page, d0)
  await page.goto('./#/festival')
  await tap(buttonNamed(page, FESTIVAL_COPY.tune))
  const tune = page.getByRole('dialog', { name: FESTIVAL_COPY.tuneTitle })
  await tap(buttonNamed(tune, FESTIVAL_COPY.tuneStart))
  // With sound running: the clicks, then "missed" (nobody tapped); without: turn the sound on.
  await expect(tune.locator('.fest-tune__status')).toHaveText(new RegExp(`${FESTIVAL_COPY.tuneNoSound}|${FESTIVAL_COPY.tuneMissed}`), { timeout: 15_000 })
  await tap(buttonNamed(tune, FESTIVAL_COPY.tuneSkip))
  await tap(buttonNamed(page, FESTIVAL_COPY.start))
  await tap(buttonNamed(page, FESTIVAL_COPY.stop))
  await expect(page.locator('.toast', { hasText: 'On Stage' })).toBeVisible()
  const d = await readSave(page)
  expect(d.stats.festivals).toBe(1)
  expect(d.badges.festival).toBeTruthy()
  expect(d.story.played.festival).toBeTruthy()
})

test('the scrappy sign: draw a line, hang it, and it stays up at camp as drawn', async ({ page }) => {
  await seedSave(page, seeded())
  await gotoCamp(page)
  await tap(page.locator('.camp__things'))
  await tap(page.locator('.things__sign'))
  await expectRoute(page, '/sign')
  await expect(mainHeading(page)).toHaveText(SIGN_COPY.title)
  const hang = buttonNamed(page, SIGN_COPY.hang)
  await expect(hang, 'nothing drawn yet').toBeDisabled()
  await checkScreen(page, 'the scrappy sign')
  const box = await page.locator('.sign__canvas').boundingBox()
  if (!box) throw new Error('no canvas')
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.4, { steps: 8 })
  await page.mouse.up()
  await expect(page.locator('button', { hasText: /undo|clear|rub/i })).toHaveCount(0)
  await tap(hang)
  await expect(page.locator('.sign__hung-title')).toHaveText(SIGN_COPY.hungTitle)
  await expect(page.locator('.sign-board__img')).toHaveCount(1)
  const d = await readSave(page)
  expect(d.signs).toHaveLength(1)
  expect(d.signs[0].image).toMatch(/^data:image\/jpeg;base64,/)
})

test('the trail call waits for two scrappy signs', async ({ page }) => {
  const d = seeded()
  d.extras = { opened: { trailCall: new Date().toISOString() } }
  await seedSave(page, d)
  await gotoCamp(page)
  await tap(page.locator('.camp__things'))
  await expect(page.locator('.things__sign')).toBeVisible()
  await expect(page.locator('.things__trail-call')).toHaveCount(0)
})

test('the trail call, opened early by a grown-up, after two scrappy signs: one take to record', async ({ page }) => {
  const d = seeded()
  d.extras = { opened: { trailCall: new Date().toISOString() } }
  const pic = 'data:image/png;base64,iVBORw0KGgo='
  d.signs = [
    { id: 's1', at: new Date().toISOString(), image: pic },
    { id: 's2', at: new Date().toISOString(), image: pic },
  ]
  await seedSave(page, d)
  await gotoCamp(page)
  await tap(page.locator('.camp__things'))
  await tap(page.locator('.things__trail-call'))
  await expectRoute(page, '/trail-call')
  await expect(mainHeading(page)).toHaveText(TRAIL_CALL_COPY.title)
  await expect(buttonNamed(page, TRAIL_CALL_COPY.record)).toBeVisible()
  await checkScreen(page, 'the trail call')
})
