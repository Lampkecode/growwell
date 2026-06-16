jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import { getSugarGrams, setSugarGrams, TSP_GRAMS } from './sugar'

beforeEach(async () => {
  await AsyncStorage.clear()
})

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
