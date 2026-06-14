jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import { buildShoppingList, WeekPlan } from './mealPlanner'

describe('buildShoppingList', () => {
  it('de-duplicates foods across the week and sorts them', () => {
    const plan: WeekPlan = {
      0: ['Eggs', 'Banana'],
      1: ['Banana', 'Yogurt'],
      3: ['Apple', 'Eggs'],
    }
    expect(buildShoppingList(plan)).toEqual(['Apple', 'Banana', 'Eggs', 'Yogurt'])
  })

  it('returns an empty list for an empty plan', () => {
    expect(buildShoppingList({})).toEqual([])
  })
})
