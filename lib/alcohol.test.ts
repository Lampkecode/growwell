jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  getDrinks,
  setDrinks,
  addDrink,
  removeDrink,
  clearWeek,
  totalDrinks,
  moderateWeekly,
  weekStart,
} from './alcohol'

beforeEach(async () => {
  await AsyncStorage.clear()
})

describe('weekly drink counter', () => {
  it('starts empty', async () => {
    expect(await getDrinks('a')).toEqual({ beer: 0, wine: 0, liquor: 0 })
    expect(totalDrinks(await getDrinks('a'))).toBe(0)
  })

  it('adds drinks by type and totals them', async () => {
    await addDrink('a', 'beer')
    await addDrink('a', 'beer')
    await addDrink('a', 'wine')
    const c = await getDrinks('a')
    expect(c).toEqual({ beer: 2, wine: 1, liquor: 0 })
    expect(totalDrinks(c)).toBe(3)
  })

  it('removes drinks but never goes below zero', async () => {
    await addDrink('a', 'liquor')
    await removeDrink('a', 'liquor')
    await removeDrink('a', 'liquor')
    expect((await getDrinks('a')).liquor).toBe(0)
  })

  it('clears the week', async () => {
    await addDrink('a', 'wine')
    await clearWeek('a')
    expect(await getDrinks('a')).toEqual({ beer: 0, wine: 0, liquor: 0 })
  })

  it('keeps children separate', async () => {
    await addDrink('a', 'beer')
    expect(totalDrinks(await getDrinks('b'))).toBe(0)
  })

  it('ignores malformed stored data', async () => {
    await AsyncStorage.setItem(`kidnutri_alcohol_a_${weekStart()}`, '{not json')
    expect(await getDrinks('a')).toEqual({ beer: 0, wine: 0, liquor: 0 })
  })

  it('clamps absurd values', async () => {
    await setDrinks('a', { beer: -5, wine: 999, liquor: 2.6 })
    const c = await getDrinks('a')
    expect(c.beer).toBe(0)
    expect(c.wine).toBe(99)
    expect(c.liquor).toBe(3)
  })

  it('uses a Monday-start week bucket', () => {
    expect(weekStart(new Date('2026-06-17T12:00:00'))).toBe('2026-06-15') // Wed → Mon the 15th
    expect(weekStart(new Date('2026-06-15T00:00:00'))).toBe('2026-06-15') // Mon → itself
    expect(weekStart(new Date('2026-06-21T23:00:00'))).toBe('2026-06-15') // Sun → prior Mon
  })

  it('moderate weekly reference is sex-specific', () => {
    expect(moderateWeekly('male')).toBe(14)
    expect(moderateWeekly('female')).toBe(7)
  })
})
