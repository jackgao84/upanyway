/**
 * The climb (#/climb/:id, #/climb/:id?night=1). Full-bleed canvas + HUD; everything that happens on
 * the rock lives in climb/play.ts (machinery in climb/stage.ts).
 *
 * Guards: an unknown pitch (or the lesson, which belongs to the first run) goes to camp; a pitch that
 * isn't open yet shows the trailhead card (map/trailhead.ts: exactly what opens it — model/unlocks.ts
 * lockReason — with Go to my cairn and two brave ideas) and a way back to camp; ?night=1 only once
 * night climbs are open (after the summit, or in test mode) — otherwise it is a day climb.
 */
import './climb/climb.css'
import { now, save } from '../app/context'
import { setClimbDebug } from '../debug'
import type { Screen } from '../app/router'
import { getLevel } from '../game/levels'
import { PITCH_IDS, type LevelId } from '../game/types'
import { isTrailClosed } from '../model/helpers'
import { isExtraOpen } from '../model/extras'
import { withScramble } from '../game/levels/scramble'
import { isNightOpen, lockReason, pitchNumber } from '../model/unlocks'
import './ask/ask.css'
import { trailClosedCard } from './ask/trailClosed'
import { CLIMB_COPY } from './climb/copy'
import { trailheadCard } from './map/trailhead'
import { ClimbPlay } from './climb/play'

export const climbScreen: Screen = (root, ctx) => {
  const id = ctx.params.id as LevelId
  const base = PITCH_IDS.includes(id as (typeof PITCH_IDS)[number]) ? getLevel(id) : undefined
  // The scramble line (v6): its extra holds are out once it has opened (by date or a grown-up).
  const level = base && isExtraOpen(save(), 'messyRoute', now()) ? withScramble(base) : base
  if (!level) {
    ctx.navigate('/camp', { replace: true })
    return
  }
  const d = save()
  const night = ctx.query.get('night') === '1' && isNightOpen(d)
  const hidden = night ? null : lockReason(d, level.id)
  if (hidden) {
    const p = trailheadCard({
      d,
      levelId: level.id,
      reason: hidden,
      now: now(),
      navigate: (path) => ctx.navigate(path, { replace: true }),
      closeLabel: CLIMB_COPY.locked.camp,
      onCloseTap: () => ctx.navigate('/camp', { replace: true }),
      dismissible: false,
    })
    // No climb behind the card, but tests (and a curious grown-up) can still tell which card it is.
    setClimbDebug({
      state: () => null,
      climberClient: () => null,
      maxDragPx: () => 0,
      worldToClient: () => null,
      levelId: () => level.id,
      pendingPrompt: () => 'locked',
    })
    return () => {
      setClimbDebug(null)
      p.close()
    }
  }
  // The moved trail (courage update): asked about at the camp desk before the climb is found again.
  if (!night && isTrailClosed(d, level.id)) {
    const card = trailClosedCard({
      pitchNumber: pitchNumber(level.id),
      onAsk: () => ctx.navigate(`/ask/desk?about=trail&from=${level.id}`, { replace: true }),
      onCamp: () => ctx.navigate('/camp', { replace: true }),
    })
    setClimbDebug({
      state: () => null,
      climberClient: () => null,
      maxDragPx: () => 0,
      worldToClient: () => null,
      levelId: () => level.id,
      pendingPrompt: () => 'moved',
    })
    return () => {
      setClimbDebug(null)
      card.close()
    }
  }
  const play = new ClimbPlay(root, { level, night, navigate: ctx.navigate })
  return () => play.destroy()
}
