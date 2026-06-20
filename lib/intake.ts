import AsyncStorage from '@react-native-async-storage/async-storage'
import { dateToString } from './utils'

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export const MEAL_SLOTS: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack']
export const MEAL_LABEL: Record<MealSlot, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snacks',
}
export const MEAL_EMOJI: Record<MealSlot, string> = {
  breakfast: '🌅',
  lunch: '🍽️',
  dinner: '🌙',
  snack: '🍎',
}

// Which meal a food logged "now" belongs to, by time of day. Imperfect (snacks
// happen any time) but a sensible default so foods organise themselves.
export function slotForHour(hour: number): MealSlot {
  if (hour < 11) return 'breakfast'
  if (hour < 15) return 'lunch'
  if (hour < 21) return 'dinner'
  return 'snack'
}

export interface IntakeEntry {
  foodId: string
  servings: number
  meal?: MealSlot // when the food was logged (by time of day); optional on old logs
}

// Group a day's entries by meal, in meal order, with a trailing bucket for any
// entries logged before meal slots existed.
export function groupByMeal(
  entries: IntakeEntry[]
): { slot: MealSlot | 'other'; entries: IntakeEntry[] }[] {
  const groups: { slot: MealSlot | 'other'; entries: IntakeEntry[] }[] = []
  for (const slot of MEAL_SLOTS) {
    const es = entries.filter((e) => e.meal === slot)
    if (es.length) groups.push({ slot, entries: es })
  }
  const other = entries.filter((e) => e.meal == null || !MEAL_SLOTS.includes(e.meal))
  if (other.length) groups.push({ slot: 'other', entries: other })
  return groups
}

// Logged foods per child per day. Keyed by date so it resets each day.
function key(childId: string, date: string): string {
  return `kidnutri_intake_${childId}_${date}`
}

export function today(): string {
  return dateToString(new Date())
}

export function yesterday(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return dateToString(d)
}

export async function getIntakeForDate(childId: string, date: string): Promise<IntakeEntry[]> {
  const raw = await AsyncStorage.getItem(key(childId, date))
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export async function getIntake(childId: string): Promise<IntakeEntry[]> {
  return getIntakeForDate(childId, today())
}

async function save(childId: string, entries: IntakeEntry[]): Promise<void> {
  await AsyncStorage.setItem(key(childId, today()), JSON.stringify(entries))
}

// Writes a whole day's entries at once (any date). Used for seeding history and
// available for a future "edit a past day" flow.
export async function setIntakeForDate(
  childId: string,
  date: string,
  entries: IntakeEntry[]
): Promise<void> {
  const clean = entries.filter((e) => e.servings > 0)
  if (clean.length === 0) {
    await AsyncStorage.removeItem(key(childId, date))
  } else {
    await AsyncStorage.setItem(key(childId, date), JSON.stringify(clean))
  }
}

// Every date the child has a food log for, newest first (YYYY-MM-DD).
export async function getLoggedDates(childId: string): Promise<string[]> {
  const prefix = key(childId, '')
  const keys = await AsyncStorage.getAllKeys()
  return keys
    .filter((k) => k.startsWith(prefix))
    .map((k) => k.slice(prefix.length))
    .sort((a, b) => b.localeCompare(a))
}

// Adds servings of a food, merging with an existing entry for the same food.
// Pass `meal` to stamp a specific slot (e.g. logging a whole breakfast meal);
// otherwise the slot is inferred from the time of day.
export async function addIntakeEntry(
  childId: string,
  foodId: string,
  servings = 1,
  meal?: MealSlot
): Promise<void> {
  const entries = await getIntake(childId)
  const existing = entries.find((e) => e.foodId === foodId)
  if (existing) {
    existing.servings = Math.round((existing.servings + servings) * 10) / 10
    if (meal) existing.meal = meal
  } else {
    entries.push({ foodId, servings, meal: meal ?? slotForHour(new Date().getHours()) })
  }
  await save(childId, entries.filter((e) => e.servings > 0))
}

export async function removeIntakeEntry(childId: string, foodId: string): Promise<void> {
  const entries = await getIntake(childId)
  await save(childId, entries.filter((e) => e.foodId !== foodId))
}

// Clears everything logged for the child today.
export async function clearIntake(childId: string): Promise<void> {
  await save(childId, [])
}

// Copies yesterday's logged foods into today, merging with anything already
// logged. Returns how many of yesterday's foods were brought over. A one-tap
// shortcut for the common case of a child eating the same things each day.
export async function copyYesterdayIntake(childId: string): Promise<number> {
  const prev = await getIntakeForDate(childId, yesterday())
  for (const e of prev) {
    await addIntakeEntry(childId, e.foodId, e.servings)
  }
  return prev.length
}
