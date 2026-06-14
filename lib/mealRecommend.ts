import { FOODS, FoodNutrition } from '../data/foodNutrition'
import { MEAL_TEMPLATES, MealTemplate } from '../data/mealTemplates'
import { NutritionNeeds } from '../types'
import { Allergen } from '../types'
import { ageInMonths } from './nutrition'

export interface MealReco {
  template: MealTemplate
  calories: number
  protein: number
}

export function computeMealNutrition(
  template: MealTemplate,
  foods: FoodNutrition[]
): { calories: number; protein: number } {
  const byId = new Map(foods.map((f) => [f.id, f]))
  let calories = 0
  let protein = 0
  for (const item of template.items) {
    const f = byId.get(item.foodId)
    if (!f) continue
    calories += f.calories * item.servings
    protein += f.protein * item.servings
  }
  return { calories: Math.round(calories), protein: Math.round(protein * 10) / 10 }
}

// Returns up to `count` meal recommendations ranked by how well they fill
// the child's remaining calorie need for the day.
export function getRecommendedMeals(
  birthDate: string,
  allergens: Allergen[],
  intakeCalories: number,
  needs: NutritionNeeds,
  count = 3,
  foods: FoodNutrition[] = FOODS,
  templates: MealTemplate[] = MEAL_TEMPLATES
): MealReco[] {
  const months = ageInMonths(birthDate)
  const allergenSet = new Set(allergens)
  const remaining = Math.max(needs.calories - intakeCalories, 0)

  const candidates: (MealReco & { score: number })[] = []

  for (const template of templates) {
    if (months < template.minAgeMonths || months > template.maxAgeMonths) continue
    if (template.avoidAllergens.some((a) => allergenSet.has(a))) continue

    const { calories, protein } = computeMealNutrition(template, foods)

    // Score: closer the meal calories are to the remaining need, the better.
    // When remaining is near 0, prefer lowest-calorie options (snacks).
    const denominator = remaining > 0 ? remaining : needs.calories
    const score = 1 - Math.abs(calories - Math.max(remaining, 150)) / denominator

    candidates.push({ template, calories, protein, score })
  }

  return candidates
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(({ template, calories, protein }) => ({ template, calories, protein }))
}
