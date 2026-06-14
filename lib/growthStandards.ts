import {
  WEIGHT_FOR_AGE,
  HEIGHT_FOR_AGE,
  BMI_FOR_AGE,
  LmsRow,
  LmsTable,
} from '../data/growthLms'
import { Sex } from '../types'

interface Lms {
  L: number
  M: number
  S: number
}

// Linearly interpolate the L, M, S parameters at a given age in months.
function lmsAt(rows: LmsRow[], months: number): Lms | null {
  if (rows.length === 0) return null
  const first = rows[0]
  if (months <= first[0]) return { L: first[1], M: first[2], S: first[3] }
  const last = rows[rows.length - 1]
  if (months >= last[0]) return { L: last[1], M: last[2], S: last[3] }
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] >= months) {
      const a = rows[i - 1]
      const b = rows[i]
      const t = (months - a[0]) / (b[0] - a[0])
      return {
        L: a[1] + t * (b[1] - a[1]),
        M: a[2] + t * (b[2] - a[2]),
        S: a[3] + t * (b[3] - a[3]),
      }
    }
  }
  return null
}

// Standardised score for a measurement against an LMS reference.
export function lmsZScore(value: number, { L, M, S }: Lms): number {
  return L === 0 ? Math.log(value / M) / S : (Math.pow(value / M, L) - 1) / (L * S)
}

function erf(x: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(x))
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t *
      Math.exp(-x * x)
  return x >= 0 ? y : -y
}

// Percentile (0–100, one decimal) from a z-score via the normal CDF.
export function zToPercentile(z: number): number {
  const cdf = 0.5 * (1 + erf(z / Math.SQRT2))
  return Math.round(Math.min(100, Math.max(0, cdf * 100)) * 10) / 10
}

function percentileFor(
  table: LmsTable,
  sex: Sex,
  months: number,
  value: number
): number | null {
  if (months > 240) return null
  const lms = lmsAt(table[sex], months)
  return lms ? zToPercentile(lmsZScore(value, lms)) : null
}

export function weightForAgePercentile(months: number, sex: Sex, kg: number) {
  return percentileFor(WEIGHT_FOR_AGE, sex, months, kg)
}

export function heightForAgePercentile(months: number, sex: Sex, cm: number) {
  return percentileFor(HEIGHT_FOR_AGE, sex, months, cm)
}

// BMI-for-age is only defined for ages 2–20 (CDC).
export function bmiForAgePercentile(months: number, sex: Sex, bmiValue: number) {
  if (months < 24) return null
  return percentileFor(BMI_FOR_AGE, sex, months, bmiValue)
}

export function classifyBmiPercentile(p: number): string {
  if (p < 5) return 'Underweight'
  if (p < 85) return 'Healthy weight'
  if (p < 95) return 'Overweight'
  return 'Obese'
}

export function ordinal(p: number): string {
  const n = Math.round(p)
  const v = n % 100
  const s = ['th', 'st', 'nd', 'rd']
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`
}
