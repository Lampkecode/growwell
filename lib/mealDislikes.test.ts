jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import { getDislikes, toggleDislike } from './mealDislikes'

beforeEach(async () => {
  await AsyncStorage.clear()
})

describe('meal dislikes', () => {
  it('defaults to empty', async () => {
    expect(await getDislikes('c1')).toEqual([])
  })

  it('toggles a meal on and off', async () => {
    expect(await toggleDislike('c1', 'm1')).toEqual(['m1'])
    expect(await getDislikes('c1')).toEqual(['m1'])
    expect(await toggleDislike('c1', 'm1')).toEqual([])
    expect(await getDislikes('c1')).toEqual([])
  })

  it('keeps dislikes separate per child', async () => {
    await toggleDislike('c1', 'm1')
    expect(await getDislikes('c2')).toEqual([])
  })
})
