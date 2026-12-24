/**
 * Every camp screen and every grown-ups' page, on every project, reached the way she (or a grown-up)
 * would: by tapping camp's four choices, Looking back, Your things, the Hall's three rooms, every Wardrobe tab, and the grown-ups' cards
 * behind the PIN door. Each one shows its main heading, the mute toggle, finger-sized targets (48 px),
 * no sideways scrolling, 16 px text fields and no console errors. Three climbers:
 *
 * - brand new (just past the first run): the friendly empty states;
 * - well into the game: stones, plans, a framed flop, letters (one sealed), badges, poses;
 * - after Sky Lake: the goat out of the pack, treasures in the Wardrobe, the day/night map.
 */
import type { Locator, Page } from '@playwright/test'
import { CHEER } from '../src/content/cheer'
import { CAMP_COPY, LOOKING_BACK_COPY, THINGS_COPY } from '../src/content/copy'
import { SIGN_COPY } from '../src/content/courage'
import { WEATHER_COPY, CAIRN_COPY } from '../src/screens/cairn/copy'
import { BADGES_COPY, HALL_COPY, LETTERS_COPY } from '../src/screens/flops/copy'
import { HARD_COPY } from '../src/screens/hard/copy'
import { PROJECT_COPY } from '../src/screens/project/copy'
import { LOG_COPY, PLANS_COPY } from '../src/screens/log/copy'
import { MAP_COPY } from '../src/screens/map/copy'
import { PARENT_COPY } from '../src/screens/parent/copy'
import type { SaveData } from '../src/storage/schema'
import {
  buttonNamed,
  checkScreen,
  climberSave,
  expect,
  expectRoute,
  gotoCamp,
  hubTile,
  mainHeading,
  openGrownups,
  openParentPage,
  readSave,
  richSave,
  seedSave,
  settle,
  tap,
  test,
  withPin,
} from './helpers'

test.describe.configure({ timeout: 180_000 })

/** Tap a tile or link, check the screen it opens, run `inside`, then come back to `home`. */
async function visit(page: Page, from: Locator, route: string, heading: string, inside?: () => Promise<void>, home = '/camp'): Promise<void> {
  await tap(from)
  await expectRoute(page, route)
  await expect(mainHeading(page), `${route} heading`).toHaveText(heading)
  await checkScreen(page, route)
  if (inside) await inside()
  await tap(page.locator('.layout__back'))
  await expectRoute(page, home)
}

/** Every room of the Hall of Flops. */
async function hallRooms(page: Page): Promise<void> {
  for (const room of [HALL_COPY.tabs.poses, HALL_COPY.tabs.mine, HALL_COPY.tabs.wing]) {
    const tab = page.getByRole('radio', { name: room })
    await tap(tab)
    await expect(tab).toHaveAttribute('aria-checked', 'true')
    await settle(page)
    await checkScreen(page, `flops: ${room}`)
  }
}

/** Every Wardrobe tab (seven after Sky Lake: Treasures too). */
async function wardrobeTabs(page: Page, count: number): Promise<void> {
  const tabs = page.getByRole('tab')
  await expect(tabs).toHaveCount(count)
  for (let i = 0; i < count; i++) {
    const tab = tabs.nth(i)
    await tap(tab)
    await expect(tab).toHaveAttribute('aria-selected', 'true')
    await checkScreen(page, `wardrobe: ${(await tab.textContent())?.trim()}`)
  }
}

