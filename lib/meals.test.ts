jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import { getMealPlan } from './meals'

beforeAll(() => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date('2026-06-15T12:00:00'))
})
afterAll(() => jest.useRealTimers())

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
