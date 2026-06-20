jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  getWaterCups,
  setWaterCups,
  getWaterTarget,
  setWaterTarget,
  clearWaterTarget,
} from './water'

beforeEach(async () => {
  await AsyncStorage.clear()
})
afterEach(() => jest.useRealTimers())

function freeze(date: string) {
  jest.useFakeTimers()
  jest.setSystemTime(new Date(`${date}T12:00:00`))
}

describe('water tracker', () => {
  it('stores and reads cups for a child on a given day', async () => {
    freeze('2026-06-15')
    await setWaterCups('a', 3)
    expect(await getWaterCups('a')).toBe(3)
  })

  it('keeps counts separate per child', async () => {
    freeze('2026-06-15')
    await setWaterCups('a', 3)
    expect(await getWaterCups('b')).toBe(0)
  })

  it('resets to zero on a new day (counts are date-keyed)', async () => {
    freeze('2026-06-15')
    await setWaterCups('a', 5)
    freeze('2026-06-16')
    expect(await getWaterCups('a')).toBe(0)
  })

  it('never stores a negative count', async () => {
    freeze('2026-06-15')
    await setWaterCups('a', -4)
    expect(await getWaterCups('a')).toBe(0)
  })
})

describe('water target override', () => {
  it('returns null when no custom target is set', async () => {
    expect(await getWaterTarget('a')).toBeNull()
  })

  it('round-trips a custom target and keeps children separate', async () => {
    await setWaterTarget('a', 9)
    expect(await getWaterTarget('a')).toBe(9)
    expect(await getWaterTarget('b')).toBeNull()
  })

  it('clamps to at least one cup and rounds', async () => {
    await setWaterTarget('a', 0)
    expect(await getWaterTarget('a')).toBe(1)
    await setWaterTarget('a', 6.6)
    expect(await getWaterTarget('a')).toBe(7)
  })

  it('clears back to the age default', async () => {
    await setWaterTarget('a', 9)
    await clearWaterTarget('a')
    expect(await getWaterTarget('a')).toBeNull()
  })

  it('is not date-keyed — survives a new day', async () => {
    freeze('2026-06-15')
    await setWaterTarget('a', 8)
    freeze('2026-06-16')
    expect(await getWaterTarget('a')).toBe(8)
  })
})
