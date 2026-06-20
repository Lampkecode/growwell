jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import { FOODS } from '../data/foodNutrition'
import { MEAL_TEMPLATES } from '../data/mealTemplates'
import { MEAL_PLANS } from '../data/mealPlans'
import { ALLERGEN_OPTIONS } from '../data/allergens'
import { ARTICLES, ARTICLE_TOPICS } from '../data/articles'
import { FOOD_META, CATEGORY_ORDER } from './shopping'
import { computeMealNutrition } from './mealRecommend'
import { EXAMPLE_CHILDREN } from './sampleData'
import { AGE_GUIDELINES } from '../data/guidelines'
import { getAgeInfo } from '../data/ageInfo'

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

  it('has an aisle category for every food in the database', () => {
    // Without a FOOD_META entry a food silently falls into "Other" in the log
    // and shopping list — guard against forgetting one when adding foods.
    for (const f of FOODS) {
      expect(FOOD_META[f.id]).toBeDefined()
    }
  })
})

describe('learn articles', () => {
  it('have a non-empty title and source', () => {
    for (const a of ARTICLES) {
      expect(a.title.trim().length).toBeGreaterThan(0)
      expect(a.source.trim().length).toBeGreaterThan(0)
    }
  })

  it('use https URLs only', () => {
    for (const a of ARTICLES) {
      expect(a.url).toMatch(/^https:\/\//)
    }
  })

  it('use only known topics', () => {
    for (const a of ARTICLES) {
      expect(ARTICLE_TOPICS).toContain(a.topic)
    }
  })

  it('have no duplicate URLs', () => {
    const urls = ARTICLES.map((a) => a.url)
    expect(new Set(urls).size).toBe(urls.length)
  })

  it('have at least one article per listed topic', () => {
    for (const topic of ARTICLE_TOPICS) {
      expect(ARTICLES.some((a) => a.topic === topic)).toBe(true)
    }
  })
})

describe('example children', () => {
  it('reference only foods that exist in the food database', () => {
    for (const spec of EXAMPLE_CHILDREN) {
      for (const id of spec.foodPool) {
        expect(foodIds.has(id)).toBe(true)
      }
    }
  })

  it('tag only known allergens', () => {
    for (const spec of EXAMPLE_CHILDREN) {
      for (const a of spec.allergens) {
        expect(allergens.has(a)).toBe(true)
      }
    }
  })

  it('keep allergy-unsafe foods out of each pool', () => {
    // A milk-allergic child shouldn't be seeded dairy, etc. (sanity guard).
    const ALLERGEN_FOODS: Record<string, string[]> = {
      milk: ['milk-whole', 'milk-2percent', 'yogurt-plain', 'greek-yogurt', 'cheddar', 'mozzarella', 'mac-cheese'],
      fish: ['salmon', 'tuna'],
      peanuts: ['peanut-butter'],
      tree_nuts: ['almonds'],
    }
    for (const spec of EXAMPLE_CHILDREN) {
      for (const a of spec.allergens) {
        for (const banned of ALLERGEN_FOODS[a] ?? []) {
          expect(spec.foodPool).not.toContain(banned)
        }
      }
    }
  })

  it('have at least four foods in each pool', () => {
    for (const spec of EXAMPLE_CHILDREN) {
      expect(spec.foodPool.length).toBeGreaterThanOrEqual(4)
    }
  })

  it('cover four distinct child age bands and both sexes', () => {
    const bandOf = (m: number) =>
      MEAL_PLANS.find((p) => m >= p.minMonths && m <= p.maxMonths)?.minMonths ?? -1
    // Child examples each map to a distinct meal-plan band; adult examples
    // (Mom, Grandma) intentionally fall outside the child bands.
    const childBands = EXAMPLE_CHILDREN.map((s) => bandOf(s.ageMonths)).filter((b) => b !== -1)
    expect(childBands.length).toBeGreaterThanOrEqual(4)
    expect(new Set(childBands).size).toBe(childBands.length) // each child in its own band
    const sexes = new Set(EXAMPLE_CHILDREN.map((s) => s.sex))
    expect(sexes.has('male')).toBe(true)
    expect(sexes.has('female')).toBe(true)
  })

  it('favourite/disliked meals reference real meal templates', () => {
    const mealIds = new Set(MEAL_TEMPLATES.map((t) => t.id))
    for (const spec of EXAMPLE_CHILDREN) {
      for (const id of [...(spec.mealFavorites ?? []), ...(spec.mealDislikes ?? [])]) {
        expect(mealIds.has(id)).toBe(true)
      }
    }
  })

  it('custom-meal items reference foods that exist', () => {
    for (const spec of EXAMPLE_CHILDREN) {
      for (const meal of spec.customMeals ?? []) {
        for (const item of meal.items) {
          expect(foodIds.has(item.foodId)).toBe(true)
        }
      }
    }
  })
})

describe('age info', () => {
  it('has an "about this age" note for every age-guideline label', () => {
    for (const g of AGE_GUIDELINES) {
      const info = getAgeInfo(g.label)
      expect(info).not.toBeNull()
      expect(info!.stage.trim().length).toBeGreaterThan(0)
      expect(info!.about.trim().length).toBeGreaterThan(0)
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
