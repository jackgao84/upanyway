/**
 * Something hard (Decision 107), on every project, by touch: write, keep, show, let go. And what makes it
 * private: the save never changes, the grown-ups' pages, backup and test mode never show it, and deleting
 * really deletes.
 */
import { HARD_COPY as C } from '../src/screens/hard/copy'
import { PARENT_COPY as P } from '../src/screens/parent/copy'
import { HARD_DB } from '../src/storage/hardThings'
import { buttonNamed, checkScreen, climberSave, DEFAULT_PIN, enterPin, expect, expectRoute, gotoCamp, mainHeading, openGrownups, openParentPage, seedSave, settle, tap, TAP_GAP_MS, test, typeInto, withPin } from './helpers'
import type { Page } from '@playwright/test'

const WORDS = 'My made-up hard thing.\nIt has a second line.'
const row = (page: Page, cls: string) => page.locator(`.${cls}`)
const field = (page: Page) => page.getByRole('textbox', { name: C.writing.label })

/** Everything this address stores, as text, except the page's own database. */
const elsewhere = (page: Page) => page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }) + JSON.stringify(history.state) + location.href)

/** What is really in the database (the database is not created by looking: open it only after a visit). */
const stored = (page: Page) =>
  page.evaluate(
    (name) =>
      new Promise<string[]>((resolve, reject) => {
        const open = indexedDB.open(name)
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const db = open.result
          if (!db.objectStoreNames.contains('things')) return db.close(), resolve([])
          const all = db.transaction('things').objectStore('things').getAll()
          all.onsuccess = () => {
            db.close()
            resolve(all.result.map((t: { text: string }) => t.text))
          }
        }
      }),
    HARD_DB,
  )

async function openHard(page: Page): Promise<void> {
  await tap(page.locator('.camp__hard'))
  await expectRoute(page, '/hard')
  await expect(mainHeading(page)).toHaveText(C.title)
}

async function writeAndFinish(page: Page, text: string): Promise<void> {
  await tap(page.locator('.hard__write'))
  await expectRoute(page, '/hard/write')
  await typeInto(field(page), text)
  await tap(buttonNamed(page, C.writing.next))
  await expect(mainHeading(page)).toHaveText(C.choose.q)
}

async function keepOne(page: Page, text = WORDS): Promise<void> {
  await writeAndFinish(page, text)
  await tap(row(page, 'hard__keep'))
  await expectRoute(page, '/hard')
}

