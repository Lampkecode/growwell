jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import { getFavorites, toggleFavorite } from './mealFavorites'

beforeEach(async () => {
  await AsyncStorage.clear()
})

describe('meal favorites', () => {
  it('defaults to empty', async () => {
    expect(await getFavorites('c1')).toEqual([])
  })

  it('toggles a meal on and off', async () => {
    expect(await toggleFavorite('c1', 'm1')).toEqual(['m1'])
    expect(await getFavorites('c1')).toEqual(['m1'])
    expect(await toggleFavorite('c1', 'm1')).toEqual([])
    expect(await getFavorites('c1')).toEqual([])
  })

  it('keeps favorites separate per child', async () => {
    await toggleFavorite('c1', 'm1')
    expect(await getFavorites('c2')).toEqual([])
  })
})
