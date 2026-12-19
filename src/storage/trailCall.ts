/**
 * The trail call's sound (v6): one short recording of her hum or sung line, kept on this device only,
 * in IndexedDB (a recording is too big for the save in localStorage). It is never in a backup and never
 * leaves the device. The save records only that she made one (`trailCall.at`).
 *
 * The database is named with the app's prefix like every other key (the origin is shared with another
 * family app). Everything here fails quietly: no IndexedDB (a private window, an old browser) just means
 * no trail call to play.
 */

const DB = 'upanyway:sounds'
const STORE = 'sounds'
const CALL = 'trail-call'

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null)
      const req = indexedDB.open('upanyway:sounds', 1)
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE)
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
      req.onblocked = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
  return openDb().then(
    (db) =>
      new Promise<T | null>((resolve) => {
        if (!db) return resolve(null)
        try {
          const tx = db.transaction(STORE, mode)
          const req = fn(tx.objectStore(STORE))
          tx.oncomplete = () => {
            db.close()
            resolve((req.result as T) ?? null)
          }
          tx.onerror = tx.onabort = () => {
            db.close()
            resolve(null)
          }
        } catch {
          db.close()
          resolve(null)
        }
      }),
  )
}

/** Keep her one recording (there is only ever one: no retake). True when it was stored. */
export async function storeTrailCall(blob: Blob): Promise<boolean> {
  const ok = await run('readwrite', (s) => s.put(blob, CALL))
  return ok !== null
}

/** Her recording, or null when there is none on this device. */
export async function loadTrailCall(): Promise<Blob | null> {
  const v = await run<unknown>('readonly', (s) => s.get(CALL))
  return v instanceof Blob ? v : null
}

/** A grown-up's full reset removes it too. */
export async function clearTrailCall(): Promise<void> {
  await run('readwrite', (s) => s.delete(CALL))
}

export const TRAIL_CALL_DB = DB
