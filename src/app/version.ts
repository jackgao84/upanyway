/**
 * The app's version, shown in parent mode so a grown-up can tell which build the iPad is running
 * (Decision 90): package.json's version, the commit it was built from, and the build date — all
 * filled in by vite.config.ts at build time ("dev" when they aren't, e.g. in unit tests).
 */
export interface AppVersion {
  version: string
  build: string
  /** YYYY-MM-DD (UTC), or '' when unknown. */
  built: string
}

export function appVersion(): AppVersion {
  return {
    version: import.meta.env.APP_VERSION ?? 'dev',
    build: import.meta.env.APP_BUILD ?? 'dev',
    built: import.meta.env.APP_BUILT ?? '',
  }
}

/** "Version 1.1.0 · build c65c177 · 2026-11-21". */
export function versionLine(v: AppVersion = appVersion()): string {
  return [`Version ${v.version}`, `build ${v.build}`, v.built].filter(Boolean).join(' · ')
}
