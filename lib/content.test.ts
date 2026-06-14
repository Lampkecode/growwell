import { getMealPlan } from './meals'
import { getTip } from './tips'

beforeAll(() => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date('2026-06-15T12:00:00'))
})
afterAll(() => jest.useRealTimers())

describe('getMealPlan', () => {
  it('returns the milk-only plan for young infants', () => {
    const plan = getMealPlan('2026-03-10') // 3 months
    expect(plan.minMonths).toBe(0)
    expect(plan.meals).toHaveLength(1)
    expect(plan.meals[0].name).toBe('Milk feeds')
  })

  it('returns a full menu with breakfast/lunch/dinner for older kids', () => {
    const plan = getMealPlan('2020-06-10') // ~6 years
    expect(plan.meals.map((m) => m.name)).toEqual(
      expect.arrayContaining(['Breakfast', 'Lunch', 'Dinner'])
    )
  })
})

describe('getTip', () => {
  it('returns an age-appropriate tip from the right band', () => {
    expect(getTip('2025-10-10', 0)).toMatch(/iron/i) // 8 months
  })

  it('returns a non-empty tip for any age', () => {
    expect(getTip('2011-06-10').length).toBeGreaterThan(0) // 15 years
  })
})
