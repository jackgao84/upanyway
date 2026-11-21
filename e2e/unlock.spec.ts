/**
 * Real brave things and real climbs open the trail, on every project (Decision 5: pitch n opens when
 * the cairn holds n − 2 stones AND Pitch n − 1 has been sent), and a hidden part of the trail says
 * exactly what opens it (Decision 89, the trailhead card).
 *
 * 1. After the whole first run (lesson included) only Pitch 1 is open. Pitch 2's card: "Climb Pitch 1
 *    to open this trail." with a big Climb Pitch 1 (no stones, no ideas). Pitch 3's: both, "Climb
 *    Pitch 2 and add 1 more stone to open this trail.", the stones row (0 of 1), Go to my cairn and two
 *    brave ideas. Tapping an idea starts the log with it chosen; its stone goes on, the cairn says how
 *    far the stones reach, and back on the map Pitch 3's card names only the pitch below.
 * 2. With Pitches 1–3 sent and one stone, the map's big button asks "What opens Pitch 4?" (never a
 *    replay of Pitch 3) and opens the card: "1 more stone opens this trail.", 1 of 2 stones. Go to my
 *    cairn → the cairn's Log a brave thing → the stone opens Pitch 4, and a tap climbs it.
 * 3. Where she meets the hidden trail in play: sending Pitch 2 (Pitch 1 sent, no stones), the Beta
 *    Map says "The trail ahead is hidden. 1 more stone opens Pitch 3." and its big button is Log a
 *    brave thing.
 */
import type { Page } from '@playwright/test'
import { CAIRN_COPY } from '../src/screens/cairn/copy'
import { CLIMB_COPY } from '../src/screens/climb/copy'
import { MAP_COPY } from '../src/screens/map/copy'
import {
  CLIMB_CANVAS,
  addStones,
  buttonNamed,
  checkScreen,
  climbState,
  climbToCamp,
  climberSave,
  completeFirstRun,
  expect,
  expectRoute,
  gotoCamp,
  leapDrag,
  loadSolution,
  logDoneBraveThing,
  mainHeading,
  pendingPrompt,
  pitchWithRuns,
  readSave,
  runAt,
  seedSave,
  sendPitches,
  tap,
  test,
  todayKey,
} from './helpers'

// The first run (with the lesson) plus a brave thing at a human pace.
test.describe.configure({ timeout: 150_000 })

const pin = (page: Page, id: string) => page.locator(`.trail-pin[data-pitch="${id}"]`)

async function openMap(page: Page): Promise<void> {
  await tap(page.locator('.camp__climb'))
  await expectRoute(page, '/map')
  await expect(mainHeading(page)).toHaveText(MAP_COPY.title)
}

/** The open trailhead card, with its headline checked. */
async function trailhead(page: Page, headline: string) {
  const card = page.locator('.trailhead')
  await expect(card.locator('.trailhead__headline')).toHaveText(headline)
  await expectRoute(page, '/map')
  return card
}

/** Tap a foggy marker: its trailhead card. */
async function hiddenCard(page: Page, id: string, headline: string) {
  await tap(pin(page, id))
  return trailhead(page, headline)
}

