import { Measurement, Sex } from '../types'
import { GrowthMetric, SeriesPoint } from './growthSeries'
import { bmi } from './utils'
import {
  weightForAgePercentile,
  heightForAgePercentile,
  bmiForAgePercentile,
  headCircForAgePercentile,
  ordinal,
} from './growthStandards'

// Turns the percentile data into a plain-language sentence so a parent
// understands what the chart means, not just a number. Factual + gentle — never
// diagnostic (the screen still carries the "talk to your paediatrician" note).

// Percentile points of movement within which we call a trend "steady".
const STEADY_BAND = 7

const METRIC_NOUN: Record<GrowthMetric, string> = {
  weight: 'Weight',
  height: 'Height',
  bmi: 'BMI',
  headCirc: 'Head size',
}

function monthsAtDate(birth: string, dateStr: string): number {
  const b = new Date(`${birth}T00:00:00`)
  const d = new Date(`${dateStr}T00:00:00`)
  const whole = (d.getFullYear() - b.getFullYear()) * 12 + (d.getMonth() - b.getMonth())
  return Math.max(0, whole)
}

function percentileAt(
  metric: GrowthMetric,
  sex: Sex,
  birth: string,
  m: Measurement
): number | null {
  const months = monthsAtDate(birth, m.date)
  if (metric === 'weight') return weightForAgePercentile(months, sex, m.weight_kg)
  if (metric === 'headCirc') {
    return m.head_cm != null ? headCircForAgePercentile(months, sex, m.head_cm) : null
  }
  if (metric === 'height') {
    return m.height_cm != null ? heightForAgePercentile(months, sex, m.height_cm) : null
  }
  return m.height_cm != null
    ? bmiForAgePercentile(months, sex, bmi(m.weight_kg, m.height_cm))
    : null
}

// A one-sentence read of the selected metric's percentile trend, or null when
// there isn't enough data (e.g. BMI under 2, or no qualifying measurements).
export function describeGrowthTrend(
  metric: GrowthMetric,
  sex: Sex,
  birthDate: string,
  measurements: Measurement[]
): string | null {
  const pts = [...measurements]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((m) => percentileAt(metric, sex, birthDate, m))
    .filter((p): p is number => p != null)

  if (pts.length === 0) return null

  const noun = METRIC_NOUN[metric]
  const last = pts[pts.length - 1]
  if (pts.length === 1) {
    return `${noun} is currently around the ${ordinal(last)} percentile.`
  }

  const first = pts[0]
  const diff = last - first
  if (Math.abs(diff) <= STEADY_BAND) {
    return `${noun} is tracking steadily around the ${ordinal(last)} percentile — staying on a consistent curve is what matters most.`
  }
  if (diff > 0) {
    return `${noun} has climbed from the ${ordinal(first)} to the ${ordinal(last)} percentile.`
  }
  return `${noun} has eased from the ${ordinal(first)} to the ${ordinal(last)} percentile.`
}

// A plain trend read from the raw values (in display units) — used for adults,
// where the age-percentile charts no longer apply. Steady is within ~2% of the
// latest value, so it adapts across weight / height / BMI without a fixed band.
export function describeValueTrend(
  metric: GrowthMetric,
  points: SeriesPoint[],
  unit: string
): string | null {
  if (points.length === 0) return null
  const noun = METRIC_NOUN[metric]
  const round1 = (n: number) => Math.round(n * 10) / 10
  const last = round1(points[points.length - 1].value)
  if (points.length === 1) return `${noun} is ${last} ${unit}.`
  const first = points[0].value
  const diff = round1(last - first)
  const rel = first !== 0 ? Math.abs(diff) / first : 0
  if (diff === 0 || rel < 0.02) {
    return `${noun} has held steady around ${last} ${unit}.`
  }
  return `${noun} has ${diff > 0 ? 'risen' : 'eased'} ${Math.abs(diff)} ${unit} (now ${last} ${unit}).`
}
