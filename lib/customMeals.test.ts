jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  buildCustomMeal,
  isCustomMeal,
  getCustomMeals,
  addCustomMeal,
  removeCustomMeal,
} from './customMeals'

beforeEach(async () => {
  await AsyncStorage.clear()
})

describe('buildCustomMeal', () => {
  it('shapes input into a template that always shows (age 0–999, no allergens)', () => {
    const m = buildCustomMeal({
      name: '  Snack plate ',
      time: 'snack',
      items: [
        { foodId: 'apple', servings: 1 },
        { foodId: 'cheddar', servings: 0 }, // dropped
      ],
    })
    expect(isCustomMeal(m.id)).toBe(true)
    expect(m.name).toBe('Snack plate')
    expect(m.minAgeMonths).toBe(0)
    expect(m.maxAgeMonths).toBe(999)
    expect(m.avoidAllergens).toEqual([])
    expect(m.items).toEqual([{ foodId: 'apple', servings: 1 }])
  })
})

describe('custom meals storage', () => {
  it('adds, reads back, and removes per child', async () => {
    const m = await addCustomMeal('c1', {
      name: 'Eggy toast',
      time: 'breakfast',
      items: [{ foodId: 'egg', servings: 2 }],
    })
    expect((await getCustomMeals('c1')).map((x) => x.id)).toEqual([m.id])
    expect(await getCustomMeals('c2')).toEqual([]) // isolated
    await removeCustomMeal('c1', m.id)
    expect(await getCustomMeals('c1')).toEqual([])
  })
})
