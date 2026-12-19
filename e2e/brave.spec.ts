/**
 * Logging real brave things, on every project, by touch.
 *
 * 1. "I already did it!": every question of the log flow in turn (typed brave thing, Fear Forecast,
 *    how finished it feels, worry, how scary it really was, what happened from a chip, "Flopped — and
 *    I'm still here", did anyone notice a slip, what she learned from a chip), with Back keeping every
 *    answer → the cairn drops the new stone (placed today) and reads it back, how finished it felt and
 *    who noticed included → the Hall of Flops hangs it in "My flops" with what she learned as its
 *    caption → the Weather Station waits for two more (its friendly empty state, one slot filled).
 * 2. "I'll do it later": an idea card (how finished skipped) → a plan on Plans → "Not today" (the
 *    goat's exact words, and nothing about the plan changes) → "Make it smaller" → a NEW plan that
 *    points at the first one, which stays exactly as it was → "I did it!" on the smaller step (did
 *    anyone notice skipped) → its stone on the cairn.
 * 3. A plan with how finished it felt: "I did it!" doesn't ask it again, the plan keeps it, and the
 *    stone reads it back with no "noticed" line when that was skipped.
 */
import type { Page } from '@playwright/test'
import { FRIEND_CHIPS, HAPPENED_CHIPS } from '../src/content/happenedChips'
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
  mainHeading,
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
  await tap(page.locator('.layout__back'))
  await expectRoute(page, '/camp')
}

