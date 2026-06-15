import { Child, Measurement } from '../types'
import { ageInMonths } from './nutrition'
import { bmi } from './utils'
import {
  weightForAgePercentile,
  bmiForAgePercentile,
  classifyBmiPercentile,
  ordinal,
} from './growthStandards'

// A measurement older than this (in days) means a weigh-in is worth a nudge.
export const WEIGH_IN_STALE_DAYS = 30
// How many percentile points of movement counts as a real trend (vs. noise).
const TREND_THRESHOLD = 3
// Don't nudge about unlogged food until the afternoon — first thing in the
// morning there's simply nothing logged yet, and flagging that is just nagging.
export const FOOD_NUDGE_AFTER_HOUR = 14

export type AlertSeverity = 'info' | 'warn'

export interface OverviewAlert {
  id: string
  childId: string
  childName: string
  message: string
  severity: AlertSeverity
}

export interface GrowthHighlight {
  childId: string
  name: string
  percentile: number
  trend: 'up' | 'down' | 'flat' | null
}

function latestMeasurement(c: Child): Measurement | null {
  if (c.measurements.length === 0) return null
  return c.measurements.reduce((a, b) => (a.date >= b.date ? a : b))
}

function daysSince(dateStr: string, now: Date): number {
  const d = new Date(`${dateStr}T00:00:00`)
  return Math.floor((now.getTime() - d.getTime()) / 86_400_000)
}

// Age in whole months at an arbitrary past date (mirrors ageInMonths, which is
// "now"-relative).
function monthsAt(birth: string, dateStr: string): number {
  const b = new Date(`${birth}T00:00:00`)
  const d = new Date(`${dateStr}T00:00:00`)
  return Math.max(0, (d.getFullYear() - b.getFullYear()) * 12 + (d.getMonth() - b.getMonth()))
}

// Prioritized "needs attention" items across all children. `unloggedChildIds`
// is the set of children with no food logged today (computed in the screen).
export function buildAlerts(
  children: Child[],
  unloggedChildIds: Set<string>,
  now: Date = new Date()
): OverviewAlert[] {
  const alerts: OverviewAlert[] = []

  for (const c of children) {
    if (unloggedChildIds.has(c.id) && now.getHours() >= FOOD_NUDGE_AFTER_HOUR) {
      alerts.push({
        id: `log-${c.id}`,
        childId: c.id,
        childName: c.name,
        message: `Log today's meals for ${c.name}`,
        severity: 'info',
      })
    }

    const last = latestMeasurement(c)
    if (last) {
      const days = daysSince(last.date, now)
      if (days > WEIGH_IN_STALE_DAYS) {
        alerts.push({
          id: `weigh-${c.id}`,
          childId: c.id,
          childName: c.name,
          message: `Time for ${c.name}'s monthly weigh-in`,
          severity: 'warn',
        })
      }
    }

    const months = ageInMonths(c.birth_date)
    if (c.height_cm != null && months >= 24) {
      const p = bmiForAgePercentile(months, c.sex, bmi(c.weight_kg, c.height_cm))
      if (p != null && (p >= 95 || p < 5)) {
        alerts.push({
          id: `bmi-${c.id}`,
          childId: c.id,
          childName: c.name,
          message: `${c.name}'s BMI is ${classifyBmiPercentile(p).toLowerCase()} (${ordinal(p)} pct) — worth a check`,
          severity: 'warn',
        })
      }
    }
  }

  // Warnings first, then informational nudges.
  return alerts.sort((a, b) =>
    a.severity === b.severity ? 0 : a.severity === 'warn' ? -1 : 1
  )
}

// Weight-for-age percentile per child, with a trend arrow derived from the two
// most recent measurements (is the child tracking up/down their own curve?).
export function buildGrowthHighlights(children: Child[]): GrowthHighlight[] {
  const out: GrowthHighlight[] = []

  for (const c of children) {
    const months = ageInMonths(c.birth_date)
    const percentile = weightForAgePercentile(months, c.sex, c.weight_kg)
    if (percentile == null) continue

    let trend: GrowthHighlight['trend'] = null
    if (c.measurements.length >= 2) {
      const sorted = [...c.measurements].sort((a, b) => a.date.localeCompare(b.date))
      const prev = sorted[sorted.length - 2]
      const last = sorted[sorted.length - 1]
      const prevP = weightForAgePercentile(monthsAt(c.birth_date, prev.date), c.sex, prev.weight_kg)
      const lastP = weightForAgePercentile(monthsAt(c.birth_date, last.date), c.sex, last.weight_kg)
      if (prevP != null && lastP != null) {
        const diff = lastP - prevP
        trend = Math.abs(diff) < TREND_THRESHOLD ? 'flat' : diff > 0 ? 'up' : 'down'
      }
    }

    out.push({ childId: c.id, name: c.name, percentile, trend })
  }

  return out
}
