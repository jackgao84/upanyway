/**
 * Logging real brave things, on every project, by touch (the shorter log, Decision 105).
 *
 * 1. "I already did it!": what, pressure, when, really, what happened, how it went and one optional
 *    question, with Back keeping every answer → the cairn drops the new stone → the Hall of Flops hangs
 *    it with what she learned → Looking back lists it → the Weather Station waits for two more.
 * 2. "I'll do it later": an idea card → a plan → "Not today" (the goat's exact words, and nothing about
 *    the plan changes) → "Make it smaller" → a NEW plan that points at the first one → "I did it!".
 * 3. The other optional questions, each in its turn, stored alone and read back on the stone.
 * 4. A guess about who will notice, saved on a plan, is always asked about afterwards.
 * 5. Showing it unfinished: the Weather Station's lists, and a plan's no-more-changes day.
 */
import type { Page } from '@playwright/test'
import { FRIEND_CHIPS, HAPPENED_CHIPS } from '../src/content/happenedChips'
import type { BraveThing } from '../src/storage/schema'
import { IDEAS } from '../src/content/ideas'
import { LEARN_CHIPS } from '../src/content/learnChips'
import { SMALLER_WAYS, smallerText } from '../src/content/smaller'
import { CAIRN_COPY, STORY_COPY, WEATHER_COPY } from '../src/screens/cairn/copy'
import { HALL_COPY } from '../src/screens/flops/copy'
import { LOG_COPY, PLANS_COPY } from '../src/screens/log/copy'
import {
  buttonNamed,
  checkScreen,
  climberSave,
  expect,
  expectRoute,
  gotoCamp,
  hubTile,
  mainHeading,
  openFromCamp,
  readSave,
  seedSave,
  settle,
  tap,
  tapWeather,
  test,
  todayKey,
  typeInto,
} from './helpers'

test.describe.configure({ timeout: 120_000 })

const L = LOG_COPY

/** The question on the log flow right now. */
async function expectQuestion(page: Page, text: string): Promise<void> {
  await expect(mainHeading(page), `the question "${text}"`).toHaveText(text)
}

/** Back to camp with the screen's own back button. */
async function backToCamp(page: Page): Promise<void> {
  // Logged from Something real, so that page comes first.
  await tap(page.locator('.layout__back'))
  await expectRoute(page, '/plans')
  await tap(page.locator('.layout__back'))
  await expectRoute(page, '/camp')
}

/** The log flow's own Back (one step back, every answer kept). */
async function stepBack(page: Page): Promise<void> {
  await tap(page.locator('.layout__back'))
}

/** From camp: Something real → Log a brave thing. */
async function openLog(page: Page): Promise<void> {
  await tap(page.locator('.camp__real'))
  await expectRoute(page, '/plans')
  await tap(buttonNamed(page, PLANS_COPY.newPlan))
  await expectRoute(page, '/log')
}

/** Open a stone's story on the cairn (its invisible button, as VoiceOver would) once it has landed. */
async function openStone(page: Page, id: string): Promise<void> {
  const stone = page.locator(`.cairn-stone[data-stone="${id}"]`)
  await expect(stone).toBeVisible({ timeout: 15_000 })
  await stone.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.story--brave')).toBeVisible()
}

