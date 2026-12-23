/**
 * Projects (Decision 106, schema v7): something she keeps coming back to. A go is her words and nothing
 * else: no stone, no badge, nothing counted. Showing a project is an ordinary brave thing and never ends it.
 */
import { describe, expect, it } from 'vitest'
import { evaluateBadges } from '../../src/model/badges'
import { activeProjects, addGo, canStartProject, nextToTry, pickUp, putAway, restingProjects, ropeMarks, showings, startProject } from '../../src/model/projects'
import { aheadQuestion, backQuestion } from '../../src/model/reflect'
import { addBraveThing, completeBraveThing, makeSmallerPlan, totalStones } from '../../src/model/stones'
import { exportJson, parseImport } from '../../src/storage/backup'
import { MIGRATIONS, migrateToCurrent, normalize } from '../../src/storage/migrations'
import { CURRENT_SCHEMA_VERSION, MAX_ACTIVE_PROJECTS, MAX_GO_CHARS, MAX_PROJECT_CHARS, type Project, type SaveData } from '../../src/storage/schema'
import { DAY1, at, fresh, richSave } from './fixtures'

const start = (d: SaveData, text: string, when = DAY1): Project => {
  const p = startProject(d, text, when)
  if (!p) throw new Error('no room')
  return p
}
const show = (d: SaveData, p: Project, when: Date) => {
  const b = addBraveThing(d, { text: `Show a friend: ${p.text}`, forecast: 6, projectId: p.id }, when)
  completeBraveThing(d, b.id, { really: 3, whatHappened: 'They clapped', outcome: 'wobbly' }, when)
  return b
}

describe('v6 → v7', () => {
  const v6doc = (): Record<string, any> => {
    const doc = JSON.parse(JSON.stringify(richSave())) as Record<string, any>
    doc.schemaVersion = 6
    delete doc.projects
    for (const b of doc.brave) delete b.projectId
    return doc
  }

  it('is the current version, and only adds an empty list', () => {
    expect(CURRENT_SCHEMA_VERSION).toBe(7)
    const before = v6doc()
    expect(MIGRATIONS[6](JSON.parse(JSON.stringify(before)), DAY1)).toEqual({ ...before, projects: [], schemaVersion: 7 })
  })

  it('a v6 save loads with every part kept', () => {
    const { data, fromVersion } = migrateToCurrent(v6doc(), DAY1)
    expect(fromVersion).toBe(6)
    const want = richSave()
    want.projects = []
    for (const b of want.brave) delete b.projectId
    expect(data).toEqual(want)
  })

  it('a backup carries her projects through an export and back', () => {
    const r = parseImport(exportJson(richSave(), DAY1), DAY1)
    expect(r.ok && r.data.projects).toStrictEqual(richSave().projects)
    expect(r.ok && r.data.brave).toStrictEqual(richSave().brave)
  })

  it('drops what is not a project or a go, and cuts (never drops) long words', () => {
    const d = normalize({
      ...richSave(),
      projects: [null, 'x', { text: '' }, { id: 'a', text: 'y'.repeat(200), goes: [null, { happened: '' }, { happened: 'z'.repeat(500), next: 4 }] }, { id: 'a', text: 'Same id', goes: 'no', restingSince: 'soon' }],
    }, DAY1)
    expect(d.projects).toHaveLength(2)
    expect(d.projects[0].text).toHaveLength(MAX_PROJECT_CHARS)
    expect(d.projects[0].goes).toHaveLength(1)
    expect(d.projects[0].goes[0].happened).toHaveLength(MAX_GO_CHARS)
    expect('next' in d.projects[0].goes[0]).toBe(false)
    expect(d.projects[1].goes).toEqual([])
    expect('restingSince' in d.projects[1]).toBe(false)
    expect(new Set(d.projects.map((p) => p.id)).size).toBe(2)
  })

  it('normalize keeps more than three, if a file has them', () => {
    const many = Array.from({ length: 5 }, (_, i) => ({ id: `p${i}`, text: `Thing ${i}`, goes: [] }))
    expect(normalize({ ...richSave(), projects: many }, DAY1).projects).toHaveLength(5)
  })
})

