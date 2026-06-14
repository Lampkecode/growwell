export function lbsToKg(lbs: number): number {
  return Math.round(lbs * 0.45359237 * 100) / 100
}

export function inchesToCm(inches: number): number {
  return Math.round(inches * 2.54 * 10) / 10
}

export function cmToInches(cm: number): number {
  return Math.round((cm / 2.54) * 10) / 10
}

export function kgToLbs(kg: number): number {
  return Math.round((kg / 0.45359237) * 10) / 10
}

// Formats a weight stored in kg into the parent's preferred display unit.
export function formatWeight(kg: number, unit: 'kg' | 'lbs'): string {
  return unit === 'lbs' ? `${kgToLbs(kg)} lbs` : `${kg} kg`
}

// Formats a height stored in cm into the parent's preferred display unit.
export function formatHeight(cm: number, unit: 'cm' | 'in'): string {
  return unit === 'in' ? `${cmToInches(cm)} in` : `${cm} cm`
}

// Body Mass Index (kg/m²), rounded to one decimal.
export function bmi(weightKg: number, heightCm: number): number {
  const m = heightCm / 100
  return Math.round((weightKg / (m * m)) * 10) / 10
}

export function dateToString(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// Reasonable bounds to catch obvious weight typos (in kilograms).
export const MIN_WEIGHT_KG = 0.5
export const MAX_WEIGHT_KG = 150

// Human-readable age from a birth Date, e.g. "3 months old", "5y 4m old".
export function describeAge(date: Date): string {
  const now = new Date()
  let months =
    (now.getFullYear() - date.getFullYear()) * 12 +
    (now.getMonth() - date.getMonth())
  if (months < 0) months = 0
  if (months < 1) return 'Newborn'
  if (months < 12) return `${months} month${months !== 1 ? 's' : ''} old`
  const years = Math.floor(months / 12)
  const rem = months % 12
  if (rem === 0) return `${years} year${years !== 1 ? 's' : ''} old`
  return `${years}y ${rem}m old`
}
