/**
 * Projects (Decision 106): something real she keeps coming back to, the way climbers work on a route.
 *
 * She writes a line after a go (what happened, and if she likes, what she'd change). A go earns nothing:
 * no stone, no badge, no count, and nothing notices how long it has been. Showing it to someone is an
 * ordinary brave thing with this project's id (one stone, like any other), and it never ends the project.
 * She can put one away at any time and pick it up again, with every word kept.
 */
import { MAX_ACTIVE_PROJECTS, MAX_GO_CHARS, MAX_PROJECT_CHARS, type BraveThing, type Project, type ProjectGo, type SaveData } from '../storage/schema'
import { newId } from './ids'

const clean = (s: string | undefined): string => (s ?? '').trim().replace(/\s+/g, ' ')

export function projectById(d: SaveData, id: string): Project | undefined {
  return d.projects.find((p) => p.id === id)
}

/** What she is working on, the one she touched last first. */
export function activeProjects(d: SaveData): Project[] {
  return byLastTouched(d.projects.filter((p) => !p.restingSince))
}

/** What she put away, the latest first. */
export function restingProjects(d: SaveData): Project[] {
  return d.projects.filter((p) => p.restingSince).sort((a, b) => (b.restingSince ?? '').localeCompare(a.restingSince ?? ''))
}

const touched = (p: Project): string => p.goes[p.goes.length - 1]?.at ?? p.createdAt

function byLastTouched(list: Project[]): Project[] {
  return list
    .map((p, i) => ({ p, i }))
    .sort((a, b) => touched(b.p).localeCompare(touched(a.p)) || b.i - a.i)
    .map((x) => x.p)
}

/** Room for one more (at most three at once, so the page stays a short list). */
export function canStartProject(d: SaveData): boolean {
  return d.projects.filter((p) => !p.restingSince).length < MAX_ACTIVE_PROJECTS
}

export function startProject(d: SaveData, text: string, now: Date): Project | null {
  const t = clean(text).slice(0, MAX_PROJECT_CHARS)
  if (!t || !canStartProject(d)) return null
  const p: Project = { id: newId('pr'), createdAt: now.toISOString(), text: t, goes: [] }
  d.projects.push(p)
  return p
}

/**
 * Write down a go. An empty line is no go; an empty "next" is left out. A project put away meanwhile (in
 * another tab) still takes it: her words are never dropped.
 */
export function addGo(d: SaveData, id: string, input: { happened: string; next?: string }, now: Date): ProjectGo | null {
  const p = projectById(d, id)
  const happened = clean(input.happened).slice(0, MAX_GO_CHARS)
  if (!p || !happened) return null
  const go: ProjectGo = { id: newId('g'), at: now.toISOString(), happened }
  const next = clean(input.next).slice(0, MAX_GO_CHARS)
  if (next) go.next = next
  p.goes.push(go)
  return go
}

export function putAway(d: SaveData, id: string, now: Date): void {
  const p = projectById(d, id)
  if (p && !p.restingSince) p.restingSince = now.toISOString()
}

/** Pick a put-away project up again. False when three are already on the go. */
export function pickUp(d: SaveData, id: string): boolean {
  const p = projectById(d, id)
  if (!p || !p.restingSince || !canStartProject(d)) return false
  delete p.restingSince
  return true
}

/** What she said she'd change, from her newest go (null when that go left it out: old ideas don't linger). */
export function nextToTry(p: Project): string | null {
  return p.goes[p.goes.length - 1]?.next ?? null
}

/** The plans to show it that are still waiting, and the times she did show it. */
export function showings(d: SaveData, id: string): { planned: BraveThing[]; done: BraveThing[] } {
  const mine = d.brave.filter((b) => b.projectId === id)
  return { planned: mine.filter((b) => b.status === 'planned'), done: mine.filter((b) => b.status === 'done') }
}

export type RopeMark = { kind: 'go'; at: string; go: ProjectGo } | { kind: 'shown'; at: string; brave: BraveThing }

/** Everything that happened on it, newest first: her goes and the times she showed it. */
export function ropeMarks(d: SaveData, p: Project): RopeMark[] {
  const marks: RopeMark[] = [
    ...p.goes.map((go): RopeMark => ({ kind: 'go', at: go.at, go })),
    ...showings(d, p.id).done.map((brave): RopeMark => ({ kind: 'shown', at: brave.doneAt ?? brave.createdAt, brave })),
  ]
  return marks
    .map((m, i) => ({ m, i }))
    .sort((a, b) => b.m.at.localeCompare(a.m.at) || b.i - a.i)
    .map((x) => x.m)
}
