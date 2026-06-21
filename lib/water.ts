import AsyncStorage from '@react-native-async-storage/async-storage'
import { dateToString } from './utils'

// Tracks cups of water logged per child per day. Keyed by date so it naturally
// resets each day without any cleanup.
function key(childId: string, date: string): string {
  return `kidnutri_water_${childId}_${date}`
}

export function today(): string {
  return dateToString(new Date())
}

export async function getWaterCups(childId: string): Promise<number> {
  return getWaterForDate(childId, today())
}

// Cups logged on a specific day (YYYY-MM-DD) — used to build the weekly view.
export async function getWaterForDate(childId: string, date: string): Promise<number> {
  const raw = await AsyncStorage.getItem(key(childId, date))
  const n = raw ? parseInt(raw, 10) : 0
  return Number.isFinite(n) && n > 0 ? n : 0
}

export async function setWaterCups(childId: string, cups: number): Promise<void> {
  await AsyncStorage.setItem(key(childId, today()), String(Math.max(0, cups)))
}

// Optional per-child daily cup goal that overrides the age-based default. Stored
// once per child (not per day). Null means "use the age default".
function targetKey(childId: string): string {
  return `kidnutri_water_target_${childId}`
}

export async function getWaterTarget(childId: string): Promise<number | null> {
  const raw = await AsyncStorage.getItem(targetKey(childId))
  if (raw == null) return null
  const n = parseInt(raw, 10)
  return Number.isFinite(n) && n > 0 ? n : null
}

export async function setWaterTarget(childId: string, cups: number): Promise<void> {
  await AsyncStorage.setItem(targetKey(childId), String(Math.max(1, Math.round(cups))))
}

export async function clearWaterTarget(childId: string): Promise<void> {
  await AsyncStorage.removeItem(targetKey(childId))
}

// Current run of consecutive days that hit the goal, ending today (or yesterday
// if today isn't complete yet — an unfinished today never breaks the streak).
// Capped look-back so it never scans unbounded history.
export async function getWaterStreak(
  childId: string,
  target: number,
  now: Date = new Date()
): Promise<number> {
  if (target <= 0) return 0
  let streak = 0
  for (let i = 0; i < 180; i++) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const met = (await getWaterForDate(childId, dateToString(d))) >= target
    if (met) streak++
    else if (i === 0) continue // today not done yet — look back from yesterday
    else break
  }
  return streak
}

// Longest run of consecutive goal-met days within the capped look-back window —
// a personal best to play against the current streak.
export async function getWaterBestStreak(
  childId: string,
  target: number,
  now: Date = new Date()
): Promise<number> {
  if (target <= 0) return 0
  let best = 0
  let run = 0
  for (let i = 0; i < 180; i++) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const met = (await getWaterForDate(childId, dateToString(d))) >= target
    if (met) {
      run++
      if (run > best) best = run
    } else {
      run = 0
    }
  }
  return best
}

export interface WaterDay {
  date: string // YYYY-MM-DD
  weekday: string // single-letter axis label
  cups: number
  met: boolean // hit the goal that day
  isToday: boolean
}

export interface WeeklyWater {
  days: WaterDay[] // oldest → newest, exactly 7 entries
  daysMet: number // how many of the 7 reached the goal
  target: number // the goal these days are measured against
}

// A rolling 7-day view of water (6 days ago → today), so progress reads as a
// habit, not just a single day. The goal is the caller's effective target.
export async function getWeeklyWater(childId: string, target: number): Promise<WeeklyWater> {
  const t = today()
  const days: WaterDay[] = []
  let daysMet = 0
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const date = dateToString(d)
    const cups = await getWaterForDate(childId, date)
    const met = target > 0 && cups >= target
    if (met) daysMet++
    const weekday = new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'narrow' })
    days.push({ date, weekday, cups, met, isToday: date === t })
  }
  return { days, daysMet, target }
}