test('write it, keep it, show it, let it go', async ({ page }, testInfo) => {
  await seedSave(page, climberSave())
  await gotoCamp(page)
  const before = await page.evaluate(() => JSON.stringify(window.__upanyway!.store()))
  await openHard(page)
  await expect(page.locator('.hard__safe')).toHaveText(C.safe)
  await expect(page.locator('.hard__kept')).toBeHidden()
  await checkScreen(page, 'hard: empty')

  await tap(page.locator('.hard__write'))
  await expect(buttonNamed(page, C.writing.next)).toBeDisabled()
  await typeInto(field(page), WORDS)
  await checkScreen(page, 'hard: writing')
  await tap(buttonNamed(page, C.writing.next))
  await expect(page.locator('.hard__words')).toHaveText(WORDS)
  await expect(page.locator('.hard__goat')).toContainText(/\w/)
  await expect(page.locator('.hard__safe')).toBeVisible()
  await checkScreen(page, 'hard: what to do with it')
  expect(await stored(page), 'nothing is stored before she picks').toEqual([])

  // Back to her words, unchanged.
  await tap(page.locator('.layout__back'))
  await expect(field(page)).toHaveValue(WORDS)
  await tap(buttonNamed(page, C.writing.next))

  // Show it before keeping it: the card has her opening, her words and the lines for the grown-up.
  await tap(row(page, 'hard__show'))
  await expect(mainHeading(page)).toHaveText(C.show.q)
  await checkScreen(page, 'hard: how to start')
  await tap(row(page, 'hard__opener').first())
  await expect(page.locator('.hard__opening')).toHaveText(C.show.openers[0].text)
  await expect(page.locator('.hard__words')).toHaveText(WORDS)
  await expect(page.locator('.hard__grownup')).toContainText(C.show.grownupText)
  await checkScreen(page, 'hard: the card')
  await tap(page.locator('.layout__back'))
  // The last way to start leaves her words off the card.
  await tap(row(page, 'hard__opener').last())
  await expect(page.locator('.hard__opening')).toHaveText(C.show.openers[3].text)
  await expect(page.locator('.hard__words')).toHaveCount(0)
  // Done, with the grown-up still holding it: her words don't appear, by Done or by going back.
  await tap(buttonNamed(page, C.show.done))
  await expect(mainHeading(page)).toHaveText(C.show.returned.q('iPad').replace('iPad', testInfo.project.name === 'phone' ? 'phone' : 'iPad'))
  await expect(page.getByText('made-up')).toHaveCount(0)
  await checkScreen(page, 'hard: is it back with you')
  await tap(page.locator('.layout__back'))
  await tap(page.locator('.layout__back'))
  await expect(buttonNamed(page, C.show.returned.yes)).toBeVisible()
  await expect(page.getByText('made-up')).toHaveCount(0)
  await tap(buttonNamed(page, C.show.returned.yes))
  await expect(mainHeading(page)).toHaveText(C.choose.q)
  await expect(page.locator('.hard__words')).toHaveText(WORDS)

  // Keep it: a closed row that gives nothing away, still there after a reload.
  await tap(row(page, 'hard__keep'))
  await expectRoute(page, '/hard')
  await expect(row(page, 'hard__row')).toHaveText([C.written('today')])
  await expect(page.getByText('made-up')).toHaveCount(0)
  await expect(page.locator('.plans__goat.is-open')).toBeVisible()
  await settle(page)
  await checkScreen(page, 'hard: one kept')
  expect(await stored(page)).toEqual([WORDS])
  await page.reload()
  await tap(row(page, 'hard__row'))
  await expect(page.locator('.hard__words')).toHaveText(WORDS)
  await checkScreen(page, 'hard: reading it')

  // Let it go: "Not yet" keeps it, yes deletes it.
  await tap(row(page, 'hard__letgo'))
  await tap(buttonNamed(page, C.letGo.no))
  await expect(page.locator('.hard__words')).toHaveText(WORDS)
  await page.waitForTimeout(TAP_GAP_MS)
  await tap(row(page, 'hard__letgo'))
  await tap(page.locator('.modal').getByRole('button', { name: C.letGo.yes }))
  await expectRoute(page, '/hard')
  await expect(page.locator('.hard__kept')).toBeHidden()
  expect(await stored(page)).toEqual([])

  // And back out to camp in one tap. The save is exactly what it was.
  await tap(page.locator('.layout__back'))
  await expectRoute(page, '/camp')
  expect(await page.evaluate(() => JSON.stringify(window.__upanyway!.store()))).toBe(before)
  expect(await elsewhere(page)).not.toContain('made-up')
})

test('letting it go before keeping it stores nothing; leaving mid-way asks, and a swipe back loses nothing', async ({ page }) => {
  await seedSave(page, climberSave())
  await gotoCamp(page)
  await openHard(page)
  await tap(page.locator('.hard__write'))
  // Nothing written: back just goes back.
  await tap(page.locator('.layout__back'))
  await expectRoute(page, '/hard')
  await tap(page.locator('.hard__write'))
  await typeInto(field(page), WORDS)
  // Something written: back asks what to do with it.
  await tap(page.locator('.layout__back'))
  await expect(mainHeading(page)).toHaveText(C.choose.q)
  await page.goBack()
  await expectRoute(page, '/hard')
  await expect(page.locator('.hard__write')).toHaveText(C.carryOn)
  await expect(page.locator('.hard__start')).toContainText(C.stillHere)
  await tap(page.locator('.hard__write'))
  await expect(field(page)).toHaveValue(WORDS)
  await tap(buttonNamed(page, C.writing.next))
  await tap(row(page, 'hard__letgo'))
  await tap(page.locator('.modal').getByRole('button', { name: C.letGo.yes }))
  await expectRoute(page, '/hard')
  await expect(page.locator('.hard__write')).toHaveText(C.write)
  expect(await stored(page)).toEqual([])
  expect(await elsewhere(page)).not.toContain('made-up')
})

