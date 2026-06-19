import { GrowthMetric, SeriesPoint } from './growthSeries'
import { referenceValue } from './growthStandards'
import { kgToLbs, cmToInches } from './utils'
import { WeightUnit, HeightUnit } from './settings'
import { Sex } from '../types'

// The CDC reference curves we draw behind a child's own line: the outer band
// (3rd–97th) plus the median, the way a paediatrician's chart shows them.
export const REFERENCE_PERCENTILES = [3, 50, 97] as const

export interface ReferenceBand {
  percentile: number
  points: SeriesPoint[]
}

function ms(iso: string): number {
  return new Date(`${iso}T00:00:00`).getTime()
}

function dateToIso(d: Date): string {
  return d.toISOString().slice(0, 10)
}

// Whole months between a birth date and an arbitrary date.
function monthsAtDate(birth: string, dateStr: string): number {
  const b = new Date(`${birth}T00:00:00`)
  const d = new Date(`${dateStr}T00:00:00`)
  const whole = (d.getFullYear() - b.getFullYear()) * 12 + (d.getMonth() - b.getMonth())
  return Math.max(0, whole)
}

// Builds smooth CDC percentile bands spanning the same date range as the child's
// measurements, in the parent's display units, so they overlay the plotted
// series. Returns [] when the metric has no reference for that age range (e.g.
// BMI under 2 years, or ages beyond the table) so the chart simply omits them.
export function buildReferenceBands(
  metric: GrowthMetric,
  sex: Sex,
  birthDate: string,
  dates: string[],
  weightUnit: WeightUnit,
  heightUnit: HeightUnit,
  samples = 16
): ReferenceBand[] {
  if (dates.length < 2) return []
  const sorted = [...dates].sort((a, b) => a.localeCompare(b))
  const t0 = ms(sorted[0])
  const t1 = ms(sorted[sorted.length - 1])
  if (t1 <= t0) return []

  // Even date samples across the measurement span.
  const sampleDates: string[] = []
  for (let i = 0; i < samples; i++) {
    sampleDates.push(dateToIso(new Date(t0 + ((t1 - t0) * i) / (samples - 1))))
  }

  const toDisplay = (native: number): number => {
    if (metric === 'weight') return weightUnit === 'lbs' ? kgToLbs(native) : native
    if (metric === 'height' || metric === 'headCirc') return heightUnit === 'in' ? cmToInches(native) : native
    return native // BMI is unitless
  }

  const bands: ReferenceBand[] = []
  for (const percentile of REFERENCE_PERCENTILES) {
    const points: SeriesPoint[] = []
    let defined = true
    for (const date of sampleDates) {
      const native = referenceValue(metric, sex, monthsAtDate(birthDate, date), percentile)
      if (native == null) {
        defined = false
        break
      }
      points.push({ date, value: Math.round(toDisplay(native) * 10) / 10 })
    }
    if (defined && points.length >= 2) bands.push({ percentile, points })
  }
  return bands
}