test('logs a brave thing she already did, flopped — and still here, all the way to the museum', async ({ page }) => {
  await seedSave(page, climberSave())
  await gotoCamp(page)
  await openLog(page)

  // 1. What's the brave thing? Next waits for words.
  await expectQuestion(page, L.what.q)
  const next = buttonNamed(page, L.next)
  await expect(next).toBeDisabled()
  await checkScreen(page, 'log: what')
  const brave = 'Sing my song at the school show'
  await typeInto(page.getByRole('textbox', { name: L.what.label }), brave)
  await expect(next).toBeEnabled()
  await tap(next)

  // 2. Fear Forecast: one tap on the weather moves on.
  await expectQuestion(page, L.forecast.q)
  await expect(page.locator('.log-ticket__text'), 'the brave thing rides along above each question').toHaveText(brave)
  await checkScreen(page, 'log: forecast')
  await tapWeather(page.locator('.log-fear'), 8)

  // Back and forward again: the answer is kept (Next keeps it, a tap would change it).
  await expectQuestion(page, L.when.q)
  await stepBack(page)
  await expectQuestion(page, L.forecast.q)
  await expect(page.locator('.log-fear').getByRole('radio', { name: /^8,/ })).toHaveAttribute('aria-checked', 'true')
  await tap(buttonNamed(page, L.next))

  // 3. Done yet? "I already did it!"
  await expectQuestion(page, L.when.q)
  await checkScreen(page, 'log: when')
  await tap(page.getByRole('button', { name: new RegExp(`^${L.when.did}`) }))

  // 4. How scary was it really?
  await expectQuestion(page, L.really.q)
  await checkScreen(page, 'log: really')
  await tapWeather(page.locator('.log-fear'), 3)

  // 5. What actually happened? A chip fills the line (and lights up).
  await expectQuestion(page, L.happened.q)
  await expect(buttonNamed(page, L.next)).toBeDisabled()
  await checkScreen(page, 'log: happened')
  const happened = HAPPENED_CHIPS[3]
  const chip = buttonNamed(page.locator('.log-chips'), happened)
  await tap(chip)
  await expect(chip).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('textbox', { name: L.happened.label })).toHaveValue(happened)
  await tap(buttonNamed(page, L.next))

  // 6. How did it go? All three ways are the same size.
  await expectQuestion(page, L.outcome.q)
  const outcomes = page.locator('.log-choice--outcome')
  await expect(outcomes).toHaveCount(3)
  const sizes = await outcomes.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)))
  expect(new Set(sizes).size, `the three outcomes are the same height (${sizes.join(', ')})`).toBe(1)
  await checkScreen(page, 'log: outcome')
  await tap(page.getByRole('button', { name: L.outcome.flopped }))

  // 7. One optional question, the first of the turn-takers. After a flop: the goat, and where the flop will hang.
  await expectQuestion(page, L.learned.q)
  await expect(page.locator('.log-flop__note')).toHaveText(L.learned.flop)
  await expect(page.locator('.log-flop .goat-bubble__text')).not.toBeEmpty()
  await checkScreen(page, 'log: learned')
  const learned = LEARN_CHIPS[0]
  await tap(buttonNamed(page.locator('.log-chips'), learned))
  await expect(page.getByRole('textbox', { name: L.learned.label })).toHaveValue(learned)
  await tap(buttonNamed(page, L.learned.done))

  // The cairn: the new stone drops in today, and the count says one.
  await expectRoute(page, '/cairn')
  const save = await readSave(page)
  expect(save.brave).toHaveLength(1)
  const b = save.brave[0]
  expect(b).toMatchObject({
    text: brave,
    status: 'done',
    forecast: 8,
    really: 3,
    whatHappened: happened,
    outcome: 'flopped',
    learned,
    oops: false,
    stoneDay: todayKey(),
  })
  expect(new URL(page.url()).hash, 'the cairn is asked to drop the new stone').toContain(`new=${b.id}`)
  await expect(mainHeading(page)).toHaveText(CAIRN_COPY.title)
  await expect(page.locator('.cairn-info__num')).toHaveText('1', { timeout: 15_000 })
  await expect(page.locator('.cairn-bubble .goat-bubble__text')).not.toBeEmpty()
  // The badge for a flop logged anyway, once the stone has landed.
  await expect(page.locator('.toast').filter({ hasText: 'Flopped — and Still Here' })).toBeVisible({ timeout: 10_000 })
  expect(Object.keys((await readSave(page)).badges)).toContain('still-here')
  await checkScreen(page, 'cairn with the new stone')

  // The Hall of Flops: "My flops" frames it with what she learned.
  await backToCamp(page)
  await openFromCamp(page, 'looking-back', 'Hall of Flops')
  await expectRoute(page, '/flops')
  await expect(mainHeading(page)).toHaveText(HALL_COPY.title)
  await tap(page.getByRole('radio', { name: HALL_COPY.tabs.mine }))
  await expect(page.getByRole('radio', { name: HALL_COPY.tabs.mine })).toHaveAttribute('aria-checked', 'true')
  const exhibit = page.locator(`.exhibit[data-id="${b.id}"]`)
  await expect(exhibit).toBeVisible()
  await expect(exhibit.locator('.placard__title')).toHaveText(brave)
  await expect(exhibit.locator('.placard__caption')).toHaveText(`${HALL_COPY.mine.learned} ${learned}`)
  await checkScreen(page, 'flops: my flops')

  // The Weather Station: one forecast so far, two more to go.
  await tap(page.locator('.layout__back'))
  await expectRoute(page, '/looking-back')
  await expect(page.locator('.lately__row .rowbtn__title')).toHaveText([brave])
  await tap(page.locator('.lately__row'))
  await expect(page.locator('.story--brave')).toContainText(learned)
  await page.keyboard.press('Escape')
  await tap(hubTile(page, WEATHER_COPY.title))
  await expectRoute(page, '/weather')
  await expect(mainHeading(page)).toHaveText(WEATHER_COPY.title)
  await expect(page.getByText(WEATHER_COPY.emptyTitle)).toBeVisible()
  await expect(page.getByText(WEATHER_COPY.emptyHave(1))).toBeVisible()
  await expect(page.locator('.wx-slot')).toHaveCount(3)
  await expect(page.locator('.wx-slot.is-filled')).toHaveCount(1)
  await checkScreen(page, 'weather: empty state')
})

