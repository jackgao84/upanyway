/**
 * Updates (Decision 90): where an update may never reload the page, and the version parent mode shows.
 * The update journey itself (a real new deploy, foreground and launch checks, camp's button, no reload
 * mid-climb, saves and the other app's caches untouched) is e2e/update.spec.ts.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { busyRoute } from '../../src/app/sw-register'
import { appVersion, versionLine } from '../../src/app/version'

describe('no reload in the middle of a climb', () => {
  it('a climb, the finale and the first-run lesson are busy', () => {
    for (const hash of ['#/climb/p01', '#/climb/p16?night=1', '#/finale', '#/finale?night=1', '#/setup/lesson']) {
      expect(busyRoute(hash), hash).toBe(true)
    }
  })

  it('camp, the map, the cairn, the log and parent mode are safe moments', () => {
    for (const hash of ['', '#/', '#/camp', '#/map', '#/cairn', '#/log', '#/parent/data', '#/setup/hello', '#/climbing']) {
      expect(busyRoute(hash), hash).toBe(false)
    }
  })

  it('applying an update refuses on a busy route; camp no longer applies one on arrival', () => {
    const register = readFileSync(new URL('../../src/app/sw-register.ts', import.meta.url), 'utf8')
    expect(register).toMatch(/if \(busyRoute\(\)\) return false/)
    const camp = readFileSync(new URL('../../src/screens/camp.ts', import.meta.url), 'utf8')
    expect(camp).not.toMatch(/onUpdateReady\(\(\) => applyUpdateIfSafe\(\)\)/)
    expect(camp).toContain("update: 'New climbs have arrived!'")
  })
})

describe('the version parent mode shows', () => {
  it('reads "Version 1.1.0 · build c65c177 · 2026-11-21"', () => {
    expect(versionLine({ version: '1.1.0', build: 'c65c177', built: '2026-11-21' })).toBe('Version 1.1.0 · build c65c177 · 2026-11-21')
    expect(versionLine({ version: '1.1.0', build: 'local', built: '' })).toBe('Version 1.1.0 · build local')
  })

  it('falls back to "dev" outside a build', () => {
    expect(appVersion()).toEqual({ version: 'dev', build: 'dev', built: '' })
  })
})
