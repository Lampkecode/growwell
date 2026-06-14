import { getFoodGuide } from './foods'

// Freeze "today" so age-derived band selection is deterministic.
beforeAll(() => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date('2026-06-15T12:00:00'))
})

afterAll(() => {
  jest.useRealTimers()
})

describe('getFoodGuide', () => {
  it('recommends milk only for young infants (no solids)', () => {
    const g = getFoodGuide('2026-03-10', []) // 3 months
    expect(g.milkPrimary).toBe(true)
    expect(g.foods).toHaveLength(0)
    expect(g.safetyNote).toBeDefined()
  })

  it('offers first foods with prep notes and a safety note at 8 months', () => {
    const g = getFoodGuide('2025-10-10', []) // 8 months
    expect(g.milkPrimary).toBe(false)
    expect(g.foods.length).toBeGreaterThan(0)
    expect(g.safetyNote).toMatch(/honey/i)
    expect(g.foods.every((f) => f.nutrients.length > 0)).toBe(true)
  })

  it('filters out foods that contain a flagged allergen', () => {
    const without = getFoodGuide('2025-10-10', [])
    const withMilk = getFoodGuide('2025-10-10', ['milk'])
    expect(withMilk.hiddenCount).toBeGreaterThan(0)
    expect(withMilk.foods.length).toBe(without.foods.length - withMilk.hiddenCount)
    expect(withMilk.foods.every((f) => !f.allergens.includes('milk'))).toBe(true)
  })

  it('can hide multiple allergens at once', () => {
    const g = getFoodGuide('2020-06-10', ['peanuts', 'tree_nuts', 'fish']) // ~6 yr
    expect(
      g.foods.every(
        (f) =>
          !f.allergens.includes('peanuts') &&
          !f.allergens.includes('tree_nuts') &&
          !f.allergens.includes('fish')
      )
    ).toBe(true)
  })

  it('returns nutrient-tagged family foods for teens', () => {
    const g = getFoodGuide('2011-06-10', []) // 15 yr
    expect(g.milkPrimary).toBe(false)
    expect(g.foods.length).toBeGreaterThan(0)
    expect(g.hiddenCount).toBe(0)
  })

  it('every suggested food carries at least one nutrient tag', () => {
    const g = getFoodGuide('2011-06-10', [])
    expect(g.foods.every((f) => f.nutrients.length > 0)).toBe(true)
  })

  it('first foods include an iron source (the age-7-12mo priority)', () => {
    const g = getFoodGuide('2025-10-10', []) // 8 months
    expect(g.foods.some((f) => f.nutrients.includes('Iron'))).toBe(true)
  })
})