test('saves a plan for later; Not today costs nothing; Make it smaller adds a new plan and keeps the first', async ({ page }) => {
  await seedSave(page, climberSave())
  await gotoCamp(page)
  await openLog(page)
  await expectQuestion(page, L.what.q)

  // Pick an idea: the brave-vs-dangerous line is always at the top.
  await tap(buttonNamed(page, L.what.pick))
  await expect(mainHeading(page)).toHaveText(L.ideas.title)
  await expect(page.locator('.ideas__care')).toContainText(L.ideas.brave)
  await expect(page.locator('.ideas__care')).toContainText(L.ideas.care)
  await settle(page)
  await checkScreen(page, 'log: ideas')
  const idea = IDEAS[0]
  await tap(page.locator('.idea-card').filter({ hasText: idea.text }).first())
  await expectQuestion(page, L.forecast.q)
  await tapWeather(page.locator('.log-fear'), 6)
  await expectQuestion(page, L.when.q)
  await tap(page.getByRole('button', { name: new RegExp(`^${L.when.later}`) }))
  // One optional question looking ahead, left empty.
  await expectQuestion(page, L.worry.q)
  await checkScreen(page, 'log: worry')
  await tap(buttonNamed(page, L.savePlan))

  // Saved to Plans.
  await expectRoute(page, '/plans')
  await expect(page.locator('.toast').filter({ hasText: L.saved })).toBeVisible()
  await expect(mainHeading(page)).toHaveText(PLANS_COPY.title)
  let save = await readSave(page)
  expect(save.brave).toHaveLength(1)
  const plan = save.brave[0]
  expect(plan).toMatchObject({ text: idea.text, ideaId: idea.id, status: 'planned', forecast: 6, notTodayCount: 0 })
  expect(plan.stoneDay ?? null, 'a plan has no stone yet').toBeNull()
  expect(plan.worry ?? '', 'the hardest part was left empty').toBe('')
  const cards = page.locator('.plan')
  await expect(cards).toHaveCount(1)
  await expect(cards.first().locator('.plan__text')).toHaveText(idea.text)
  // No dates, counts or streaks on a plan.
  await expect(cards.first()).not.toContainText(/\d/)
  await checkScreen(page, 'plans')

  // Not today: the goat's words, and an offer. Nothing else about the plan changes.
  await tap(cards.first().locator('.plan__not-today'))
  const notToday = cards.first().locator('.plan__nottoday')
  await expect(notToday.locator('.goat-bubble__text')).toHaveText(/^Not today\. That[’']s allowed\.$/)
  await expect(notToday).toContainText(PLANS_COPY.offer.q)
  save = await readSave(page)
  expect(save.brave).toHaveLength(1)
  expect(save.brave[0]).toEqual({ ...plan, notTodayCount: 1 })
  await checkScreen(page, 'plans: not today')
  const original = save.brave[0]

  // Make it smaller: half of it, then its own forecast.
  await tap(buttonNamed(notToday, PLANS_COPY.offer.yes))
  const sheet = page.locator('.smaller-sheet')
  await expect(sheet).toBeVisible()
  await expect(sheet).toContainText(PLANS_COPY.sheet.sub)
  await settle(page)
  await checkScreen(page, 'plans: make it smaller')
  const way = SMALLER_WAYS[0]
  await tap(sheet.locator('.smaller__way').filter({ hasText: way.label }))
  await expect(sheet.locator('.smaller__q')).toHaveText(PLANS_COPY.sheet.forecastQ)
  await tapWeather(sheet, 3)
  await expect(sheet).toHaveCount(0)

  // A new plan, first in the list, pointing at the original; the original is exactly as it was.
  await expect(cards).toHaveCount(2)
  const smaller = smallerText(way.id, idea.text)
  await expect(cards.first().locator('.plan__text')).toHaveText(smaller)
  await expect(cards.first()).toContainText(PLANS_COPY.smallerTag)
  await expect(cards.nth(1).locator('.plan__text')).toHaveText(idea.text)
  save = await readSave(page)
  expect(save.brave).toHaveLength(2)
  expect(save.brave.find((x) => x.id === original.id), 'the original plan is unchanged').toEqual(original)
  const step = save.brave.find((x) => x.id !== original.id)
  expect(step).toMatchObject({ text: smaller, smallerOf: original.id, status: 'planned', forecast: 3, notTodayCount: 0 })
  // Not today turned into a smaller step: its badge follows the goat's line.
  await expect(page.locator('.toast').filter({ hasText: 'A Smaller Step' })).toBeVisible({ timeout: 10_000 })
  expect(Object.keys(save.badges)).toContain('smaller-step')
  await checkScreen(page, 'plans: two plans')

  // "I did it!" on the smaller step: how it went, then its stone.
  await tap(cards.first().locator('.plan__did'))
  await expectRoute(page, `/log/did/${step!.id}`)
  await expectQuestion(page, L.really.q)
  await tapWeather(page.locator('.log-fear'), 1)
  await expectQuestion(page, L.happened.q)
  await tap(buttonNamed(page.locator('.log-chips'), HAPPENED_CHIPS[0]))
  await tap(buttonNamed(page, L.next))
  await expectQuestion(page, L.outcome.q)
  await tap(page.getByRole('button', { name: L.outcome.nailed }))
  await expectQuestion(page, L.learned.q)
  await expect(page.locator('.log-flop')).toHaveCount(0)
  await tap(buttonNamed(page, L.learned.done))
  await expectRoute(page, '/cairn')
  await expect(page.locator('.cairn-info__num')).toHaveText('1', { timeout: 15_000 })
  save = await readSave(page)
  expect(save.brave.find((x) => x.id === step!.id)).toMatchObject({ status: 'done', really: 1, outcome: 'nailed', stoneDay: todayKey() })
  expect(save.brave.find((x) => x.id === original.id), 'the first plan still waits, unchanged').toEqual(original)

  // Back on Plans only the first plan is left.
  await tap(page.locator('.layout__back'))
  await expectRoute(page, '/plans')
  await expect(cards).toHaveCount(1)
  await expect(cards.first().locator('.plan__text')).toHaveText(idea.text)
})

/** Done things already on the cairn, so a chosen question's turn comes up. */
function doneThings(n: number): BraveThing[] {
  return Array.from({ length: n }, (_, i) => {
    const at = new Date(Date.now() - (i + 2) * 86_400_000)
    return { id: `old-${i}`, createdAt: at.toISOString(), text: `Older thing ${i}`, oops: false, forecast: 5, status: 'done', notTodayCount: 0, doneAt: at.toISOString(), really: 3, whatHappened: 'It was fine', outcome: 'nailed', stoneDay: todayKey(at) }
  })
}

/** From the first question to the end of "how did it go". */
async function logUpToOutcome(page: Page, text: string, outcome: string): Promise<void> {
  await expectQuestion(page, L.what.q)
  await typeInto(page.getByRole('textbox', { name: L.what.label }), text)
  await tap(buttonNamed(page, L.next))
  await tapWeather(page.locator('.log-fear'), 7)
  await tap(page.getByRole('button', { name: new RegExp(`^${L.when.did}`) }))
  await sayHowItWent(page, outcome)
}

async function sayHowItWent(page: Page, outcome: string): Promise<void> {
  await expectQuestion(page, L.really.q)
  await tapWeather(page.locator('.log-fear'), 2)
  await expectQuestion(page, L.happened.q)
  await tap(buttonNamed(page.locator('.log-chips'), HAPPENED_CHIPS[0]))
  await tap(buttonNamed(page, L.next))
  await expectQuestion(page, L.outcome.q)
  await tap(page.getByRole('button', { name: outcome }))
}

test('the other questions take turns: did anyone notice, a friend, how finished it felt', async ({ page }) => {
  const d = climberSave()
  d.brave = doneThings(1)
  await seedSave(page, d)

  // Second thing: did anyone notice? Four answers, the same size; a second tap clears one.
  await page.goto('./#/log')
  await logUpToOutcome(page, 'Second thing', L.outcome.wobbly)
  await expectQuestion(page, L.noticed.q)
  const noticed = page.locator('.log-choice--noticed')
  await expect(noticed).toHaveText([L.noticed.nobody, L.noticed.someone, L.noticed.none, L.noticed.unsure])
  const heights = await noticed.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)))
  expect(new Set(heights).size, `the four answers are the same height (${heights.join(', ')})`).toBe(1)
  await expect(page.locator('.log .goat-bubble')).toHaveCount(0)
  await checkScreen(page, 'log: noticed')
  const someone = buttonNamed(page, L.noticed.someone)
  await tap(buttonNamed(page, L.noticed.nobody))
  await tap(someone)
  await expect(page.locator('.log-choice--noticed[aria-pressed="true"]')).toHaveCount(1)
  await tap(someone)
  await expect(page.locator('.log-choice--noticed[aria-pressed="true"]')).toHaveCount(0)
  await tap(someone)
  // Back one step and forward again keeps it.
  await stepBack(page)
  await expectQuestion(page, L.outcome.q)
  await tap(page.getByRole('button', { name: L.outcome.wobbly }))
  await expect(someone).toHaveAttribute('aria-pressed', 'true')
  await tap(buttonNamed(page, L.learned.done))
  await expectRoute(page, '/cairn')

  // Third: what would you tell a friend (it went wobbly).
  await page.goto('./#/log')
  await logUpToOutcome(page, 'Third thing', L.outcome.wobbly)
  await expectQuestion(page, L.friend.q)
  await checkScreen(page, 'log: tell a friend')
  await tap(buttonNamed(page.locator('.log-chips'), FRIEND_CHIPS[0]))
  await expect(page.getByRole('textbox', { name: L.friend.label })).toHaveValue(FRIEND_CHIPS[0])
  await tap(buttonNamed(page, L.learned.done))
  await expectRoute(page, '/cairn')

  // Fourth: how finished did it feel?
  await page.goto('./#/log')
  await logUpToOutcome(page, 'Fourth thing', L.outcome.wobbly)
  await expectQuestion(page, L.howFinished.qDid)
  const numbers = page.locator('.log-finished')
  await expect(numbers.getByRole('button')).toHaveCount(11)
  await checkScreen(page, 'log: how finished')
  await tap(buttonNamed(numbers, '4'))
  await expect(numbers.locator('[aria-pressed="true"]')).toHaveCount(1)
  await tap(buttonNamed(page, L.learned.done))
  await expectRoute(page, '/cairn')

  const made = (await readSave(page)).brave.filter((b) => !b.id.startsWith('old-'))
  const of = (text: string) => made.find((b) => b.text === text)!
  expect(of('Second thing').noticed).toBe('someone')
  expect(of('Third thing').friendWords).toBe(FRIEND_CHIPS[0])
  expect(of('Fourth thing').finished).toBe(4)
  // Only the one question each: nothing else is stored.
  expect(of('Second thing')).not.toHaveProperty('finished')
  expect(of('Third thing')).not.toHaveProperty('noticed')
  expect(of('Fourth thing')).not.toHaveProperty('friendWords')

  // Its stone reads it back.
  await openStone(page, of('Fourth thing').id)
  await expect(page.locator('.story--brave .story__qa--finished')).toHaveText(`${STORY_COPY.howFinished}${STORY_COPY.finished(4)}`)
  await expect(page.locator('.story--brave .story__qa--noticed'), 'not asked: no line for it').toHaveCount(0)
})

