import { buildSummary } from './summary'
import { getNutritionNeeds } from './nutrition'
import { Child } from '../types'

beforeAll(() => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date('2026-06-15T12:00:00'))
})
afterAll(() => jest.useRealTimers())

const child: Child = {
  id: '1',
  parent_id: 'local',
  name: 'Noah',
  birth_date: '2020-06-10', // ~6 years
  weight_kg: 21,
  height_cm: 119,
  sex: 'male',
  activity_level: 'active',
  allergens: [],
  measurements: [],
  created_at: '2026-06-15',
}

describe('buildSummary', () => {
  const needs = getNutritionNeeds(child.birth_date, child.weight_kg, child.sex, child.activity_level)
  const text = buildSummary(child, needs)

  it('includes the child name and key targets', () => {
    expect(text).toContain('Noah')
    expect(text).toContain('kcal/day')
    expect(text).toContain('Iron:')
  })

  it('includes BMI when height is present', () => {
    expect(text).toMatch(/BMI \d/)
  })

  it('cites the sources', () => {
    expect(text).toMatch(/Dietary Reference Intakes/)
  })

  it('omits the weight goal when none is set', () => {
    expect(text).not.toContain('Weight goal:')
  })

  it('includes the weight goal with distance to go when set', () => {
    const withGoal = buildSummary(child, needs, {
      targetWeightKg: 23,
      startWeightKg: 21,
      createdAt: '2026-06-15',
      targetDate: '2026-09-01',
    })
    expect(withGoal).toContain('Weight goal:')
    expect(withGoal).toContain('Target 23 kg')
    expect(withGoal).toContain('2 kg to gain') // 23 - 21
    expect(withGoal).toContain('2026-09-01')
  })
})
