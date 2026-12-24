/**
 * Something hard (Decision 107) is private because of where its words are kept and who can open that store.
 * These checks read the source, so a later change can't quietly put them in a backup or on a grown-ups' page.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { HARD_COPY } from '../../src/screens/hard/copy'
import { hardSession, hasHardDraft } from '../../src/model/hardSession'
import { applyTestMode } from '../../src/screens/parent/records'
import { exportJson } from '../../src/storage/backup'
import { HARD_DB, hardThings, memoryBox } from '../../src/storage/hardThings'
import { PREFIX } from '../../src/storage/keys'
import { defaultSave } from '../../src/storage/schema'

const SRC = join(__dirname, '..', '..', 'src')
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const f = join(dir, n)
    return statSync(f).isDirectory() ? files(f) : /\.(ts|js)$/.test(n) ? [f] : []
  })
const read = (f: string) => readFileSync(f, 'utf8')
const T = new Date('2026-03-04T10:00:00')

describe('something hard: where the words are', () => {
  it('only its own screen and "start over" reach the store, and "start over" can only empty it', () => {
    const users = files(SRC).filter((f) => /storage\/hardThings'/.test(read(f)))
    expect(users.map((f) => relative(SRC, f)).sort()).toEqual(['model/hardSession.ts', 'screens/hard.ts', 'screens/parent/data.ts'])
    expect(read(join(SRC, 'screens/hard.ts'))).toContain("import { MAX_HARD_CHARS } from '../storage/hardThings'")
    // Who can reach her undecided words: her page, camp (only whether to hold back an update), and the test-mode switch.
    const sessions = files(SRC).flatMap((f) => read(f).split('\n').filter((l) => /model\/hardSession'/.test(l)).map((l) => `${relative(SRC, f)}: ${l.match(/\{(.*)\}/)?.[1].trim()}`))
    expect(sessions.sort()).toEqual(['screens/camp.ts: hasHardDraft', 'screens/hard.ts: hardSession, type HardSession', 'screens/parent/records.ts: clearTestHard'])
    const line = read(join(SRC, 'screens/parent/data.ts')).split('\n').filter((l) => l.includes('storage/hardThings'))
    expect(line).toEqual(["import { clearHardThings } from '../../storage/hardThings'"])
    // By name too: nobody opens the database some other way (the village's packer included).
    const named = files(SRC).filter((f) => read(f).includes(HARD_DB))
    expect(named.map((f) => relative(SRC, f))).toEqual(['storage/hardThings.ts'])
    expect(HARD_DB.startsWith(PREFIX)).toBe(true)
  })

  it('its screen never changes the save or writes to the console', () => {
    const src = read(join(SRC, 'screens/hard.ts'))
    expect(src).not.toMatch(/\bupdate\b|\bstore\(\)|console\.|localStorage|sessionStorage/)
    expect(exportJson(defaultSave(T), T)).not.toMatch(/hard/i)
  })

  it('never says kept or gone when the device has nowhere to keep it', async () => {
    // Node has no indexedDB: the same as a browser that refuses it.
    expect(await hardThings.keep('words', T)).toBeNull()
    expect(await hardThings.list()).toBeNull()
    expect(await hardThings.letGo('h-1')).toBe(false)
  })

  it('test mode keeps its own in memory, newest first', async () => {
    const box = memoryBox()
    const a = await box.keep('first', T)
    const b = await box.keep('second', new Date(T.getTime() + 1000))
    expect((await box.list())?.map((x) => x.text)).toEqual(['second', 'first'])
    expect(await box.letGo(b!.id)).toBe(true)
    expect(await box.list()).toEqual([a])
    expect(await memoryBox().list()).toEqual([])
  })
})

describe('something hard: words she has not decided about', () => {
  it('belong to one game: a fresh start never offers them to the next climber', () => {
    const d = defaultSave(T)
    hardSession(d).draft = 'hers'
    expect(hasHardDraft(d)).toBe(true)
    hardSession(d).draft = ''
    hardSession(d).saving = Promise.resolve()
    expect(hasHardDraft(d), 'still being kept').toBe(true)
    hardSession(d).saving = null
    hardSession(d).draft = 'hers'
    expect(hardSession({ ...d }).draft).toBe('hers')
    const next = defaultSave(new Date(T.getTime() + 1))
    expect(hasHardDraft(next)).toBe(false)
    expect(hardSession(d).draft, 'and going back does not bring them up again').toBe('')
  })

  it('never show in test mode, and test notes go whenever the switch moves', async () => {
    const d = defaultSave(T)
    hardSession(d).draft = 'hers'
    applyTestMode(d, true)
    const test = hardSession(d)
    expect(test.draft).toBe('')
    expect(test.box).not.toBe(hardThings)
    test.draft = 'a test'
    await test.box.keep('a test', T)
    applyTestMode(d, false)
    expect(hardSession(d).draft).toBe('hers')
    applyTestMode(d, true)
    expect(hardSession(d).draft).toBe('')
    expect(await hardSession(d).box.list()).toEqual([])
  })
})

describe('something hard: what the page promises', () => {
  it('says nobody is told, and to tell a trusted grown-up, then another', () => {
    expect(HARD_COPY.safe).toMatch(/^Nobody is told/)
    expect(HARD_COPY.safe).toMatch(/tell a grown-up you trust/)
    expect(HARD_COPY.safe).toMatch(/tell another one/)
    expect(HARD_COPY.safe).toMatch(/even if you were told to keep it secret/)
  })

  it('says who could still see it', () => {
    const text = HARD_COPY.who.text('iPad')
    expect(text).toMatch(/Someone using this iPad could still open this page/)
    expect(text).toMatch(/lost or wiped/)
    expect(HARD_COPY.choose.keepNote('iPad'), 'said where she decides, too').toMatch(/could read it/)
  })
})
