/**
 * Something hard (Decision 107): words she chose to keep, on this device only, in their own IndexedDB
 * database. They are never part of the save, on purpose: the save is copied to the backup key, to backup
 * files and into the village's pack, so words in it would outlive "Let it go" and could be read by
 * someone she didn't show them to. Nothing here is counted, logged or mentioned in the save.
 *
 * Every call says whether it worked: the page must never say "kept" or "gone" when it isn't so.
 */
import { newId } from '../model/ids'

export interface HardThing {
  id: string
  at: string
  text: string
}

export interface HardBox {
  /** Newest first; null = couldn't be read. */
  list(): Promise<HardThing[] | null>
  /** The kept thing, or null when it couldn't be kept. */
  keep(text: string, now: Date): Promise<HardThing | null>
  /** True once it is deleted. */
  letGo(id: string): Promise<boolean>
}

/** A browser that never answers counts as one that couldn't (the page waits on these). */
const WAIT_MS = 4000

/** The longest one kept (the field stops there, so nothing is ever cut without her seeing it). */
export const MAX_HARD_CHARS = 2000

export const HARD_DB = 'upanyway:hard-things'
const STORE = 'things'

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    let settled = false
    const done = (db: IDBDatabase | null) => {
      if (settled) {
        db?.close()
        return
      }
      settled = true
      clearTimeout(timer)
      resolve(db)
    }
    const timer = setTimeout(() => done(null), WAIT_MS)
    try {
      if (typeof indexedDB === 'undefined') return done(null)
      const req = indexedDB.open(HARD_DB, 1)
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: 'id' })
      }
      req.onsuccess = () => done(req.result)
      req.onerror = () => done(null)
      req.onblocked = () => done(null)
    } catch {
      done(null)
    }
  })
}

/** One request in its own transaction. `ok` only once the transaction has completed. */
async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<{ ok: true; value: T } | { ok: false }> {
  const db = await openDb()
  if (!db) return { ok: false }
  return new Promise((resolve) => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const end = (r: { ok: true; value: T } | { ok: false }) => {
      clearTimeout(timer)
      db.close()
      resolve(r)
    }
    try {
      const tx = db.transaction(STORE, mode)
      timer = setTimeout(() => {
        try {
          // Undone, so "it couldn't be kept" is true. Too late to undo = it is finishing: oncomplete says so.
          tx.abort()
          end({ ok: false })
        } catch {
          // Already finishing.
        }
      }, WAIT_MS)
      const req = fn(tx.objectStore(STORE))
      tx.oncomplete = () => end({ ok: true, value: req.result })
      tx.onerror = tx.onabort = () => end({ ok: false })
    } catch {
      end({ ok: false })
    }
  })
}

function isHardThing(v: unknown): v is HardThing {
  const t = v as HardThing | null
  return !!t && typeof t === 'object' && typeof t.id === 'string' && typeof t.at === 'string' && typeof t.text === 'string'
}

const newestFirst = (a: HardThing, b: HardThing): number => b.at.localeCompare(a.at)

export const hardThings: HardBox = {
  async list() {
    const r = await run<unknown[]>('readonly', (s) => s.getAll())
    return r.ok ? r.value.filter(isHardThing).sort(newestFirst) : null
  },
  async keep(text, now) {
    const thing: HardThing = { id: newId('h'), at: now.toISOString(), text }
    const r = await run('readwrite', (s) => s.add(thing))
    return r.ok ? thing : null
  },
  async letGo(id) {
    return (await run('readwrite', (s) => s.delete(id))).ok
  },
}

/** A grown-up's "start over" removes them all, unread. */
export async function clearHardThings(): Promise<boolean> {
  return (await run('readwrite', (s) => s.clear())).ok
}

/** Test mode's own box, in memory: a grown-up looking around never sees hers, and nothing is stored. */
export function memoryBox(): HardBox {
  let things: HardThing[] = []
  return {
    list: async () => [...things].sort(newestFirst),
    keep: async (text, now) => {
      const thing = { id: newId('h'), at: now.toISOString(), text }
      things.push(thing)
      return thing
    },
    letGo: async (id) => {
      things = things.filter((t) => t.id !== id)
      return true
    },
  }
}