describe('a go', () => {
  it('keeps her words, and the newest idea for next time', () => {
    const d = fresh()
    const p = start(d, '  My   song ')
    expect(p.text).toBe('My song')
    expect(nextToTry(p)).toBeNull()
    addGo(d, p.id, { happened: ' It fell apart ', next: 'Slower' }, at(2026, 10, 2))
    expect(p.goes[0]).toMatchObject({ happened: 'It fell apart', next: 'Slower' })
    expect(nextToTry(p)).toBe('Slower')
    addGo(d, p.id, { happened: 'Better', next: ' ' }, at(2026, 10, 3))
    expect('next' in p.goes[1]).toBe(false)
    expect(nextToTry(p)).toBeNull()
  })

  it('is nothing without words, or on a project that is not there or is put away', () => {
    const d = fresh()
    const p = start(d, 'My song')
    expect(addGo(d, p.id, { happened: '  ' }, DAY1)).toBeNull()
    expect(addGo(d, 'nope', { happened: 'x' }, DAY1)).toBeNull()
    putAway(d, p.id, DAY1)
    expect(addGo(d, p.id, { happened: 'x' }, DAY1)).toBeNull()
    expect(p.goes).toEqual([])
  })

  it('earns nothing, however many there are: no stone, no badge, no count', () => {
    const d = fresh()
    const p = start(d, 'My song')
    const { projects: _a, ...before } = JSON.parse(JSON.stringify(d)) as SaveData
    for (let i = 0; i < 120; i++) addGo(d, p.id, { happened: `Go ${i}` }, at(2026, 10, 2))
    expect(evaluateBadges(d, DAY1)).toEqual([])
    expect(totalStones(d)).toBe(0)
    const { projects: _b, ...after } = JSON.parse(JSON.stringify(d)) as SaveData
    expect(after).toEqual(before)
  })
})

describe('starting, putting away, picking up', () => {
  it('has room for three at once; a put-away one makes room and keeps every word', () => {
    const d = fresh()
    const all = ['One', 'Two', 'Three'].map((t) => start(d, t))
    expect(MAX_ACTIVE_PROJECTS).toBe(3)
    expect(canStartProject(d)).toBe(false)
    expect(startProject(d, 'Four', DAY1)).toBeNull()
    expect(startProject(fresh(), '   ', DAY1)).toBeNull()
    addGo(d, all[0].id, { happened: 'Words' }, DAY1)
    putAway(d, all[0].id, DAY1)
    expect(restingProjects(d).map((p) => p.text)).toEqual(['One'])
    start(d, 'Four')
    expect(pickUp(d, all[0].id)).toBe(false)
    putAway(d, all[1].id, DAY1)
    expect(pickUp(d, all[0].id)).toBe(true)
    expect(all[0].goes[0].happened).toBe('Words')
    expect(pickUp(d, all[0].id)).toBe(false)
  })

  it('lists the one she touched last first', () => {
    const d = fresh()
    const a = start(d, 'A', at(2026, 10, 1))
    start(d, 'B', at(2026, 10, 2))
    expect(activeProjects(d).map((p) => p.text)).toEqual(['B', 'A'])
    addGo(d, a.id, { happened: 'x' }, at(2026, 10, 3))
    expect(activeProjects(d).map((p) => p.text)).toEqual(['A', 'B'])
  })
})

describe('showing it', () => {
  it('is an ordinary brave thing: one stone, and the project stays open for more goes', () => {
    const d = fresh()
    const p = start(d, 'My song')
    addGo(d, p.id, { happened: 'First' }, at(2026, 10, 1))
    const b = show(d, p, at(2026, 10, 2))
    expect(totalStones(d)).toBe(1)
    expect(p.restingSince).toBeUndefined()
    addGo(d, p.id, { happened: 'After' }, at(2026, 10, 3))
    expect(ropeMarks(d, p).map((m) => (m.kind === 'go' ? m.go.happened : m.brave.id))).toEqual(['After', b.id, 'First'])
    expect(showings(d, p.id).done.map((x) => x.id)).toEqual([b.id])
  })

  it('a plan to show it waits off the rope, and a smaller step still belongs to it', () => {
    const d = fresh()
    const p = start(d, 'My song')
    const plan = addBraveThing(d, { text: 'Show a few people: My song', forecast: 8, projectId: p.id }, DAY1)
    const smaller = makeSmallerPlan(d, plan.id, { text: 'Show someone at home: My song', forecast: 3 }, DAY1)
    expect(smaller?.projectId).toBe(p.id)
    expect(showings(d, p.id).planned).toHaveLength(2)
    expect(ropeMarks(d, p)).toEqual([])
  })

  it('asks how finished it feels until she has said, then the others take their turns', () => {
    const d = fresh()
    expect(aheadQuestion(d, true)).toBe('howFinished')
    expect(aheadQuestion(d)).toBe('worry')
    expect(backQuestion(d, { outcome: 'wobbly', willNotice: null, saidFinished: false, project: true })).toBe('howFinished')
    expect(backQuestion(d, { outcome: 'wobbly', willNotice: null, saidFinished: true, project: true })).toBe('learned')
    expect(backQuestion(d, { outcome: 'wobbly', willNotice: 'someone', saidFinished: false, project: true })).toBe('noticed')
  })
})
