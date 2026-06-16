jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  getIntake,
  addIntakeEntry,
  removeIntakeEntry,
  copyYesterdayIntake,
  clearIntake,
} from './intake'

beforeAll(() => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date('2026-06-15T12:00:00'))
})
afterAll(() => jest.useRealTimers())
beforeEach(async () => {
  await AsyncStorage.clear()
})

describe('intake log', () => {
  it('adds and merges servings of the same food', async () => {
    await addIntakeEntry('c1', 'banana', 1)
    await addIntakeEntry('c1', 'banana', 2)
    const entries = await getIntake('c1')
    expect(entries).toEqual([{ foodId: 'banana', servings: 3 }])
  })

  it('removes an entry when servings drop to zero', async () => {
    await addIntakeEntry('c1', 'milk', 1)
    await addIntakeEntry('c1', 'milk', -1)
    expect(await getIntake('c1')).toEqual([])
  })

  it('keeps logs separate per child', async () => {
    await addIntakeEntry('c1', 'apple', 1)
    expect(await getIntake('c2')).toEqual([])
  })

  it('removes a food entirely', async () => {
    await addIntakeEntry('c1', 'egg', 2)
    await removeIntakeEntry('c1', 'egg')
    expect(await getIntake('c1')).toEqual([])
  })

  it('clears the whole day', async () => {
    await addIntakeEntry('c1', 'egg', 2)
    await addIntakeEntry('c1', 'banana', 1)
    await clearIntake('c1')
    expect(await getIntake('c1')).toEqual([])
  })

  it('resets on a new day', async () => {
    await addIntakeEntry('c1', 'banana', 1)
    jest.setSystemTime(new Date('2026-06-16T12:00:00'))
    expect(await getIntake('c1')).toEqual([])
  })
})

describe('copyYesterdayIntake', () => {
  beforeEach(() => jest.setSystemTime(new Date('2026-06-15T12:00:00')))

  it("brings yesterday's foods into today and returns the count", async () => {
    // Log on the 14th, then advance to the 15th.
    jest.setSystemTime(new Date('2026-06-14T12:00:00'))
    await addIntakeEntry('c1', 'banana', 1)
    await addIntakeEntry('c1', 'oatmeal', 2)
    jest.setSystemTime(new Date('2026-06-15T12:00:00'))

    const count = await copyYesterdayIntake('c1')
    expect(count).toBe(2)
    expect(await getIntake('c1')).toEqual([
      { foodId: 'banana', servings: 1 },
      { foodId: 'oatmeal', servings: 2 },
    ])
  })

  it('merges with foods already logged today', async () => {
    jest.setSystemTime(new Date('2026-06-14T12:00:00'))
    await addIntakeEntry('c1', 'banana', 1)
    jest.setSystemTime(new Date('2026-06-15T12:00:00'))
    await addIntakeEntry('c1', 'banana', 1) // already had one today

    await copyYesterdayIntake('c1')
    expect(await getIntake('c1')).toEqual([{ foodId: 'banana', servings: 2 }])
  })

  it('returns 0 when there was nothing logged yesterday', async () => {
    expect(await copyYesterdayIntake('c1')).toBe(0)
    expect(await getIntake('c1')).toEqual([])
  })
})
