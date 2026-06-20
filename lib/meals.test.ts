jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import { getMealPlan, logMeal } from './meals'
import { getIntake } from './intake'
import { MealTemplate } from '../data/mealTemplates'

beforeAll(() => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date('2026-06-15T12:00:00'))
})
afterAll(() => jest.useRealTimers())

describe('logMeal', () => {
  beforeEach(async () => {
    await AsyncStorage.clear()
  })

  const meal: MealTemplate = {
    id: 'm',
    name: 'Test meal',
    time: 'breakfast',
    minAgeMonths: 0,
    maxAgeMonths: 999,
    avoidAllergens: [],
    items: [
      { foodId: 'egg', servings: 2 },
      { foodId: 'oatmeal', servings: 1 },
    ],
  }

  it('logs each item stamped with the meal slot', async () => {
    await logMeal('c1', meal)
    expect(await getIntake('c1')).toMatchObject([
      { foodId: 'egg', servings: 2, meal: 'breakfast' },
      { foodId: 'oatmeal', servings: 1, meal: 'breakfast' },
    ])
  })

  it('scales servings by the multiplier', async () => {
    await logMeal('c1', meal, 1.5)
    expect(await getIntake('c1')).toMatchObject([
      { foodId: 'egg', servings: 3 }, // 2 × 1.5
      { foodId: 'oatmeal', servings: 1.5 },
    ])
  })
})

describe('getMealPlan', () => {
  it('returns an age-appropriate plan with intro copy and meals', () => {
    const plan = getMealPlan('2021-06-10') // 5 years
    expect(typeof plan.intro).toBe('string')
    expect(plan.intro.length).toBeGreaterThan(0)
    expect(Array.isArray(plan.meals)).toBe(true)
    expect(plan.meals.length).toBeGreaterThan(0)
  })

  it('is deterministic for the same age', () => {
    expect(getMealPlan('2021-06-10')).toEqual(getMealPlan('2021-06-10'))
  })

  it('falls back to the last plan for ages beyond the table', () => {
    expect(getMealPlan('2005-06-10')).toBeDefined() // ~21 years
  })

  it('selects different bands for an infant vs a school-age child', () => {
    const infant = getMealPlan('2026-03-10') // 3 months
    const child = getMealPlan('2018-06-10') // 8 years
    expect(infant.minMonths).not.toBe(child.minMonths)
  })
})
