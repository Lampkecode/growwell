jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)
jest.mock('expo-file-system/legacy', () => ({}))
jest.mock('expo-sharing', () => ({}))
jest.mock('expo-document-picker', () => ({}))

import { serializeBackup, parseBackup } from './backup'
import { Child } from '../types'
import { Settings } from './settings'

const settings: Settings = {
  weightUnit: 'lbs',
  heightUnit: 'in',
  sortBy: 'recent',
  seenWelcome: true,
  showHomeReminders: true,
  reminders: {
    water: false,
    waterTime: '10:00',
    vitaminD: false,
    vitaminDTime: '09:00',
    weighIn: false,
    mealtime: false,
    breakfastTime: '08:00',
    lunchTime: '12:00',
    dinnerTime: '18:00',
  },
}

const child: Child = {
  id: '1',
  parent_id: 'local',
  name: 'Noah',
  birth_date: '2020-06-10',
  weight_kg: 21,
  sex: 'male',
  activity_level: 'active',
  allergens: ['peanuts'],
  measurements: [{ date: '2026-06-10', weight_kg: 21 }],
  created_at: '2026-06-10',
}

describe('backup serialize/parse', () => {
  it('round-trips children and settings', () => {
    const json = serializeBackup([child], settings)
    const parsed = parseBackup(json)
    expect(parsed.children).toHaveLength(1)
    expect(parsed.children[0].name).toBe('Noah')
    expect(parsed.children[0].allergens).toEqual(['peanuts'])
    expect(parsed.settings.weightUnit).toBe('lbs')
  })

  it('backfills missing fields on imported (older) profiles', () => {
    const legacy = JSON.stringify({
      version: 1,
      children: [
        { id: 'x', parent_id: 'local', name: 'Old', birth_date: '2019-01-01', weight_kg: 18, created_at: '2025-01-01' },
      ],
    })
    const parsed = parseBackup(legacy)
    expect(parsed.children[0].sex).toBe('male')
    expect(parsed.children[0].allergens).toEqual([])
    expect(parsed.children[0].measurements).toEqual([])
  })

  it('rejects files that are not valid backups', () => {
    expect(() => parseBackup('not json{')).toThrow()
    expect(() => parseBackup('{"foo":1}')).toThrow(/not a valid/)
  })
})
