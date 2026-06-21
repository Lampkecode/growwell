import AsyncStorage from '@react-native-async-storage/async-storage'
import { dateToString } from './utils'

// An optional, parent-set weight goal for a child. Stored per child (not
// day-keyed) so it persists until changed. Targets for a growing child should
// come from a paediatrician — the app only records and tracks one.

export interface WeightGoal {
  targetWeightKg: number
  startWeightKg: number // the child's weight when the goal was set (progress baseline)
  targetDate?: string // YYYY-MM-DD, optional
  createdAt: string // ISO timestamp
}

function key(childId: string): string {
  return `kidnutri_goal_${childId}`
}

export async function getGoal(childId: string): Promise<WeightGoal | null> {
  const raw = await AsyncStorage.getItem(key(childId))
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    if (typeof parsed?.targetWeightKg === 'number' && typeof parsed?.startWeightKg === 'number') {
      return parsed as WeightGoal
    }
    return null
  } catch {
    return null
  }
}

export async function setGoal(childId: string, goal: WeightGoal): Promise<void> {
  await AsyncStorage.setItem(key(childId), JSON.stringify(goal))
}

export async function clearGoal(childId: string): Promise<void> {
  await AsyncStorage.removeItem(key(childId))
}

// A weight measurement — only the fields the projection needs.
interface WeightPoint {
  date: string // YYYY-MM-DD
  weight_kg: number
}

export type GoalVerdict = 'on-track' | 'slow' | 'stalled' | 'reverse' | 'reached' | 'insufficient'

export interface GoalProjection {
  direction: 'lose' | 'gain'
  verdict: GoalVerdict
  ratePerWeekKg: number // signed recent trend (negative = losing)
  projectedKg: number | null // weight at the target date (dated goals)
  etaDate: string | null // YYYY-MM-DD they'd reach the target at this pace (undated goals, heading toward)
  tone: 'good' | 'warn' | 'bad' | 'neutral'
}

const MS_PER_DAY = 86_400_000
const MIN_SPAN_DAYS = 10 // need this much time between readings for a meaningful trend

function toneFor(v: GoalVerdict): GoalProjection['tone'] {
  if (v === 'on-track' || v === 'reached') return 'good'
  if (v === 'reverse') return 'bad'
  if (v === 'slow' || v === 'stalled') return 'warn'
  return 'neutral'
}

// Pure: where is the current weight trend heading relative to the goal? Reads the
// recent measurement trend (so "if this pattern continues…"), projects it, and
// classifies the result. Works with or without a target date. Direction-aware:
// a "lose" goal (target < start) and a "gain" goal are handled symmetrically.
// The UI turns this into neutral, paediatrician-framed copy — never alarmist.
export function goalProjection(
  goal: WeightGoal,
  measurements: WeightPoint[],
  currentWeightKg: number,
  now: Date = new Date()
): GoalProjection {
  const start = goal.startWeightKg
  const target = goal.targetWeightKg
  const direction: 'lose' | 'gain' = target <= start ? 'lose' : 'gain'
  const needDir = direction === 'lose' ? -1 : 1 // sign the weight must move to reach target
  const tol = Math.max(0.3, Math.abs(target - start) * 0.05)

  const base = (verdict: GoalVerdict, extra: Partial<GoalProjection> = {}): GoalProjection => ({
    direction,
    verdict,
    ratePerWeekKg: 0,
    projectedKg: null,
    etaDate: null,
    tone: toneFor(verdict),
    ...extra,
  })

  // Already at/past the target in the goal's direction.
  const reached = direction === 'lose' ? currentWeightKg <= target : currentWeightKg >= target
  if (reached) return base('reached')

  // Recent trend: the last few readings spanning enough time.
  const points = [...measurements]
    .filter((m) => typeof m.weight_kg === 'number')
    .sort((a, b) => a.date.localeCompare(b.date))
  if (points.length < 2) return base('insufficient')

  const window = points.slice(-3) // last up to 3 readings
  const pick = (() => {
    const earliest = window[0]
    const latest = window[window.length - 1]
    const span = (new Date(`${latest.date}T00:00:00`).getTime() - new Date(`${earliest.date}T00:00:00`).getTime()) / MS_PER_DAY
    if (span >= MIN_SPAN_DAYS) return { earliest, latest, span }
    // Widen to the full history if the recent window is too tight in time.
    const first = points[0]
    const last = points[points.length - 1]
    const fullSpan = (new Date(`${last.date}T00:00:00`).getTime() - new Date(`${first.date}T00:00:00`).getTime()) / MS_PER_DAY
    return { earliest: first, latest: last, span: fullSpan }
  })()
  if (pick.span < MIN_SPAN_DAYS) return base('insufficient')

  const deltaKg = pick.latest.weight_kg - pick.earliest.weight_kg
  const ratePerDay = deltaKg / pick.span
  const ratePerWeekKg = Math.round(ratePerDay * 7 * 100) / 100

  // Flat trend → not heading anywhere. Threshold scales a little with the goal size.
  const stallAbs = Math.max(0.1, Math.abs(target - start) * 0.03)
  if (Math.abs(deltaKg) < stallAbs) return base('stalled', { ratePerWeekKg })

  // Moving the wrong way (gaining while trying to lose, or vice-versa).
  if (Math.sign(deltaKg) !== needDir) return base('reverse', { ratePerWeekKg })

  // Heading toward the target. Project.
  if (goal.targetDate) {
    const daysLeft = (new Date(`${goal.targetDate}T00:00:00`).getTime() - now.getTime()) / MS_PER_DAY
    if (daysLeft > 0) {
      const projectedKg = Math.round((currentWeightKg + ratePerDay * daysLeft) * 10) / 10
      const reaches = direction === 'lose' ? projectedKg <= target + tol : projectedKg >= target - tol
      return base(reaches ? 'on-track' : 'slow', { ratePerWeekKg, projectedKg })
    }
    // Target date already passed but not reached — heading there, just late.
    return base('slow', { ratePerWeekKg, projectedKg: Math.round(currentWeightKg * 10) / 10 })
  }

  // Undated: estimate when they'd reach the target at this pace.
  const daysToTarget = (target - currentWeightKg) / ratePerDay // both signs align → positive
  const etaDate = dateToString(new Date(now.getTime() + daysToTarget * MS_PER_DAY))
  return base('on-track', { ratePerWeekKg, etaDate })
}
