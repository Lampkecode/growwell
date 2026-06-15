jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import { FOODS } from '../data/foodNutrition'
import { MEAL_TEMPLATES } from '../data/mealTemplates'
import { MEAL_PLANS } from '../data/mealPlans'
import { ALLERGEN_OPTIONS } from '../data/allergens'
import { FOOD_META, CATEGORY_ORDER } from './shopping'
import { computeMealNutrition } from './mealRecommend'

// Referential-integrity guards for the bundled content. These catch typos and
// dangling references when meals, foods, or the shopping map are edited.

const foodIds = new Set(FOODS.map((f) => f.id))
const allergens = new Set(ALLERGEN_OPTIONS.map((a) => a.value))

describe('meal templates', () => {
  it('reference only foods that exist in the food database', () => {
    for (const t of MEAL_TEMPLATES) {
      for (const item of t.items) {
        expect(foodIds.has(item.foodId)).toBe(true)
      }
    }
  })

  it('reference only foods present in the shopping FOOD_META map', () => {
    // Otherwise "add ingredients from meal suggestions" would silently drop them.
    for (const t of MEAL_TEMPLATES) {
      for (const item of t.items) {
        expect(FOOD_META[item.foodId]).toBeDefined()
      }
    }
  })

  it('have unique ids', () => {
    const ids = MEAL_TEMPLATES.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('have a sane age range and at least one item', () => {
    for (const t of MEAL_TEMPLATES) {
      expect(t.minAgeMonths).toBeLessThanOrEqual(t.maxAgeMonths)
      expect(t.items.length).toBeGreaterThan(0)
    }
  })

  it('tag only known allergens', () => {
    for (const t of MEAL_TEMPLATES) {
      for (const a of t.avoidAllergens) {
        expect(allergens.has(a)).toBe(true)
      }
    }
  })

  it('compute positive calories from the food DB', () => {
    for (const t of MEAL_TEMPLATES) {
      expect(computeMealNutrition(t, FOODS).calories).toBeGreaterThan(0)
    }
  })
})

describe('shopping FOOD_META', () => {
  it('maps only ids that exist in the food database', () => {
    for (const id of Object.keys(FOOD_META)) {
      expect(foodIds.has(id)).toBe(true)
    }
  })

  it('uses only known aisle categories', () => {
    for (const meta of Object.values(FOOD_META)) {
      expect(CATEGORY_ORDER).toContain(meta.category)
    }
  })
})

describe('meal plans', () => {
  it('cover ages contiguously from birth with no gaps', () => {
    const sorted = [...MEAL_PLANS].sort((a, b) => a.minMonths - b.minMonths)
    expect(sorted[0].minMonths).toBe(0)
    for (let i = 1; i < sorted.length; i++) {
      // Each band starts right after the previous one ends.
      expect(sorted[i].minMonths).toBe(sorted[i - 1].maxMonths + 1)
    }
  })

  it('have non-empty intro, portions, and at least one meal each', () => {
    for (const p of MEAL_PLANS) {
      expect(p.intro.length).toBeGreaterThan(0)
      expect(p.portions.length).toBeGreaterThan(0)
      expect(p.meals.length).toBeGreaterThan(0)
    }
  })
})
