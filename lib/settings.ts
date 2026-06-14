import AsyncStorage from '@react-native-async-storage/async-storage'

export type WeightUnit = 'kg' | 'lbs'
export type SortBy = 'recent' | 'name' | 'age'

export interface Settings {
  weightUnit: WeightUnit
  sortBy: SortBy
  seenWelcome: boolean
}

const KEY = 'kidnutri_settings'
const DEFAULTS: Settings = { weightUnit: 'kg', sortBy: 'recent', seenWelcome: false }

export async function getSettings(): Promise<Settings> {
  const raw = await AsyncStorage.getItem(KEY)
  if (!raw) return DEFAULTS
  try {
    return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) }
  } catch {
    return DEFAULTS
  }
}

export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await getSettings()), ...patch }
  await AsyncStorage.setItem(KEY, JSON.stringify(next))
  return next
}
