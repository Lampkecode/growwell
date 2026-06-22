import AsyncStorage from '@react-native-async-storage/async-storage'
import { dateToString } from './utils'

// Grams of added sugar a parent logs per child per day. Day-keyed so it resets
// each day on its own, no cleanup needed. This is manual entry on purpose: the
// bundled USDA food database carries no sugar figures, so we track what the
// parent actually serves rather than inferring it. A teaspoon ≈ 4 g.
export const TSP_GRAMS = 4

function key(childId: string, date: string): string {
  return `kidnutri_sugar_${childId}_${date}`
}

export function today(): string {
  return dateToString(new Date())
}

export async function getSugarGrams(childId: string): Promise<number> {
  return getSugarForDate(childId, today())
}

// Grams logged on a specific day (YYYY-MM-DD) — used to build the weekly view.
export async function getSugarForDate(childId: string, date: string): Promise<number> {
  const raw = await AsyncStorage.getItem(key(childId, date))
  const n = raw ? parseFloat(raw) : 0
  return Number.isFinite(n) && n > 0 ? n : 0
}

export async function setSugarGrams(childId: string, grams: number): Promise<void> {
  await AsyncStorage.setItem(key(childId, today()), String(Math.max(0, Math.round(grams))))
}

export interface SugarDay {
  date: string // YYYY-MM-DD
  weekday: string // single-letter axis label
  grams: number
  under: boolean // kept at/under the daily limit
  isToday: boolean
}

export interface WeeklySugar {
  days: SugarDay[] // oldest → newest, exactly 7 entries
  daysUnder: number // how many of the 7 stayed under the limit
  limit: number
}

// A rolling 7-day view of added sugar against the daily limit — so a parent sees
// the week's pattern, not just today (mirrors getWeeklyWater). A day with no
// logged sugar counts as under.
export async function getWeeklySugar(childId: string, limit: number): Promise<WeeklySugar> {
  const t = today()
  const days: SugarDay[] = []
  let daysUnder = 0
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const date = dateToString(d)
    const grams = await getSugarForDate(childId, date)
    const under = limit > 0 && grams <= limit
    if (under) daysUnder++
    const weekday = new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'narrow' })
    days.push({ date, weekday, grams, under, isToday: date === t })
  }
  return { days, daysUnder, limit }
}