test('grown-ups’ pages, the backup and test mode never show it; start over deletes it', async ({ page }) => {
  await seedSave(page, withPin(climberSave()))
  await gotoCamp(page)
  await openHard(page)
  await keepOne(page)
  await tap(page.locator('.layout__back'))
  await openGrownups(page)
  await openParentPage(page, P.home.pages.cairn.title, '/parent/cairn')
  await expect(page.locator('.pp-hard')).toContainText(P.cairn.hardText)
  await expect(page.getByText('made-up')).toHaveCount(0)
  await tap(page.locator('.layout__back'))
  await openParentPage(page, P.home.pages.data.title, '/parent/data')
  expect(await elsewhere(page), 'the save and its backup copy').not.toContain('made-up')

  // Test mode has its own empty page, and what is written there is never stored.
  await page.evaluate(() => {
    location.hash = '#/parent/settings'
  })
  await expectRoute(page, '/parent/settings')
  await tap(page.getByRole('switch', { name: P.settings.test.title }))
  await page.evaluate(() => {
    location.hash = '#/hard'
  })
  await expect(page.locator('.hard__test')).toHaveText(C.test)
  await page.waitForTimeout(TAP_GAP_MS)
  await expect(row(page, 'hard__row')).toHaveCount(0)
  await keepOne(page, 'A test note')
  await expect(row(page, 'hard__row')).toHaveCount(1)
  expect(await stored(page), 'only hers is stored').toEqual([WORDS])

  // Start over, with words she never decided about still in memory.
  await tap(page.locator('.layout__back'))
  await page.evaluate(() => {
    location.hash = '#/parent'
  })
  await enterPin(page, DEFAULT_PIN)
  await expectRoute(page, '/parent/home')
  await openParentPage(page, P.home.pages.settings.title, '/parent/settings')
  await tap(page.getByRole('switch', { name: P.settings.test.title }))
  await page.evaluate(() => {
    location.hash = '#/hard'
  })
  await expect(row(page, 'hard__row'), 'hers again').toHaveText([C.written('today')])
  await tap(page.locator('.hard__write'))
  await typeInto(field(page), 'A made-up draft')
  await page.goBack()
  await expect(page.locator('.hard__write')).toHaveText(C.carryOn)
  await tap(page.locator('.layout__back'))
  await openGrownups(page)
  await openParentPage(page, P.home.pages.data.title, '/parent/data')
  await tap(buttonNamed(page.locator('.pp-reset'), P.data.reset.button))
  await tap(page.locator('.modal').getByRole('button', { name: P.data.reset.next }))
  await tap(page.locator('.modal--confirm').getByRole('button', { name: P.data.reset.yes }))
  await expectRoute(page, '/setup/hello')
  await expect.poll(() => stored(page)).toEqual([])
  // The next climber, in the same app session (no reload), is offered nothing of hers.
  await page.evaluate((json) => {
    const save = window.__upanyway!.store()
    const next = { ...JSON.parse(json), createdAt: save.createdAt }
    localStorage.setItem('upanyway:save', JSON.stringify(next))
    window.dispatchEvent(new StorageEvent('storage', { key: 'upanyway:save', newValue: JSON.stringify(next), url: location.href, storageArea: localStorage }))
    location.hash = '#/hard'
  }, JSON.stringify(climberSave()))
  await expect(page.locator('.hard__write')).toHaveText(C.write)
  await expect(row(page, 'hard__row')).toHaveCount(0)
})

