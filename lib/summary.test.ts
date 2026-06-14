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
})
