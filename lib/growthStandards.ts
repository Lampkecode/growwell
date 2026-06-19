import {
  WEIGHT_FOR_AGE,
  HEIGHT_FOR_AGE,
  BMI_FOR_AGE,
  LmsRow,
  LmsTable,
} from '../data/growthLms'
import { WHO_WEIGHT_FOR_AGE, WHO_HEIGHT_FOR_AGE, WHO_HEAD_CIRC_FOR_AGE } from '../data/whoLms'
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

// Inverse standard-normal CDF (probit) via Acklam's rational approximation.
// Input p in (0,1); returns the z-score with that lower-tail probability.
export function zForPercentile(p: number): number {
  if (p <= 0) return -Infinity
  if (p >= 1) return Infinity
  const a = [
    -3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2,
    1.38357751867269e2, -3.066479806614716e1, 2.506628277459239e0,
  ]
  const b = [
    -5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2,
    6.680131188771972e1, -1.328068155288572e1,
  ]
  const c = [
    -7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838e0,
    -2.549732539343734e0, 4.374664141464968e0, 2.938163982698783e0,
  ]
  const d = [
    7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996e0,
    3.754408661907416e0,
  ]
  const plow = 0.02425
  const phigh = 1 - plow
  if (p < plow) {
    const q = Math.sqrt(-2 * Math.log(p))
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    )
  }
  if (p <= phigh) {
    const q = p - 0.5
    const r = q * q
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    )
  }
  const q = Math.sqrt(-2 * Math.log(1 - p))
  return (
    -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  )
}

// CDC recommends the WHO growth standards for ages 0–24 months, then its own
// charts for 2–20 years. Weight- and height-for-age switch source at 24 months;
// BMI-for-age is CDC only (it isn't defined under 2). Keeping the same LMS shape
// means the z-score / percentile maths is identical for both sources.
const WHO_MAX_MONTHS = 24

type AgeMetric = 'weight' | 'height' | 'bmi' | 'headCirc'

function tableFor(metric: AgeMetric, months: number): LmsTable {
  if (metric === 'bmi') return BMI_FOR_AGE
  if (metric === 'headCirc') return WHO_HEAD_CIRC_FOR_AGE // WHO only (0–24 months)
  if (months < WHO_MAX_MONTHS) {
    return metric === 'weight' ? WHO_WEIGHT_FOR_AGE : WHO_HEIGHT_FOR_AGE
  }
  return metric === 'weight' ? WEIGHT_FOR_AGE : HEIGHT_FOR_AGE
}

// The reference measurement (native units: kg / cm / BMI) at a given age and
// percentile — the inverse of the percentile lookup, for drawing CDC curves.
export function referenceValue(
  metric: AgeMetric,
  sex: Sex,
  months: number,
  percentile: number
): number | null {
  if (metric === 'bmi' && months < 24) return null
  if (metric === 'headCirc' && months > WHO_MAX_MONTHS) return null // WHO head-circ ends at 24mo
  if (metric !== 'headCirc' && months > 240) return null
  const lms = lmsAt(tableFor(metric, months)[sex], months)
  if (!lms) return null
  const { L, M, S } = lms
  const z = zForPercentile(percentile / 100)
  if (!isFinite(z)) return null
  return L === 0 ? M * Math.exp(S * z) : M * Math.pow(1 + L * S * z, 1 / L)
}

// A typical healthy weight (the median) and an estimated healthy range (5th–95th
// percentile) for an age/sex, in kg — used as a gentle reference for goal-setting.
// Percentiles stay internal; only the weights are shown to the parent. A child
// steadily tracking their own healthy line needn't chase the middle.
export function suggestedHealthyWeight(
  months: number,
  sex: Sex
): { typical: number; low: number; high: number } | null {
  const typical = referenceValue('weight', sex, months, 50)
  const low = referenceValue('weight', sex, months, 5)
  const high = referenceValue('weight', sex, months, 95)
  if (typical == null || low == null || high == null) return null
  return { typical, low, high }
}

export function weightForAgePercentile(months: number, sex: Sex, kg: number) {
  return percentileFor(tableFor('weight', months), sex, months, kg)
}

export function heightForAgePercentile(months: number, sex: Sex, cm: number) {
  return percentileFor(tableFor('height', months), sex, months, cm)
}

// BMI-for-age is only defined for ages 2–20 (CDC).
export function bmiForAgePercentile(months: number, sex: Sex, bmiValue: number) {
  if (months < 24) return null
  return percentileFor(BMI_FOR_AGE, sex, months, bmiValue)
}

// Head-circumference-for-age (WHO) is defined for ages 0–24 months only.
export function headCircForAgePercentile(months: number, sex: Sex, cm: number) {
  if (months > WHO_MAX_MONTHS) return null
  const lms = lmsAt(WHO_HEAD_CIRC_FOR_AGE[sex], months)
  return lms ? zToPercentile(lmsZScore(cm, lms)) : null
}

export function classifyBmiPercentile(p: number): string {
  if (p < 5) return 'Underweight'
  if (p < 85) return 'Healthy weight'
  if (p < 95) return 'Overweight'
  return 'Obese'
}

// Adult BMI categories (WHO), used for ages 20+ where the age-percentile charts
// no longer apply. A general range only — BMI ignores muscle and body
// composition, so it's not a diagnosis.
export function classifyAdultBmi(bmiValue: number): string {
  if (bmiValue < 18.5) return 'Underweight'
  if (bmiValue < 25) return 'Healthy weight'
  if (bmiValue < 30) return 'Overweight'
  return 'Obese'
}

export function ordinal(p: number): string {
  const n = Math.round(p)
  const v = n % 100
  const s = ['th', 'st', 'nd', 'rd']
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`
}
