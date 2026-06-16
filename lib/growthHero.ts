import type { Child } from '../types'
import type { CurveNode } from '../components/GrowthCurveHero'
import type { GrowthHighlight } from './overview'
import { weightForAgePercentile } from './growthStandards'
import { ageInMonths } from './nutrition'

// Shared "Growing well" hero model — used by both the Home banner and the
// dedicated growth overview page so they always tell the same story.

export function ordinalLabel(p: number): string {
  const n = Math.round(p)
  const v = n % 100
  const s = ['th', 'st', 'nd', 'rd']
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`
}

// "Mar 2026" — the reading's month, for a trajectory point's callout.
export function monthYear(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  })
}

export const TREND_WORD: Record<NonNullable<GrowthHighlight['trend']>, string> = {
  up: 'rising',
  down: 'easing',
  flat: 'steady',
}

// Percentile 0–100 → a 0.12–0.88 vertical band so dots never sit flush to the
// hero edges. The 50th (typical) lands dead-centre at 0.50.
export const band = (p: number) => 0.12 + (Math.min(99, Math.max(1, p)) / 100) * 0.76

export function monthsAtDate(birth: string, dateStr: string): number {
  const b = new Date(`${birth}T00:00:00`)
  const d = new Date(`${dateStr}T00:00:00`)
  return Math.max(0, (d.getFullYear() - b.getFullYear()) * 12 + (d.getMonth() - b.getMonth()))
}

// One child's real weight-for-age percentile plotted over their own measurement
// history — a true series (needs ≥2 plottable points). This is what the curve
// belongs to: an actual trajectory, not a sorted gesture.
export function trajectoryNodes(child: Child): CurveNode[] | null {
  const hist = [...child.measurements]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((m) => ({
      date: m.date,
      p: weightForAgePercentile(monthsAtDate(child.birth_date, m.date), child.sex, m.weight_kg),
    }))
    .filter((x): x is { date: string; p: number } => x.p != null)
  if (hist.length < 2) return null
  return hist.map((x, i) => ({
    x: i / (hist.length - 1),
    y: band(x.p),
    emphasis: i === hist.length - 1,
    topLabel: i === hist.length - 1 ? ordinalLabel(x.p) : undefined,
    calloutTitle: monthYear(x.date),
    calloutSubtitle: `${ordinalLabel(x.p)} percentile`,
    childId: child.id,
  }))
}

export interface HeroData {
  nodes: CurveNode[]
  connect: boolean
  referenceY?: number
  referenceLabel?: string
  caption: string
}

// Honest hero: a single child shows their actual trajectory over time; with
// several (or a single child without enough history) each child is a standing
// dot ordered by age, read against the dashed 50th-percentile line. No more
// always-rising line connecting unrelated siblings.
export function buildHero(
  children: Child[],
  highlightById: Map<string, GrowthHighlight>
): HeroData {
  const ref = { referenceY: band(50), referenceLabel: '50th' }

  if (children.length === 1) {
    const traj = trajectoryNodes(children[0])
    if (traj) {
      return {
        nodes: traj,
        connect: true,
        ...ref,
        caption: `${children[0].name}'s weight-for-age percentile over time. Tap a point for details.`,
      }
    }
  }

  const standing = children
    .map((c) => ({ c, p: weightForAgePercentile(ageInMonths(c.birth_date), c.sex, c.weight_kg) }))
    .filter((x): x is { c: Child; p: number } => x.p != null)
    .sort((a, b) => ageInMonths(a.c.birth_date) - ageInMonths(b.c.birth_date))

  const nodes = standing.map((x, i) => {
    const trend = highlightById.get(x.c.id)?.trend
    const trendWord = trend ? TREND_WORD[trend] : null
    return {
      x: standing.length === 1 ? 0.5 : i / (standing.length - 1),
      y: band(x.p),
      topLabel: ordinalLabel(x.p),
      bottomLabel: x.c.name,
      calloutTitle: x.c.name,
      calloutSubtitle: `${ordinalLabel(x.p)} percentile${trendWord ? ` · ${trendWord}` : ''}`,
      childId: x.c.id,
    }
  })

  const caption =
    standing.length <= 1
      ? `Where ${standing[0]?.c.name ?? 'your child'} sits on the weight-for-age scale. Tap for details.`
      : 'Each child placed by age vs the 50th (typical). Tap a child for details.'

  return { nodes, connect: false, ...ref, caption }
}
