/**
 * Projects (Decision 106), on every project, by touch: start one, write down a go, show it before it is
 * finished (one stone, and it stays open), then put it away and pick it up again with every word kept.
 */
import { expect, test } from '@playwright/test'
import { GO_CHIPS, NEXT_CHIPS, PROJECT_CHIPS } from '../src/content/projectChips'
import { LOG_COPY as L, PLANS_COPY } from '../src/screens/log/copy'
import { PROJECT_COPY as C } from '../src/screens/project/copy'
import { buttonNamed, checkScreen, climberSave, expectRoute, gotoCamp, logDoneBraveThing, mainHeading, readSave, seedSave, settle, tap, TAP_GAP_MS, typeInto } from './helpers'

test('a project: start it, write down goes, show it unfinished, put it away, pick it up', async ({ page }) => {
  await seedSave(page, climberSave())
  await gotoCamp(page)
  await tap(page.locator('.camp__real'))
  await expectRoute(page, '/plans')
  await expect(page.getByText(PLANS_COPY.workingEmpty)).toBeVisible()
  await expect(page.getByText(PLANS_COPY.plansEmpty)).toBeVisible()
  await checkScreen(page, 'something real: empty')

  // Start: a chip fills the line, and her own words can take over.
  await tap(buttonNamed(page, PLANS_COPY.start))
  await expectRoute(page, '/project/new')
  await expect(buttonNamed(page, C.start.save)).toBeDisabled()
  await tap(buttonNamed(page, PROJECT_CHIPS[0]))
  await expect(page.getByRole('textbox', { name: C.start.label })).toHaveValue(PROJECT_CHIPS[0])
  await typeInto(page.getByRole('textbox', { name: C.start.label }), 'The bridge of my song')
  await tap(buttonNamed(page, C.start.save))
  await expect(page.locator('.project__name')).toHaveText('The bridge of my song')
  await expect(page.locator('.plans__goat.is-open')).toBeVisible()
  const id = (await readSave(page)).projects[0].id
  await expectRoute(page, `/project/${id}`)
  await settle(page)
  await checkScreen(page, 'project: new')

  // A go: what happened, then what she'll try next.
  await tap(buttonNamed(page, C.page.go))
  await expectRoute(page, `/project/${id}/go`)
  await expect(mainHeading(page)).toHaveText(C.go.q)
  await expect(buttonNamed(page, C.go.next)).toBeDisabled()
  await tap(buttonNamed(page, GO_CHIPS[2]))
  await checkScreen(page, 'project go: what happened')
  await tap(buttonNamed(page, C.go.next))
  await expect(mainHeading(page)).toHaveText(C.go.nextQ)
  // Back keeps the answer.
  await tap(page.locator('.layout__back'))
  await expect(page.getByRole('textbox', { name: C.go.label })).toHaveValue(GO_CHIPS[2])
  await page.waitForTimeout(TAP_GAP_MS)
  // A double tap on Next: "Save this go" now sits under her finger, and must not take the second tap.
  const box = await buttonNamed(page, C.go.next).boundingBox()
  if (!box) throw new Error('no Next button')
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
  await expect(mainHeading(page)).toHaveText(C.go.nextQ)
  await page.waitForTimeout(TAP_GAP_MS)
  await expect(mainHeading(page), 'the second question is still there').toHaveText(C.go.nextQ)
  await tap(buttonNamed(page, NEXT_CHIPS[1]))
  await checkScreen(page, 'project go: next')
  await tap(buttonNamed(page, C.go.save))
  await expectRoute(page, `/project/${id}`)
  await expect(page.locator('.project__next-words')).toHaveText(NEXT_CHIPS[1])
  await expect(page.locator('.rope__words')).toHaveText([GO_CHIPS[2]])

  // The next go opens with what she said she'd try; leaving that question empty is fine.
  await tap(buttonNamed(page, C.page.go))
  await expect(page.locator('.ask__hint')).toHaveText(C.go.last(NEXT_CHIPS[1]))
  await typeInto(page.getByRole('textbox', { name: C.go.label }), 'The hard bit held together once')
  await tap(buttonNamed(page, C.go.next))
  await tap(buttonNamed(page, C.go.save))
  await expect(page.locator('.rope__words')).toHaveText(['The hard bit held together once', GO_CHIPS[2]])
  await expect(page.locator('.project__next')).toHaveCount(0)
  await settle(page)
  await checkScreen(page, 'project: two goes')
  let save = await readSave(page)
  expect(save.brave, 'a go is not a brave thing').toEqual([])
  expect(save.badges).toEqual({})

  // Show it as it is: who for, then the ordinary log. One stone; the project stays open.
  await tap(buttonNamed(page, C.page.show))
  await expect(mainHeading(page)).toHaveText(L.who.q)
  await tap(buttonNamed(page, L.who.home))
  await expect(page.getByRole('textbox', { name: L.who.label })).toHaveValue(L.who.text.home('The bridge of my song'))
  await checkScreen(page, 'log: who')
  await tap(buttonNamed(page, L.next))
  await logDoneBraveThing(page, { forecast: 7, really: 3 })
  save = await readSave(page)
  expect(save.brave).toHaveLength(1)
  expect(save.brave[0]).toMatchObject({ projectId: id, status: 'done', text: L.who.text.home('The bridge of my song') })
  expect(save.brave[0].stoneDay).toBeTruthy()
  expect(save.projects[0].restingSince).toBeUndefined()

  // Looking back → its story → the project, with the showing on the rope.
  await page.goto('./#/looking-back')
  await tap(page.locator('.lately__row').first())
  await expect(page.locator('.story--brave')).toBeVisible()
  await settle(page)
  await tap(page.locator('.story__project'))
  await expectRoute(page, `/project/${id}`)
  await expect(page.locator('.rope__mark--shown .rowbtn__title')).toHaveText(L.who.text.home('The bridge of my song'))
  await expect(page.locator('.rope__mark')).toHaveCount(4)

  // Put it away and pick it up again: nothing is lost.
  await tap(buttonNamed(page, C.page.away))
  const ask = page.getByRole('dialog')
  await expect(ask).toContainText(C.page.awayText)
  await settle(page)
  await tap(buttonNamed(ask, C.page.awayYes))
  await expectRoute(page, '/looking-back')
  await tap(buttonNamed(page, C.away.title))
  await expectRoute(page, '/projects')
  await checkScreen(page, 'projects put away')
  await tap(page.locator('.project-row').first())
  await expect(page.locator('.project__go')).toHaveCount(0)
  await tap(buttonNamed(page, C.page.pickUp))
  await expect(page.locator('.project__go')).toBeVisible()
  await expect(page.locator('.rope__words')).toHaveCount(2)
  expect((await readSave(page)).projects[0].restingSince).toBeUndefined()
})

