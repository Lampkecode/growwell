import AsyncStorage from '@react-native-async-storage/async-storage'
import { dateToString } from './utils'
import { Sex } from '../types'

// A weekly standard-drink counter for adult profiles. Week-keyed (Monday start)
// so it resets on its own with no cleanup, like the day-keyed sugar tracker.
//
// One "standard drink" ≈ 14 g of pure alcohol — which is roughly a 12 oz beer, a
// 5 oz glass of wine, or a 1.5 oz shot of spirits — so adding one of each counts
// as one standard drink. This is awareness, not advice: the safest amount is none,
// and any reference shown is the U.S. Dietary Guidelines' *moderate* range, not a
// target to reach.

export type DrinkType = 'beer' | 'wine' | 'liquor'

export interface DrinkCounts {
  beer: number
  wine: number
  liquor: number
}

const ZERO: DrinkCounts = { beer: 0, wine: 0, liquor: 0 }

// Date string of the most recent Monday — the current week's bucket.
export function weekStart(d: Date = new Date()): string {
  const x = new Date(d)
  const daysSinceMonday = (x.getDay() + 6) % 7 // getDay: 0 Sun … 6 Sat
  x.setDate(x.getDate() - daysSinceMonday)
  return dateToString(x)
}

function key(childId: string): string {
  return `kidnutri_alcohol_${childId}_${weekStart()}`
}

function clampCount(n: unknown): number {
  return typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.min(99, Math.round(n)) : 0
}

export async function getDrinks(childId: string): Promise<DrinkCounts> {
  const raw = await AsyncStorage.getItem(key(childId))
  if (!raw) return { ...ZERO }
  try {
    const p = JSON.parse(raw)
    return { beer: clampCount(p?.beer), wine: clampCount(p?.wine), liquor: clampCount(p?.liquor) }
  } catch {
    return { ...ZERO }
  }
}

export async function setDrinks(childId: string, counts: DrinkCounts): Promise<void> {
  const safe: DrinkCounts = {
    beer: clampCount(counts.beer),
    wine: clampCount(counts.wine),
    liquor: clampCount(counts.liquor),
  }
  await AsyncStorage.setItem(key(childId), JSON.stringify(safe))
}

export async function addDrink(childId: string, type: DrinkType): Promise<DrinkCounts> {
  const counts = await getDrinks(childId)
  counts[type] = clampCount(counts[type] + 1)
  await setDrinks(childId, counts)
  return counts
}

export async function removeDrink(childId: string, type: DrinkType): Promise<DrinkCounts> {
  const counts = await getDrinks(childId)
  counts[type] = clampCount(counts[type] - 1)
  await setDrinks(childId, counts)
  return counts
}

export async function clearWeek(childId: string): Promise<void> {
  await AsyncStorage.removeItem(key(childId))
}

export function totalDrinks(counts: DrinkCounts): number {
  return counts.beer + counts.wine + counts.liquor
}

// The U.S. Dietary Guidelines describe *moderate* drinking as up to 1 drink/day
// for women and up to 2/day for men — shown here as a weekly reference, never a
// goal. (CDC flags heavier drinking at 8+/week for women, 15+/week for men.)
export function moderateWeekly(sex: Sex): number {
  return sex === 'male' ? 14 : 7
}
