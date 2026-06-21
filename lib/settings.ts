import AsyncStorage from '@react-native-async-storage/async-storage'
import { ActivityLevel } from '../types'

export type WeightUnit = 'kg' | 'lbs'
export type HeightUnit = 'cm' | 'in'
export type SortBy = 'recent' | 'name' | 'age'

export interface ReminderSettings {
  paused: boolean // master switch — silences all reminders, keeping the toggles
  water: boolean
  waterTime: string // 'HH:MM'
  waterTopUp: boolean // afternoon water nudge
  waterTopUpTime: string // 'HH:MM'
  vitaminD: boolean
  vitaminDTime: string // 'HH:MM'
  weighIn: boolean
  mealtime: boolean
  breakfastTime: string // 'HH:MM'
  lunchTime: string // 'HH:MM'
  dinnerTime: string // 'HH:MM'
  windDown: boolean // evening wind-down / added-sugar check
  windDownTime: string // 'HH:MM'
  weeklyReview: boolean // Sunday-evening "review your week" nudge
}

export interface Settings {
  weightUnit: WeightUnit
  heightUnit: HeightUnit
  sortBy: SortBy
  defaultActivity: ActivityLevel // starting activity level when adding a profile
  seenWelcome: boolean
  showHomeReminders: boolean
  reminders: ReminderSettings
}

const KEY = 'kidnutri_settings'
const DEFAULTS: Settings = {
  weightUnit: 'lbs',
  heightUnit: 'in',
  sortBy: 'recent',
  defaultActivity: 'moderate',
  seenWelcome: false,
  showHomeReminders: true,
  reminders: {
    paused: false,
    water: false,
    waterTime: '10:00',
    waterTopUp: false,
    waterTopUpTime: '15:00',
    vitaminD: false,
    vitaminDTime: '09:00',
    weighIn: false,
    mealtime: false,
    breakfastTime: '08:00',
    lunchTime: '12:00',
    dinnerTime: '18:00',
    windDown: false,
    windDownTime: '19:30',
    weeklyReview: false,
  },
}

export async function getSettings(): Promise<Settings> {
  const raw = await AsyncStorage.getItem(KEY)
  if (!raw) return DEFAULTS
  try {
    const parsed = JSON.parse(raw) as Partial<Settings>
    return {
      ...DEFAULTS,
      ...parsed,
      reminders: { ...DEFAULTS.reminders, ...(parsed.reminders ?? {}) },
    }
  } catch {
    return DEFAULTS
  }
}

export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await getSettings()), ...patch }
  await AsyncStorage.setItem(KEY, JSON.stringify(next))
  return next
}