test('a guess about who will notice, saved on a plan, is always asked about afterwards', async ({ page }) => {
  const d = climberSave()
  d.brave = doneThings(2)
  await seedSave(page, d)
  await gotoCamp(page)
  await openLog(page)
  const brave = 'Show my drawing before it is done'
  await expectQuestion(page, L.what.q)
  await typeInto(page.getByRole('textbox', { name: L.what.label }), brave)
  await tap(buttonNamed(page, L.next))
  await tapWeather(page.locator('.log-fear'), 7)
  await tap(page.getByRole('button', { name: new RegExp(`^${L.when.later}`) }))
  await expectQuestion(page, L.willNotice.q)
  await expect(page.locator('.log-choice--will-notice')).toHaveText([L.willNotice.nobody, L.willNotice.someone, L.willNotice.everyone, L.willNotice.unsure])
  await checkScreen(page, 'log: will anyone notice')
  await tap(buttonNamed(page, L.willNotice.everyone))
  await tap(buttonNamed(page, L.savePlan))
  await expectRoute(page, '/plans')
  expect((await readSave(page)).brave.find((b) => b.text === brave)).toMatchObject({ status: 'planned', willNotice: 'everyone' })

  // Something real is in the history once: one step back is camp.
  await tap(page.locator('.layout__back'))
  await expectRoute(page, '/camp')
  await tap(page.locator('.camp__real'))
  await expectRoute(page, '/plans')
  await tap(page.locator('.plan').first().locator('.plan__did'))
  await sayHowItWent(page, L.outcome.nailed)
  await expectQuestion(page, L.noticed.q)
  await tap(buttonNamed(page, L.noticed.nobody))
  await tap(buttonNamed(page, L.learned.done))
  await expectRoute(page, '/cairn')
  const b = (await readSave(page)).brave.find((x) => x.text === brave)!
  expect(b).toMatchObject({ status: 'done', willNotice: 'everyone', noticed: 'nobody' })
  await page.goto('./#/weather')
  await expect(page.locator('.wx-notice')).toContainText(STORY_COPY.noticed.nobody)
})

