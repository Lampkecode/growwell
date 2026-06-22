jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import { getSugarGrams, setSugarGrams, getWeeklySugar, TSP_GRAMS } from './sugar'

beforeEach(async () => {
  await AsyncStorage.clear()
})
afterEach(() => jest.useRealTimers())

describe('added-sugar tracking', () => {
  it('starts at zero', async () => {
    expect(await getSugarGrams('c1')).toBe(0)
  })

  it('round-trips a logged amount', async () => {
    await setSugarGrams('c1', 12)
    expect(await getSugarGrams('c1')).toBe(12)
  })

  it('rounds to whole grams', async () => {
    await setSugarGrams('c1', 4.6)
    expect(await getSugarGrams('c1')).toBe(5)
  })

  it('clamps negatives to zero', async () => {
    await setSugarGrams('c1', -3)
    expect(await getSugarGrams('c1')).toBe(0)
  })

  it('keeps children separate', async () => {
    await setSugarGrams('a', TSP_GRAMS)
    await setSugarGrams('b', TSP_GRAMS * 3)
    expect(await getSugarGrams('a')).toBe(4)
    expect(await getSugarGrams('b')).toBe(12)
  })
})

describe('getWeeklySugar', () => {
  const set = (date: string, grams: number) =>
    AsyncStorage.setItem(`kidnutri_sugar_a_${date}`, String(grams))

  it('returns 7 days oldest→newest, today last, and counts under-limit days', async () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-06-19T12:00:00'))
    await set('2026-06-13', 30) // over the 25g limit
    await set('2026-06-17', 10) // under
    // the other 5 days have no entry → 0 → under
    const wk = await getWeeklySugar('a', 25)
    expect(wk.days).toHaveLength(7)
    expect(wk.days[0].date).toBe('2026-06-13')
    expect(wk.days[6].date).toBe('2026-06-19')
    expect(wk.days[6].isToday).toBe(true)
    expect(wk.limit).toBe(25)
    expect(wk.days[0].under).toBe(false) // 30 > 25
    expect(wk.daysUnder).toBe(6) // all but 06-13
  })

  it('treats no limit as nothing under', async () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-06-19T12:00:00'))
    const wk = await getWeeklySugar('a', 0)
    expect(wk.daysUnder).toBe(0)
  })
})