/** The log flow's own Back (one step back, every answer kept). */
async function stepBack(page: Page): Promise<void> {
  await tap(page.locator('.layout__back'))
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
  await tap(page.locator('.camp__log'))
  await expectRoute(page, '/log')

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

  // 2b. How finished does it feel? (optional) One tap on a number moves on; no Next until answered.
  await expectQuestion(page, L.howFinished.q)
  await expect(page.getByText(L.howFinished.hint)).toBeVisible()
  const numbers = page.locator('.log-finished')
  await expect(numbers.getByRole('button')).toHaveCount(11)
  await expect(buttonNamed(page, L.skip)).toBeVisible()
  await expect(buttonNamed(page, L.next)).toHaveCount(0)
  await checkScreen(page, 'log: how finished')
  await tap(buttonNamed(numbers, '4'))

  // 2c. If you slip, will anyone notice? (optional; only after how finished was answered)
  await expectQuestion(page, L.willNotice.q)
  await expect(page.locator('.log-choice--will-notice')).toHaveText([L.willNotice.nobody, L.willNotice.someone, L.willNotice.everyone, L.willNotice.unsure])
  await checkScreen(page, 'log: will anyone notice')
  await tap(buttonNamed(page, L.willNotice.everyone))

  // 3. The worry (optional).
  await expectQuestion(page, L.worry.q)
  await checkScreen(page, 'log: worry')
  await typeInto(page.getByRole('textbox', { name: L.worry.label }), 'I forget the words')

  // Back three times and forward again: every answer is kept (Next keeps it, a tap would change it).
  await stepBack(page)
  await expectQuestion(page, L.willNotice.q)
  await expect(buttonNamed(page, L.willNotice.everyone)).toHaveAttribute('aria-pressed', 'true')
  await stepBack(page)
  await expectQuestion(page, L.howFinished.q)
  await expect(buttonNamed(numbers, '4')).toHaveAttribute('aria-pressed', 'true')
  await expect(numbers.locator('[aria-pressed="true"]')).toHaveCount(1)
  await stepBack(page)
  await expectQuestion(page, L.forecast.q)
  await expect(page.locator('.log-fear').getByRole('radio', { name: /^8,/ })).toHaveAttribute('aria-checked', 'true')
  await tap(buttonNamed(page, L.next))
  await expectQuestion(page, L.howFinished.q)
  await tap(buttonNamed(page, L.next))
  await expectQuestion(page, L.willNotice.q)
  await tap(buttonNamed(page, L.next))
  await expectQuestion(page, L.worry.q)
  await expect(page.getByRole('textbox', { name: L.worry.label })).toHaveValue('I forget the words')
  await tap(buttonNamed(page, L.next))

  // 4. Done yet? "I already did it!"
  await expectQuestion(page, L.when.q)
  await checkScreen(page, 'log: when')
  await tap(page.getByRole('button', { name: new RegExp(`^${L.when.did}`) }))

  // 5a. How scary was it really?
  await expectQuestion(page, L.really.q)
  await checkScreen(page, 'log: really')
  await tapWeather(page.locator('.log-fear'), 3)

  // 5b. What actually happened? A chip fills the line (and lights up).
  await expectQuestion(page, L.happened.q)
  await expect(buttonNamed(page, L.next)).toBeDisabled()
  await checkScreen(page, 'log: happened')
  const happened = HAPPENED_CHIPS[3]
  const chip = buttonNamed(page.locator('.log-chips'), happened)
  await tap(chip)
  await expect(chip).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('textbox', { name: L.happened.label })).toHaveValue(happened)
  await tap(buttonNamed(page, L.next))

  // 5c. How did it go? All three ways are the same size.
  await expectQuestion(page, L.outcome.q)
  const outcomes = page.locator('.log-choice--outcome')
  await expect(outcomes).toHaveCount(3)
  const sizes = await outcomes.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)))
  expect(new Set(sizes).size, `the three outcomes are the same height (${sizes.join(', ')})`).toBe(1)
  await checkScreen(page, 'log: outcome')
  await tap(page.getByRole('button', { name: L.outcome.flopped }))

  // 5c2. Did anyone notice a slip? (optional) Four answers, the same size, and no goat reacting.
  await expectQuestion(page, L.noticed.q)
  const noticed = page.locator('.log-choice--noticed')
  await expect(noticed).toHaveCount(4)
  await expect(noticed).toHaveText([L.noticed.nobody, L.noticed.someone, L.noticed.none, L.noticed.unsure])
  const heights = await noticed.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)))
  expect(new Set(heights).size, `the four answers are the same height (${heights.join(', ')})`).toBe(1)
  await expect(page.locator('.log .goat-bubble')).toHaveCount(0)
  await expect(buttonNamed(page, L.next)).toHaveCount(0)
  await checkScreen(page, 'log: noticed')
  await tap(buttonNamed(page, L.noticed.someone))

  // 5c3. After a slip: what would you tell a friend who did that? (optional; a chip or her own words)
  await expectQuestion(page, L.friend.q)
  await checkScreen(page, 'log: tell a friend')
  const friend = FRIEND_CHIPS[0]
  await tap(buttonNamed(page.locator('.log-chips'), friend))
  await expect(page.getByRole('textbox', { name: L.friend.label })).toHaveValue(friend)
  await tap(buttonNamed(page, L.next))

  // Back from what she learned: the answers are still there, and Next keeps them.
  await expectQuestion(page, L.learned.q)
  await stepBack(page)
  await expectQuestion(page, L.friend.q)
  await expect(page.getByRole('textbox', { name: L.friend.label })).toHaveValue(friend)
  await stepBack(page)
  await expectQuestion(page, L.noticed.q)
  await expect(buttonNamed(page, L.noticed.someone)).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.log-choice--noticed[aria-pressed="true"]')).toHaveCount(1)
  await tap(buttonNamed(page, L.next))
  await expectQuestion(page, L.friend.q)
  await tap(buttonNamed(page, L.next))

  // 5d. What did I learn? (optional) After a flop: the goat, and where the flop will hang.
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
    finished: 4,
    willNotice: 'everyone',
    worry: 'I forget the words',
    really: 3,
    whatHappened: happened,
    outcome: 'flopped',
    noticed: 'someone',
    friendWords: friend,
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

  // Tap the stone: its story reads back how finished it felt and who noticed, in the same quiet lines.
  await openStone(page, b.id)
  const story = page.locator('.story--brave')
  await expect(story.locator('.story__qa--finished')).toHaveText(`${STORY_COPY.howFinished}${STORY_COPY.finished(4)}`)
  await expect(story.locator('.story__qa--noticed')).toHaveText(`${STORY_COPY.noticedQ}${STORY_COPY.noticed.someone}`)
  await expect(story.locator('.story__qa--will-notice')).toHaveText(`${STORY_COPY.willNoticeQ}${STORY_COPY.willNotice.everyone}`)
  await expect(story.locator('.story__qa--friend')).toHaveText(`${STORY_COPY.friend}${friend}`)
  await expect(story).toContainText('Felt 4 out of 10 finished')
  await page.keyboard.press('Escape')
  await expect(story).toHaveCount(0)

  // The Hall of Flops: "My flops" frames it with what she learned.
  await backToCamp(page)
  await tap(page.getByRole('button', { name: 'Hall of Flops' }))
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
  await backToCamp(page)
  await tap(page.getByRole('button', { name: WEATHER_COPY.title }))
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
  await tap(page.locator('.camp__log'))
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
  await expectQuestion(page, L.howFinished.q)
  await tap(buttonNamed(page, L.skip))
  await expectQuestion(page, L.worry.q)
  await tap(buttonNamed(page, L.skip))
  await expectQuestion(page, L.when.q)
  await tap(page.getByRole('button', { name: new RegExp(`^${L.when.later}`) }))

  // Saved to Plans.
  await expectRoute(page, '/plans')
  await expect(page.locator('.toast').filter({ hasText: L.saved })).toBeVisible()
  await expect(mainHeading(page)).toHaveText(PLANS_COPY.title)
  let save = await readSave(page)
  expect(save.brave).toHaveLength(1)
  const plan = save.brave[0]
  expect(plan).toMatchObject({ text: idea.text, ideaId: idea.id, status: 'planned', forecast: 6, notTodayCount: 0 })
  expect(plan.stoneDay ?? null, 'a plan has no stone yet').toBeNull()
  expect('finished' in plan, 'how finished was skipped: left out').toBe(false)
  const cards = page.locator('.plan')
  await expect(cards).toHaveCount(1)
  await expect(cards.first().locator('.plan__text')).toHaveText(idea.text)
  // No dates, counts or streaks on a plan.
  await expect(cards.first()).not.toContainText(/\d/)
  await checkScreen(page, 'plans')

  // Not today: the goat's words, and an offer. Nothing else about the plan changes.
  await tap(cards.first().locator('.plan__not-today'))
  const notToday = cards.first().locator('.plan__nottoday')
  await expect(notToday.locator('.goat-bubble__text')).toHaveText(/^Fear won this round\. That[’']s allowed\.$/)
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
  await expectQuestion(page, L.noticed.q)
  await tap(buttonNamed(page, L.skip))
  await expectQuestion(page, L.learned.q)
  await expect(page.locator('.log-flop')).toHaveCount(0)
  await tap(buttonNamed(page, L.learned.done))
  await expectRoute(page, '/cairn')
  await expect(page.locator('.cairn-info__num')).toHaveText('1', { timeout: 15_000 })
  save = await readSave(page)
  expect(save.brave.find((x) => x.id === step!.id)).toMatchObject({ status: 'done', really: 1, outcome: 'nailed', stoneDay: todayKey() })
  expect('noticed' in save.brave.find((x) => x.id === step!.id)!, 'did anyone notice was skipped: left out').toBe(false)
  expect(save.brave.find((x) => x.id === original.id), 'the first plan still waits, unchanged').toEqual(original)

  // Back on Plans only the first plan is left.
  await tap(page.locator('.layout__back'))
  await expectRoute(page, '/plans')
  await expect(cards).toHaveCount(1)
  await expect(cards.first().locator('.plan__text')).toHaveText(idea.text)
})

