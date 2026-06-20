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
