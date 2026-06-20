jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  getIntake,
  getIntakeForDate,
  addIntakeEntry,
  removeIntakeEntry,
  copyYesterdayIntake,
  clearIntake,
  setIntakeForDate,
  getLoggedDates,
  slotForHour,
  groupByMeal,
} from './intake'

describe('meal slots', () => {
  it('maps the hour to a meal', () => {
    expect(slotForHour(8)).toBe('breakfast')
    expect(slotForHour(12)).toBe('lunch')
    expect(slotForHour(18)).toBe('dinner')
    expect(slotForHour(22)).toBe('snack')
  })
  it('groups entries by meal in order, with an "other" bucket for legacy entries', () => {
    const groups = groupByMeal([
      { foodId: 'a', servings: 1, meal: 'dinner' },
      { foodId: 'b', servings: 1, meal: 'breakfast' },
      { foodId: 'c', servings: 1 }, // no meal → other
    ])
    expect(groups.map((g) => g.slot)).toEqual(['breakfast', 'dinner', 'other'])
    expect(groups[0].entries[0].foodId).toBe('b')
  })
})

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
    expect(entries).toMatchObject([{ foodId: 'banana', servings: 3 }])
  })

  it('stamps an explicit meal slot when given one', async () => {
    await addIntakeEntry('c1', 'oatmeal', 1, 'breakfast')
    expect(await getIntake('c1')).toMatchObject([{ foodId: 'oatmeal', meal: 'breakfast' }])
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
    expect(await getIntake('c1')).toMatchObject([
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
    expect(await getIntake('c1')).toMatchObject([{ foodId: 'banana', servings: 2 }])
  })

  it('returns 0 when there was nothing logged yesterday', async () => {
    expect(await copyYesterdayIntake('c1')).toBe(0)
    expect(await getIntake('c1')).toEqual([])
  })
})

describe('setIntakeForDate / getLoggedDates', () => {
  it('writes a day and reads it back', async () => {
    await setIntakeForDate('c1', '2026-01-10', [{ foodId: 'banana', servings: 2 }])
    expect(await getIntakeForDate('c1', '2026-01-10')).toEqual([
      { foodId: 'banana', servings: 2 },
    ])
  })

  it('removes the day when given an empty list', async () => {
    await setIntakeForDate('c1', '2026-01-10', [{ foodId: 'banana', servings: 1 }])
    await setIntakeForDate('c1', '2026-01-10', [])
    expect(await getIntakeForDate('c1', '2026-01-10')).toEqual([])
    expect(await getLoggedDates('c1')).not.toContain('2026-01-10')
  })

  it('lists a child\'s logged dates newest first, isolated per child', async () => {
    await setIntakeForDate('c1', '2026-01-10', [{ foodId: 'egg', servings: 1 }])
    await setIntakeForDate('c1', '2026-03-02', [{ foodId: 'egg', servings: 1 }])
    await setIntakeForDate('c1', '2026-02-15', [{ foodId: 'egg', servings: 1 }])
    await setIntakeForDate('c2', '2026-05-01', [{ foodId: 'egg', servings: 1 }])

    expect(await getLoggedDates('c1')).toEqual(['2026-03-02', '2026-02-15', '2026-01-10'])
    expect(await getLoggedDates('c2')).toEqual(['2026-05-01'])
  })
})
