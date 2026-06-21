import { TIP_BANDS } from '../data/tips'
import { ageInMonths } from './nutrition'
import { dayOfYear } from './dayOfYear'

// The full list of tips for the age band — for a "see all tips" browse view.
export function getTips(birthDate: string): string[] {
  const months = ageInMonths(birthDate)
  const band =
    TIP_BANDS.find((b) => months >= b.minMonths && months <= b.maxMonths) ??
    TIP_BANDS[TIP_BANDS.length - 1]
  return band.tips
}

// Returns one tip appropriate for the age. Pass an index to pick a specific one;
// omit it for the tip of the day — deterministic within a calendar day, rotating
// daily through the band so it feels fresh without being random on every render.
export function getTip(birthDate: string, index?: number, now: Date = new Date()): string {
  const months = ageInMonths(birthDate)
  const band =
    TIP_BANDS.find((b) => months >= b.minMonths && months <= b.maxMonths) ??
    TIP_BANDS[TIP_BANDS.length - 1]
  const i = index ?? dayOfYear(now)
  return band.tips[((i % band.tips.length) + band.tips.length) % band.tips.length]
}
