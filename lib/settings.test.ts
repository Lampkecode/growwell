jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import { getSettings, updateSettings } from './settings'

beforeEach(async () => {
  await AsyncStorage.clear()
})

describe('getSettings', () => {
  it('returns defaults when nothing is stored', async () => {
    const s = await getSettings()
    expect(s.weightUnit).toBe('lbs')
    expect(s.heightUnit).toBe('in')
    expect(s.sortBy).toBe('recent')
    expect(s.seenWelcome).toBe(false)
    expect(s.reminders.waterTime).toBe('10:00')
  })

  it('backfills missing fields (incl. nested reminders) from defaults', async () => {
    await AsyncStorage.setItem(
      'kidnutri_settings',
      JSON.stringify({ weightUnit: 'kg', reminders: { water: true } })
    )
    const s = await getSettings()
    expect(s.weightUnit).toBe('kg') // stored value wins
    expect(s.heightUnit).toBe('in') // default backfilled
    expect(s.reminders.water).toBe(true) // stored nested value wins
    expect(s.reminders.lunchTime).toBe('12:00') // default nested backfilled
  })

  it('falls back to defaults on corrupt JSON', async () => {
    await AsyncStorage.setItem('kidnutri_settings', 'not json{')
    const s = await getSettings()
    expect(s.weightUnit).toBe('lbs')
  })
})

describe('updateSettings', () => {
  it('merges a patch and persists it', async () => {
    const next = await updateSettings({ sortBy: 'name' })
    expect(next.sortBy).toBe('name')
    expect((await getSettings()).sortBy).toBe('name')
  })

  it('leaves untouched fields intact across updates', async () => {
    await updateSettings({ weightUnit: 'kg' })
    await updateSettings({ seenWelcome: true })
    const s = await getSettings()
    expect(s.weightUnit).toBe('kg')
    expect(s.seenWelcome).toBe(true)
  })
})
