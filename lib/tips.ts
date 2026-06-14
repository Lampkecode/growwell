import { TIP_BANDS } from '../data/tips'
import { ageInMonths } from './nutrition'

// Returns one tip appropriate for the child's age. Pass an index to pick a
// specific one; omit it for a random tip.
export function getTip(birthDate: string, index?: number): string {
  const months = ageInMonths(birthDate)
  const band =
    TIP_BANDS.find((b) => months >= b.minMonths && months <= b.maxMonths) ??
    TIP_BANDS[TIP_BANDS.length - 1]
  const i = index ?? Math.floor(Math.random() * band.tips.length)
  return band.tips[i % band.tips.length]
}