test('showing it unfinished: the Weather Station lists, and a plan’s no-more-changes day', async ({ page }) => {
  const d = climberSave()
  const t = new Date()
  const iso = (daysAgo: number) => new Date(t.getTime() - daysAgo * 86_400_000).toISOString()
  d.brave = [
    { id: 'b-a', createdAt: iso(3), text: 'Sang the new chorus', oops: false, forecast: 8, finished: 3, willNotice: 'everyone', status: 'done', notTodayCount: 0, doneAt: iso(3), really: 3, whatHappened: 'It was fine', outcome: 'wobbly', noticed: 'nobody', stoneDay: todayKey(new Date(iso(3))) },
    { id: 'b-b', createdAt: iso(2), text: 'Read my story out', oops: false, forecast: 6, finished: 9, status: 'done', notTodayCount: 0, doneAt: iso(2), really: 2, whatHappened: 'It was fine', outcome: 'nailed', stoneDay: todayKey(new Date(iso(2))) },
    { id: 'b-c', createdAt: iso(1), text: 'Show my solo', oops: false, forecast: 8, status: 'planned', notTodayCount: 0, stoneDay: null },
  ]
  await seedSave(page, d)
  await page.goto('./#/weather')
  await expectRoute(page, '/weather')
  const unfinished = page.locator('.wx-unfinished')
  await expect(unfinished.locator('.wx-list-title')).toHaveText(WEATHER_COPY.unfinishedTitle)
  await expect(unfinished.locator('.wx-unfinished__row')).toHaveCount(1)
  await expect(unfinished).toContainText('Sang the new chorus')
  await expect(unfinished).toContainText(WEATHER_COPY.unfinishedFelt(3))
  const notice = page.locator('.wx-notice')
  await expect(notice.locator('.wx-notice__row')).toHaveCount(1)
  await expect(notice).toContainText(STORY_COPY.willNotice.everyone)
  await expect(notice).toContainText(STORY_COPY.noticed.nobody)
  await expect(page.locator('.weather-screen')).not.toContainText(/%|score|total/i)
  await checkScreen(page, 'weather: unfinished and real-life notice')

  // Plans: pick a no-more-changes day, see it in her words, then take it off.
  await page.goto('./#/plans')
  await expectRoute(page, '/plans')
  const plan = page.locator('.plan').first()
  await tap(plan.locator('.plan__lock'))
  const sheet = page.getByRole('dialog', { name: PLANS_COPY.lock.title })
  await expect(sheet).toBeVisible()
  const day = todayKey(new Date(t.getTime() + 10 * 86_400_000))
  await sheet.locator('input[type="date"]').fill(day)
  await tap(buttonNamed(sheet, PLANS_COPY.lock.save))
  await expect(plan.locator('.plan__lock-line')).toHaveText(/^No more changes after .+\. Then I just practise\.$/)
  expect((await readSave(page)).brave.find((b) => b.id === 'b-c')?.lockOn).toBe(day)
  await checkScreen(page, 'plans: a no-more-changes day')
  await tap(plan.locator('.plan__lock'))
  await tap(buttonNamed(page.getByRole('dialog', { name: PLANS_COPY.lock.title }), PLANS_COPY.lock.remove))
  await expect(plan.locator('.plan__lock-line')).toHaveCount(0)
  expect('lockOn' in (await readSave(page)).brave.find((b) => b.id === 'b-c')!).toBe(false)
})
