jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import { getRecentFoods, pushRecentFood } from './recentFoods'

const CHILD = 'child-1'

beforeEach(async () => {
  await AsyncStorage.clear()
})

describe('pushRecentFood', () => {
  it('starts empty', async () => {
    expect(await getRecentFoods(CHILD)).toEqual([])
  })

  it('moves a repeated food to the front and dedupes', async () => {
    await pushRecentFood(CHILD, 'banana')
    await pushRecentFood(CHILD, 'oatmeal')
    const list = await pushRecentFood(CHILD, 'banana')
    expect(list).toEqual(['banana', 'oatmeal'])
  })

  it('caps the list at 8 most-recent foods', async () => {
    for (const f of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']) {
      await pushRecentFood(CHILD, f)
    }
    const list = await getRecentFoods(CHILD)
    expect(list).toHaveLength(8)
    expect(list[0]).toBe('i') // newest first
    expect(list).not.toContain('a') // oldest dropped
  })
})
