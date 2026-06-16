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
  const raw = await AsyncStorage.getItem(key(childId, today()))
  const n = raw ? parseFloat(raw) : 0
  return Number.isFinite(n) && n > 0 ? n : 0
}

export async function setSugarGrams(childId: string, grams: number): Promise<void> {
  await AsyncStorage.setItem(key(childId, today()), String(Math.max(0, Math.round(grams))))
}