test('a plan to show a project waits on its page and in her plans; three projects is the most at once', async ({ page }) => {
  const d = climberSave()
  const at = new Date().toISOString()
  d.projects = ['One', 'Two', 'Three'].map((text, i) => ({ id: `pr-${i}`, createdAt: at, text, goes: [] }))
  await seedSave(page, d)
  await page.goto('./#/plans')
  await expect(page.locator('.project-row')).toHaveCount(3)
  await expect(page.locator('.plans__start')).toHaveCount(0)
  await expect(page.locator('.plans__full')).toHaveText(C.start.full)
  await tap(page.locator('.project-row').filter({ hasText: 'Two' }))
  await tap(buttonNamed(page, C.page.show))
  await tap(buttonNamed(page, L.who.friend))
  await tap(buttonNamed(page, L.next))
  await tap(page.locator('.log-fear').getByRole('radio', { name: /^6,/ }))
  await tap(page.getByRole('button', { name: new RegExp(`^${L.when.later}`) }))
  // A project always asks how finished it feels.
  await expect(mainHeading(page)).toHaveText(L.howFinished.q)
  await tap(buttonNamed(page.locator('.log-finished'), '4'))
  await tap(buttonNamed(page, L.savePlan))
  await expectRoute(page, '/plans')
  await expect(page.locator('.plan__text')).toHaveText([L.who.text.friend('Two')])
  expect((await readSave(page)).brave[0]).toMatchObject({ projectId: 'pr-1', finished: 4, status: 'planned' })
  // Its back button says camp, and means it, though a project was open before the log.
  await tap(page.locator('.layout__back'))
  await expectRoute(page, '/camp')
  await page.goto('./#/project/pr-1')
  await expect(page.locator('.project__planned')).toHaveText(L.who.text.friend('Two'))
  await checkScreen(page, 'project: a plan to show it')
})