test('after the first run: the trailhead says exactly what is missing — the pitch below, a stone, or both', async ({ page }) => {
  const l = MAP_COPY.locked
  await completeFirstRun(page)
  await climbToCamp(page)

  // The Trail Map: only Pitch 1 is open; Pitches 2 and 3 are in the fog.
  await openMap(page)
  await expect(pin(page, 'p01')).toHaveClass(/is-open/)
  await expect(pin(page, 'p02')).toHaveClass(/is-hidden/)
  await expect(pin(page, 'p03')).toHaveClass(/is-hidden/)
  await expect(pin(page, 'p03')).toHaveAttribute('aria-label', MAP_COPY.marker.hidden(3))
  await checkScreen(page, 'map: first run done')

  // Pitch 2 needs no stones, only Pitch 1 climbed: a big Climb Pitch 1, no stones, no ideas.
  let card = await hiddenCard(page, 'p02', 'Climb Pitch 1 to open this trail.')
  expect(l.headline(0, 1)).toBe('Climb Pitch 1 to open this trail.')
  await expect(buttonNamed(card, l.climbBelow(1))).toBeVisible()
  await expect(buttonNamed(card, l.cairn)).toHaveCount(0)
  await expect(card.locator('.trailhead__stones')).toHaveCount(0)
  await expect(card.locator('.trailhead__idea')).toHaveCount(0)
  await tap(buttonNamed(card, l.ok))
  await expect(card).toHaveCount(0)

  // Pitch 3 needs both, in one sentence: the stones row, Go to my cairn and two brave ideas.
  card = await hiddenCard(page, 'p03', 'Climb Pitch 2 and add 1 more stone to open this trail.')
  await expect(card.locator('.trailhead__stones')).toHaveAttribute('aria-label', l.count(0, 1))
  await expect(card.locator('.trailhead__stone')).toHaveCount(1)
  await expect(card.locator('.trailhead__stone.is-have')).toHaveCount(0)
  await expect(card.locator('.trailhead__how')).toHaveText(l.how)
  await expect(buttonNamed(card, l.cairn)).toBeVisible()
  await expect(buttonNamed(card, l.climbBelow(2))).toBeVisible()
  const ideas = card.locator('.trailhead__idea')
  await expect(ideas).toHaveCount(2)
  expect((await readSave(page)).brave).toHaveLength(0)
  await checkScreen(page, 'map: trailhead card (both)')

  // An idea from the card: the log starts with it chosen, and its stone goes on.
  const ideaId = (await ideas.first().getAttribute('data-idea')) as string
  await tap(ideas.first())
  await expectRoute(page, '/log')
  await logDoneBraveThing(page, {})
  const save = await readSave(page)
  expect(save.brave).toHaveLength(1)
  expect(save.brave[0].ideaId, 'the idea tapped on the card').toBe(ideaId)
  expect(save.brave[0].stoneDay, 'its stone is on the cairn today').toBe(todayKey())
  expect(save.pitches.p02?.sends ?? 0, 'Pitch 2 not climbed').toBe(0)
  await expect(page.locator('.cairn-info__num')).toHaveText('1', { timeout: 15_000 })
  // (The first mention of "pitch" may carry its one-line definition after the word.)
  await expect(page.locator('.cairn-info__trail')).toHaveText(/^Your stones have found the way to Pitch.*3\. Climb on to get there\.$/)
  expect(CAIRN_COPY.trailFound(3)).toBe('Your stones have found the way to Pitch 3. Climb on to get there.')

  // Back on the map: one stone, but Pitch 2 not climbed — the card names only the pitch below.
  await openMapFromCairn(page)
  await expect(pin(page, 'p03')).toHaveClass(/is-hidden/)
  card = await hiddenCard(page, 'p03', 'Climb Pitch 2 to open this trail.')
  await expect(buttonNamed(card, l.cairn)).toHaveCount(0)
  await checkScreen(page, 'map: trailhead card (the pitch below)')
  // Its big button climbs Pitch 2.
  await tap(buttonNamed(card, l.climbBelow(2)))
  await expectRoute(page, '/climb/p02')
  await expect.poll(() => page.evaluate(() => window.__upanyway?.climb.levelId() ?? null), { message: 'climbing Pitch 2' }).toBe('p02')
})

/** From the cairn (reached from a log or the card) to the map. */
async function openMapFromCairn(page: Page): Promise<void> {
  await page.goto('./#/map')
  await expectRoute(page, '/map')
  await expect(mainHeading(page)).toHaveText(MAP_COPY.title)
}