test('a swipe back from the card still asks whether the iPad is back with her', async ({ page }) => {
  await seedSave(page, climberSave())
  await gotoCamp(page)
  await openHard(page)
  await keepOne(page)
  await tap(row(page, 'hard__row'))
  await tap(row(page, 'hard__show'))
  await tap(row(page, 'hard__opener').last())
  await page.goBack()
  await expectRoute(page, '/hard')
  await page.goForward()
  await expect(buttonNamed(page, C.show.returned.yes)).toBeVisible()
  await expect(page.getByText('made-up')).toHaveCount(0)
  // The question ignores a tap in its first moment (the second tap of a double tap). The last real touch
  // was before the swipes, so wait as a person would before answering.
  await page.waitForTimeout(TAP_GAP_MS)
  await tap(buttonNamed(page, C.show.returned.yes))
  await expect(page.locator('.hard__words')).toHaveText(WORDS)
})

test('a double tap on "Let it go" never answers the question it opens', async ({ page }) => {
  await seedSave(page, climberSave())
  await gotoCamp(page)
  await openHard(page)
  await keepOne(page)
  await tap(row(page, 'hard__row'))
  await expect(page.locator('.hard__words')).toHaveText(WORDS)
  await page.waitForTimeout(TAP_GAP_MS)
  // The question opens, and a second tap lands on its yes at once.
  await page.evaluate((yes) => {
    document.querySelector<HTMLElement>('.hard__letgo')!.click()
    const button = [...document.querySelectorAll<HTMLElement>('.modal button')].find((b) => b.textContent?.trim() === yes)
    if (!button) throw new Error('the question did not open')
    button.click()
  }, C.letGo.yes)
  await page.waitForTimeout(TAP_GAP_MS)
  await expect(page.locator('.modal')).toBeVisible()
  expect(await stored(page)).toEqual([WORDS])
  // A real answer still works.
  await tap(page.locator('.modal').getByRole('button', { name: C.letGo.yes }))
  await expectRoute(page, '/hard')
  expect(await stored(page)).toEqual([])
})

test('when the browser cannot keep it, or never answers, she is told and her words stay', async ({ page }) => {
  await page.addInitScript(() => {
    const real = IDBFactory.prototype.open
    const w = window as unknown as { __idb: 'ok' | 'silent' | 'refuse' }
    w.__idb = 'ok'
    IDBFactory.prototype.open = function (name: string, version?: number) {
      if (w.__idb === 'refuse') throw new DOMException('no', 'SecurityError')
      // Never answers.
      if (w.__idb === 'silent') return new EventTarget() as unknown as IDBOpenDBRequest
      return real.call(this, name, version)
    }
  })
  const idb = (v: string) => page.evaluate((x) => Object.assign(window, { __idb: x }), v)
  await seedSave(page, climberSave())
  await gotoCamp(page)
  await openHard(page)
  for (const how of ['refuse', 'silent']) {
    await writeAndFinish(page, WORDS)
    await idb(how)
    await tap(row(page, 'hard__keep'))
    await expect(page.getByText(C.choose.cantKeep).first()).toBeVisible()
    await expect(page.locator('.hard__words')).toHaveText(WORDS)
    await idb('ok')
    await page.goBack()
    await expectRoute(page, '/hard')
  }
  // It fails after she has gone on to write something else: both are there.
  await writeAndFinish(page, WORDS)
  await idb('silent')
  await tap(row(page, 'hard__keep'))
  await page.goBack()
  await expectRoute(page, '/hard')
  await tap(page.locator('.hard__write'))
  await expect(field(page), 'waits for the answer, then has her words').toHaveValue(WORDS)
  await idb('ok')
  await page.goBack()
  await expectRoute(page, '/hard')
  // Kept at last, and once.
  await writeAndFinish(page, WORDS)
  await tap(row(page, 'hard__keep'))
  await expect(row(page, 'hard__row')).toHaveCount(1)
  // One she kept, with a browser that never answers: a way back from the start, and it says so.
  await idb('silent')
  await tap(row(page, 'hard__row'))
  await expect(page.locator('.layout__back')).toBeVisible()
  await expect(page.getByText(C.cantRead)).toBeVisible()
  await idb('ok')
  await tap(page.locator('.layout__back'))
  await expect(row(page, 'hard__row')).toHaveCount(1)
})
