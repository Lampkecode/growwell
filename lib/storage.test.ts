jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  addChild,
  getChildren,
  getChildById,
  addMeasurement,
  removeMeasurement,
  clearAllChildren,
} from './storage'

const baseInput = {
  name: 'Alex',
  birth_date: '2024-01-01',
  weight_kg: 10,
  sex: 'male' as const,
  activity_level: 'moderate' as const,
  allergens: [],
}

beforeAll(() => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date('2026-06-15T12:00:00'))
})
afterAll(() => jest.useRealTimers())
beforeEach(async () => {
  await AsyncStorage.clear()
})

describe('addChild', () => {
  it('seeds a measurement dated today from the starting weight', async () => {
    const c = await addChild(baseInput)
    expect(c.measurements).toHaveLength(1)
    expect(c.measurements[0]).toMatchObject({ date: '2026-06-15', weight_kg: 10 })
  })
})

describe('measurements', () => {
  it('appends and updates the current weight to the latest reading', async () => {
    const c = await addChild(baseInput)
    await addMeasurement(c.id, { date: '2026-06-20', weight_kg: 11.5 })
    const got = await getChildById(c.id)
    expect(got?.measurements).toHaveLength(2)
    expect(got?.weight_kg).toBe(11.5)
  })

  it('removing the latest measurement resyncs current weight', async () => {
    const c = await addChild(baseInput)
    await addMeasurement(c.id, { date: '2026-06-20', weight_kg: 11.5 })
    const before = await getChildById(c.id)
    const latestIndex = (before?.measurements.length ?? 1) - 1
    await removeMeasurement(c.id, latestIndex)
    const after = await getChildById(c.id)
    expect(after?.measurements).toHaveLength(1)
    expect(after?.weight_kg).toBe(10)
  })
})

describe('normalize', () => {
  it('backfills fields missing from older saved profiles', async () => {
    await AsyncStorage.setItem(
      'kidnutri_children',
      JSON.stringify([
        {
          id: 'x',
          parent_id: 'local',
          name: 'Old',
          birth_date: '2020-01-01',
          weight_kg: 15,
          created_at: '2025-01-01',
        },
      ])
    )
    const [c] = await getChildren()
    expect(c.sex).toBe('male')
    expect(c.activity_level).toBe('moderate')
    expect(c.allergens).toEqual([])
    expect(c.measurements).toEqual([])
  })
})

describe('resilience', () => {
  it('returns an empty list when stored data is corrupted', async () => {
    await AsyncStorage.setItem('kidnutri_children', 'not valid json{')
    expect(await getChildren()).toEqual([])
  })
})

describe('clearAllChildren', () => {
  it('removes every profile', async () => {
    await addChild(baseInput)
    await clearAllChildren()
    expect(await getChildren()).toEqual([])
  })
})
