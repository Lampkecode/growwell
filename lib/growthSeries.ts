import { Measurement } from '../types'
import { bmi, kgToLbs, cmToInches } from './utils'
import { WeightUnit, HeightUnit } from './settings'

export type GrowthMetric = 'weight' | 'height' | 'bmi' | 'headCirc'

export interface SeriesPoint {
  date: string // YYYY-MM-DD
  value: number
}

// Turns a child's measurements into a plottable series for one metric, in the
// parent's preferred units. Height and BMI need a recorded height, so
// measurements without one are skipped for those metrics.
export function buildGrowthSeries(
  measurements: Measurement[],
  metric: GrowthMetric,
  weightUnit: WeightUnit,
  heightUnit: HeightUnit
): SeriesPoint[] {
  const sorted = [...measurements].sort((a, b) => a.date.localeCompare(b.date))

  const points: SeriesPoint[] = []
  for (const m of sorted) {
    if (metric === 'weight') {
      points.push({
        date: m.date,
        value: weightUnit === 'lbs' ? kgToLbs(m.weight_kg) : m.weight_kg,
      })
    } else if (metric === 'headCirc') {
      if (m.head_cm != null) {
        points.push({
          date: m.date,
          value: heightUnit === 'in' ? cmToInches(m.head_cm) : m.head_cm,
        })
      }
    } else if (m.height_cm != null) {
      if (metric === 'height') {
        points.push({
          date: m.date,
          value: heightUnit === 'in' ? cmToInches(m.height_cm) : m.height_cm,
        })
      } else {
        points.push({ date: m.date, value: bmi(m.weight_kg, m.height_cm) })
      }
    }
  }
  return points
}

// Short unit suffix used in axis/tooltip/trend labels.
export function metricUnitLabel(
  metric: GrowthMetric,
  weightUnit: WeightUnit,
  heightUnit: HeightUnit
): string {
  if (metric === 'weight') return weightUnit === 'lbs' ? 'lbs' : 'kg'
  if (metric === 'height' || metric === 'headCirc') return heightUnit === 'in' ? 'in' : 'cm'
  return 'BMI'
}