/** All of camp's screens, from camp. */
async function kidScreens(page: Page, d: SaveData, opts: { tabs: number }): Promise<void> {
  await expect(mainHeading(page)).toHaveText(d.profile.mountainName)
  await checkScreen(page, 'camp')
  // Four choices, and only four.
  await expect(page.locator('.camp__tiles .tile')).toHaveCount(4)
  await visit(page, page.locator('.camp__climb'), '/map', MAP_COPY.title)
  // Something real: her projects, her plans, and the way to log a brave thing.
  await visit(page, page.locator('.camp__real'), '/plans', PLANS_COPY.title, async () => {
    const home = '/plans'
    const active = d.projects.filter((p) => !p.restingSince)
    await expect(page.locator('.project-row')).toHaveCount(active.length)
    await expect(page.locator('.plan')).toHaveCount(d.brave.filter((b) => b.status === 'planned').length)
    await visit(page, buttonNamed(page, PLANS_COPY.newPlan), '/log', LOG_COPY.what.q, undefined, home)
    await visit(page, buttonNamed(page, PLANS_COPY.start), '/project/new', PROJECT_COPY.start.q, undefined, home)
    if (active.length) await visit(page, page.locator('.project-row').first(), `/project/${active[0].id}`, PROJECT_COPY.page.title, undefined, home)
  })
  await visit(page, page.locator('.camp__back'), '/looking-back', LOOKING_BACK_COPY.title, async () => {
    const home = '/looking-back'
    await expect(page.locator('.lately__row')).toHaveCount(Math.min(3, d.brave.filter((b) => b.status === 'done').length))
    await visit(page, hubTile(page, 'Cairn'), '/cairn', CAIRN_COPY.title, undefined, home)
    await visit(page, hubTile(page, 'Weather Station'), '/weather', WEATHER_COPY.title, undefined, home)
    await visit(page, hubTile(page, 'Hall of Flops'), '/flops', HALL_COPY.title, () => hallRooms(page), home)
    await visit(page, hubTile(page, 'Letters'), '/letters', LETTERS_COPY.title, undefined, home)
    // Projects she put away: a quiet link, only when there are any.
    const away = buttonNamed(page, PROJECT_COPY.away.title)
    if (d.projects.some((p) => p.restingSince)) await visit(page, away, '/projects', PROJECT_COPY.away.title, undefined, home)
    else await expect(away).toHaveCount(0)
  })
  await visit(page, page.locator('.camp__things'), '/things', THINGS_COPY.title, async () => {
    const home = '/things'
    await visit(page, hubTile(page, 'Wardrobe'), '/wardrobe', 'Wardrobe', () => wardrobeTabs(page, opts.tabs), home)
    await visit(page, hubTile(page, 'Badges'), '/badges', BADGES_COPY.title, undefined, home)
    await visit(page, hubTile(page, SIGN_COPY.tile), '/sign', SIGN_COPY.title, undefined, home)
  })
  await visit(page, page.locator('.camp__hard'), '/hard', HARD_COPY.title)
}

/** The grown-ups' home and each of its pages, through the PIN door. */
async function parentPages(page: Page, worries: readonly string[] = []): Promise<void> {
  const p = PARENT_COPY
  await openGrownups(page)
  await checkScreen(page, 'parent home')
  const pages: [card: string, path: string, heading: string][] = [
    [p.home.pages.cheer.title, '/parent/cheer', CHEER.title],
    [p.home.pages.cairn.title, '/parent/cairn', p.cairn.title],
    [p.home.pages.letter.title, '/parent/letter', p.letter.title],
    [p.home.pages.flop.title, '/parent/flop', p.flop.title],
    [p.home.pages.ideas.title, '/parent/ideas', p.ideas.title],
    [p.home.pages.settings.title, '/parent/settings', p.settings.title],
    [p.home.pages.data.title, '/parent/data', p.data.title],
    [p.home.pages.pin.title, '/parent/pin', p.pin.title],
  ]
  for (const [card, path, heading] of pages) {
    await openParentPage(page, card, path)
    await expect(mainHeading(page), `${path} heading`).toHaveText(heading)
    // Reading her cairn and plans shows what she was worried might happen, as her cairn does.
    if (path === '/parent/cairn' && worries.length) {
      for (const w of worries) await expect(page.locator('.pp-brave__worry', { hasText: w })).toHaveCount(1)
    }
    await checkScreen(page, path)
    await tap(page.locator('.layout__back'))
    await expectRoute(page, '/parent/home')
  }
  // Back to camp locks the grown-ups' pages again.
  await tap(page.getByRole('button', { name: p.home.backToCamp }).last())
  await expectRoute(page, '/camp')
  await page.goto('./#/parent/settings')
  await expectRoute(page, '/parent')
}

test('a brand-new climber: every camp screen and grown-ups page', async ({ page }) => {
  const d = withPin(climberSave())
  await seedSave(page, d)
  await gotoCamp(page)
  await kidScreens(page, d, { tabs: 6 })
  await parentPages(page)
  expect((await readSave(page)).brave, 'looking around logs nothing').toEqual([])
})

test('a climber well into the game: every camp screen and grown-ups page', async ({ page }) => {
  const d = richSave()
  await seedSave(page, d)
  await gotoCamp(page)
  await expect(page.locator('.camp__back .tile__note')).toHaveText(CAMP_COPY.backLetters(1))
  await kidScreens(page, d, { tabs: 6 })
  const worries = d.brave.map((b) => b.worry?.trim()).filter((w): w is string => !!w)
  expect(worries.length, 'the save has a worry to read').toBeGreaterThan(0)
  await parentPages(page, worries)
})

test('after Sky Lake: every camp screen, with treasures and the night map', async ({ page }) => {
  const d = richSave({ summit: true })
  await seedSave(page, d)
  await gotoCamp(page)
  await kidScreens(page, d, { tabs: 7 })
  // By moonlight every pitch is open.
  await tap(page.locator('.camp__climb'))
  await expectRoute(page, '/map')
  await tap(page.getByRole('radio', { name: MAP_COPY.night }))
  await expect(page.locator('.trail-pin')).toHaveCount(16)
  await expect(page.locator('.trail-pin.is-hidden')).toHaveCount(0)
  await checkScreen(page, 'map by night')
})
