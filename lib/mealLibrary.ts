import { FOODS, FoodNutrition } from '../data/foodNutrition'
import { MEAL_TEMPLATES, MealTemplate } from '../data/mealTemplates'
import { Allergen } from '../types'
import { MealSlot, IntakeEntry } from './intake'
import { ageInMonths } from './nutrition'
import { sumIntake, IntakeTotals } from './intakeTotals'
import { computeMealNutrition } from './mealRecommend'

const SLOTS: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack']

// Meals suitable for a profile: within the age range and free of their allergens.
export function mealsForChild(
  birthDate: string,
  allergens: Allergen[],
  templates: MealTemplate[] = MEAL_TEMPLATES
): MealTemplate[] {
  const months = ageInMonths(birthDate)
  const set = new Set(allergens)
  return templates.filter(
    (t) =>
      months >= t.minAgeMonths &&
      months <= t.maxAgeMonths &&
      !t.avoidAllergens.some((a) => set.has(a))
  )
}

// The suitable meals grouped by slot, in slot order.
export function mealsBySlot(
  birthDate: string,
  allergens: Allergen[],
  templates: MealTemplate[] = MEAL_TEMPLATES
): { slot: MealSlot; meals: MealTemplate[] }[] {
  const all = mealsForChild(birthDate, allergens, templates)
  return SLOTS.map((slot) => ({ slot, meals: all.filter((m) => m.time === slot) })).filter(
    (g) => g.meals.length > 0
  )
}

// Full per-nutrient totals for a meal (calories, protein, sat-fat, sugar, …).
// A template's items already match the IntakeEntry shape.
export function mealTotals(template: MealTemplate, foods: FoodNutrition[] = FOODS): IntakeTotals {
  return sumIntake(template.items as IntakeEntry[], foods)
}

export interface SampleDay {
  meals: MealTemplate[]
  calories: number
  protein: number
}

// One meal per slot, picked deterministically from the suitable set. Bumping the
// seed rotates the picks (the "shuffle" action); the same seed always yields the
// same day, so it's stable to render and to test.
export function buildSampleDay(
  birthDate: string,
  allergens: Allergen[],
  seed = 0,
  foods: FoodNutrition[] = FOODS,
  templates: MealTemplate[] = MEAL_TEMPLATES
): SampleDay {
  const all = mealsForChild(birthDate, allergens, templates)
  const meals: MealTemplate[] = []
  let calories = 0
  let protein = 0
  SLOTS.forEach((slot, i) => {
    const list = all.filter((m) => m.time === slot)
    if (list.length === 0) return
    const pick = list[(seed + i) % list.length]
    meals.push(pick)
    const n = computeMealNutrition(pick, foods)
    calories += n.calories
    protein += n.protein
  })
  return { meals, calories: Math.round(calories), protein: Math.round(protein * 10) / 10 }
}
