jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  getWaterCups,
  setWaterCups,
  getWaterForDate,
  getWeeklyWater,
  getWaterStreak,
  getWaterBestStreak,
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

describe('getWaterStreak', () => {
  const set = (date: string, cups: number) =>
    AsyncStorage.setItem(`kidnutri_water_a_${date}`, String(cups))
  const now = new Date('2026-06-19T09:00:00')

  it('is zero with no history', async () => {
    expect(await getWaterStreak('a', 5, now)).toBe(0)
  })

  it('counts consecutive met days ending today', async () => {
    await set('2026-06-19', 6) // met (today)
    await set('2026-06-18', 5) // met
    await set('2026-06-17', 2) // miss → breaks
    await set('2026-06-16', 9)
    expect(await getWaterStreak('a', 5, now)).toBe(2)
  })

  it("doesn't break the streak when today isn't complete yet", async () => {
    await set('2026-06-19', 0) // today incomplete
    await set('2026-06-18', 6) // met
    await set('2026-06-17', 5) // met
    await set('2026-06-16', 1) // miss
    expect(await getWaterStreak('a', 5, now)).toBe(2)
  })

  it('is zero when neither today nor yesterday met the goal', async () => {
    await set('2026-06-19', 1)
    await set('2026-06-18', 2)
    expect(await getWaterStreak('a', 5, now)).toBe(0)
  })
})

describe('getWaterBestStreak', () => {
  const set = (date: string, cups: number) =>
    AsyncStorage.setItem(`kidnutri_water_a_${date}`, String(cups))
  const now = new Date('2026-06-19T09:00:00')

  it('is zero with no history', async () => {
    expect(await getWaterBestStreak('a', 5, now)).toBe(0)
  })

  it('finds the longest met-run even if the current streak is shorter', async () => {
    await set('2026-06-19', 0) // today incomplete
    await set('2026-06-18', 1) // miss → current streak 0
    await set('2026-06-17', 6) // run of 3: 15–17
    await set('2026-06-16', 7)
    await set('2026-06-15', 5)
    await set('2026-06-14', 1) // break
    await set('2026-06-13', 6) // run of 1
    expect(await getWaterStreak('a', 5, now)).toBe(0)
    expect(await getWaterBestStreak('a', 5, now)).toBe(3)
  })
})

describe('getWeeklyWater', () => {
  it('returns 7 days oldest→newest with today last and counts goal-met days', async () => {
    // Seed cups on two of the last 7 days; goal is 5 cups.
    freeze('2026-06-13')
    await setWaterCups('a', 6) // meets goal
    freeze('2026-06-17')
    await setWaterCups('a', 3) // below goal (today)
    freeze('2026-06-19') // "now" — week is 06-13 … 06-19
    const wk = await getWeeklyWater('a', 5)
    expect(wk.days).toHaveLength(7)
    expect(wk.days[0].date).toBe('2026-06-13')
    expect(wk.days[6].date).toBe('2026-06-19')
    expect(wk.days[6].isToday).toBe(true)
    expect(wk.target).toBe(5)
    expect(wk.daysMet).toBe(1) // only 06-13 hit the goal
    expect(wk.days[0].met).toBe(true)
    expect(wk.days[4].cups).toBe(3) // 06-17
    expect(wk.days[4].met).toBe(false)
  })
})
