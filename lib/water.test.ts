jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import { getWaterCups, setWaterCups } from './water'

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
