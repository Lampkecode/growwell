import AsyncStorage from '@react-native-async-storage/async-storage'
import { dateToString } from './utils'

export interface IntakeEntry {
  foodId: string
  servings: number
}

// Logged foods per child per day. Keyed by date so it resets each day.
function key(childId: string, date: string): string {
  return `kidnutri_intake_${childId}_${date}`
}

export function today(): string {
  return dateToString(new Date())
}

export async function getIntake(childId: string): Promise<IntakeEntry[]> {
  const raw = await AsyncStorage.getItem(key(childId, today()))
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

async function save(childId: string, entries: IntakeEntry[]): Promise<void> {
  await AsyncStorage.setItem(key(childId, today()), JSON.stringify(entries))
}

// Adds servings of a food, merging with an existing entry for the same food.
export async function addIntakeEntry(
  childId: string,
  foodId: string,
  servings = 1
): Promise<void> {
  const entries = await getIntake(childId)
  const existing = entries.find((e) => e.foodId === foodId)
  if (existing) {
    existing.servings = Math.round((existing.servings + servings) * 10) / 10
  } else {
    entries.push({ foodId, servings })
  }
  await save(childId, entries.filter((e) => e.servings > 0))
}

export async function removeIntakeEntry(childId: string, foodId: string): Promise<void> {
  const entries = await getIntake(childId)
  await save(childId, entries.filter((e) => e.foodId !== foodId))
}
