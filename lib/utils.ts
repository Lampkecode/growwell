export function lbsToKg(lbs: number): number {
  return Math.round(lbs * 0.45359237 * 100) / 100
}

export function dateToString(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