test('a plan keeps how finished it felt; "I did it!" doesn’t ask it again, and the stone reads it back', async ({ page }) => {
  await seedSave(page, climberSave())
  await gotoCamp(page)
  await tap(page.locator('.camp__log'))
  await expectQuestion(page, L.what.q)
  const brave = 'Show my drawing before it is done'
  await typeInto(page.getByRole('textbox', { name: L.what.label }), brave)
  await tap(buttonNamed(page, L.next))
  await expectQuestion(page, L.forecast.q)
  await tapWeather(page.locator('.log-fear'), 7)
  await expectQuestion(page, L.howFinished.q)
  await tap(buttonNamed(page.locator('.log-finished'), '0'))
  await expectQuestion(page, L.willNotice.q)
  await tap(buttonNamed(page, L.skip))
  await expectQuestion(page, L.worry.q)
  await tap(buttonNamed(page, L.skip))
  await expectQuestion(page, L.when.q)
  await tap(page.getByRole('button', { name: new RegExp(`^${L.when.later}`) }))
  await expectRoute(page, '/plans')
  let save = await readSave(page)
  expect(save.brave).toHaveLength(1)
  expect(save.brave[0]).toMatchObject({ text: brave, status: 'planned', forecast: 7, finished: 0 })
  // Nowhere else shows it: not on the plan.
  await expect(page.locator('.plan').first()).not.toContainText(/finished/i)

  // "I did it!": straight to how scary it really was (how finished isn't asked again).
  await tap(page.locator('.plan').first().locator('.plan__did'))
  await expectQuestion(page, L.really.q)
  await stepBack(page)
  await expectRoute(page, '/plans')
  await tap(page.locator('.plan').first().locator('.plan__did'))
  await expectQuestion(page, L.really.q)
  await tapWeather(page.locator('.log-fear'), 2)
  await expectQuestion(page, L.happened.q)
  await tap(buttonNamed(page.locator('.log-chips'), HAPPENED_CHIPS[HAPPENED_CHIPS.length - 1]))
  await tap(buttonNamed(page, L.next))
  await expectQuestion(page, L.outcome.q)
  await tap(page.getByRole('button', { name: L.outcome.wobbly }))
  await expectQuestion(page, L.noticed.q)
  await tap(buttonNamed(page, L.skip))
  // Wobbly is a slip to be kind about: the friend question comes, and Skip leaves it out.
  await expectQuestion(page, L.friend.q)
  await tap(buttonNamed(page, L.skip))
  await expectQuestion(page, L.learned.q)
  await tap(buttonNamed(page, L.learned.done))
  await expectRoute(page, '/cairn')
  save = await readSave(page)
  const b = save.brave[0]
  expect(b).toMatchObject({ status: 'done', finished: 0, really: 2, outcome: 'wobbly', whatHappened: 'It was still scary, and I did it anyway' })
  expect('noticed' in b).toBe(false)
  expect('friendWords' in b, 'the friend question was skipped: left out').toBe(false)
  expect('willNotice' in b, 'will anyone notice was skipped: left out').toBe(false)

  await openStone(page, b.id)
  const story = page.locator('.story--brave')
  await expect(story.locator('.story__qa--finished')).toContainText(STORY_COPY.finished(0))
  await expect(story.locator('.story__qa--noticed'), 'skipped: no line for it').toHaveCount(0)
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