test('with Pitches 1–3 sent and one stone: "What opens Pitch 4?", then the cairn opens it', async ({ page }) => {
  const l = MAP_COPY.locked
  const d = climberSave()
  sendPitches(d, 3)
  addStones(d, 1)
  await seedSave(page, d)
  await gotoCamp(page)

  await openMap(page)
  for (const id of ['p01', 'p02', 'p03']) await expect(pin(page, id)).toHaveClass(/is-sent/)
  await expect(pin(page, 'p04')).toHaveClass(/is-hidden/)

  // The big button never just replays Pitch 3: it asks what opens Pitch 4.
  const go = page.locator('.trailmap__go')
  await expect(go).toHaveText(l.next(4))
  await tap(go)
  const card = await trailhead(page, '1 more stone opens this trail.')
  await expect(card.locator('.trailhead__pitch')).toHaveText('Pitch 4')
  await expect(card.locator('.trailhead__stones')).toHaveAttribute('aria-label', l.count(1, 2))
  await expect(card.locator('.trailhead__stone.is-have')).toHaveCount(1)
  await expect(card.locator('.trailhead__stone')).toHaveCount(2)
  await expect(card.locator('.trailhead__idea')).toHaveCount(2)
  await expect(buttonNamed(card, l.climbBelow(3))).toHaveCount(0)
  await checkScreen(page, 'map: trailhead card (a stone)')

  // Go to my cairn → its Log a brave thing (a cairn with stones has one too).
  await tap(buttonNamed(card, l.cairn))
  await expectRoute(page, '/cairn')
  await tap(buttonNamed(page, CAIRN_COPY.logFirst))
  await expectRoute(page, '/log')
  await logDoneBraveThing(page, { text: 'Order my own lunch at the canteen' })
  expect((await readSave(page)).brave.filter((b) => b.stoneDay)).toHaveLength(2)
  await expect(page.locator('.cairn-info__trail')).toHaveText(/^The trail is open to Pitch.*4\.$/, { timeout: 15_000 })

  // Back to the map: Pitch 4 glows now, the big button climbs it.
  await openMapFromCairn(page)
  await expect(pin(page, 'p04')).toHaveClass(/is-open/)
  await expect(pin(page, 'p05')).toHaveClass(/is-hidden/)
  await expect(go).toContainText(MAP_COPY.climb(4))
  await tap(go)
  await expectRoute(page, '/climb/p04')
  await expect(page.locator(CLIMB_CANVAS)).toBeVisible()
  await expect.poll(() => page.evaluate(() => window.__upanyway?.climb.levelId() ?? null), { message: 'climbing Pitch 4' }).toBe('p04')
  await expect.poll(() => page.evaluate(() => window.__upanyway?.climb.pendingPrompt() ?? null), { message: 'not the locked card' }).not.toBe('locked')
})

test('sending Pitch 2 with no stones: the Beta Map says 1 more stone opens Pitch 3 and offers a brave thing', async ({ page }) => {
  // A climber who has sent Pitch 1, on Pitch 2, resuming at its last camp below the top, with the
  // Big Gap's forecast done.
  const d = climberSave()
  sendPitches(d, 1)
  const { steps } = loadSolution('p02')
  const from = steps.findIndex((s) => s.from === 'c3')
  expect(from, 'Pitch 2 has a camp c3 below its top').toBeGreaterThan(0)
  d.pitches.p02 = pitchWithRuns(runAt('c3', from))
  d.looksScary.meadow = { forecast: 7, really: 2, at: new Date().toISOString() }
  expect(d.brave).toHaveLength(0)
  await seedSave(page, d)
  await page.goto('./#/climb/p02')
  await expect(page.locator(CLIMB_CANVAS)).toBeVisible()
  for (const step of steps.slice(from)) {
    await expect
      .poll(
        async () => {
          const st = await climbState(page)
          return st && st.phase === 'ready' && !st.frozen && (await pendingPrompt(page)) === null ? st.elementId : null
        },
        { message: `ready on ${step.from}`, timeout: 15_000 },
      )
      .toBe(step.from)
    await leapDrag(page, step.angle, step.power)
  }
  await expect.poll(() => pendingPrompt(page), { message: 'the Beta Map', timeout: 15_000 }).toBe('betamap')
  const map = page.locator('.climb-map')
  // Pitch 2 has just been sent, so a stone is all that's missing, with the number.
  await expect(map.locator('.climb-map__locked-title')).toHaveText(CLIMB_COPY.locked.title)
  await expect(map.locator('.climb-map__locked-text')).toHaveText('1 more stone opens Pitch 3.')
  expect(CLIMB_COPY.locked.way(1, 0, 3)).toBe('1 more stone opens Pitch 3.')
  await expect(buttonNamed(map, CLIMB_COPY.map.next)).toHaveCount(0)
  await expect(buttonNamed(map, CLIMB_COPY.map.again)).toBeVisible()
  await expect(buttonNamed(map, CLIMB_COPY.map.camp)).toBeVisible()
  await checkScreen(page, 'beta map: the trail ahead is hidden')
  await tap(buttonNamed(map, CLIMB_COPY.map.log))
  await expectRoute(page, '/log')
  await expect(mainHeading(page)).toHaveText('What’s the brave thing?')
})
