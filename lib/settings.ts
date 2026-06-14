import AsyncStorage from '@react-native-async-storage/async-storage'

export type WeightUnit = 'kg' | 'lbs'

export interface Settings {
  weightUnit: WeightUnit
  seenWelcome: boolean
}

const KEY = 'kidnutri_settings'
const DEFAULTS: Settings = { weightUnit: 'kg', seenWelcome: false }

export async function getSettings(): Promise<Settings> {
  const raw = await AsyncStorage.getItem(KEY)
  return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) } : DEFAULTS
}

export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await getSettings()), ...patch }
  await AsyncStorage.setItem(KEY, JSON.stringify(next))
  return next
}
