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
  const raw = await AsyncStorage.getItem(key(childId, today()))
  const n = raw ? parseInt(raw, 10) : 0
  return Number.isFinite(n) && n > 0 ? n : 0
}

export async function setWaterCups(childId: string, cups: number): Promise<void> {
  await AsyncStorage.setItem(key(childId, today()), String(Math.max(0, cups)))
}
