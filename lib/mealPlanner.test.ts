jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import { buildShoppingList, copyDay, getPlan, toggleFood, WeekPlan } from './mealPlanner'

describe('copyDay', () => {
  beforeEach(async () => {
    await AsyncStorage.clear()
  })

  it("copies a day's foods onto the targets, overwriting them", async () => {
    await toggleFood('c1', 0, 'Eggs')
    await toggleFood('c1', 0, 'Banana')
    await toggleFood('c1', 2, 'Old') // will be overwritten
    const plan = await copyDay('c1', 0, [1, 2])
    expect(plan[1]).toEqual(['Eggs', 'Banana'])
    expect(plan[2]).toEqual(['Eggs', 'Banana'])
    expect(plan[0]).toEqual(['Eggs', 'Banana']) // source unchanged
    expect(await getPlan('c1')).toEqual(plan) // persisted
  })

  it('never copies onto the source day', async () => {
    await toggleFood('c1', 0, 'Eggs')
    const plan = await copyDay('c1', 0, [0, 1])
    expect(plan[0]).toEqual(['Eggs'])
    expect(plan[1]).toEqual(['Eggs'])
  })
})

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
