import { FOODS, FoodNutrition } from '../data/foodNutrition'
import { MEAL_TEMPLATES, MealTemplate } from '../data/mealTemplates'
import { NutritionNeeds } from '../types'
import { Allergen } from '../types'
import { MealSlot } from './intake'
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

// Returns up to `count` meal recommendations, ranked by a blend of how well a
// meal fills the day's remaining calories (70%) and remaining protein (30%),
// with a small boost for meals that suit the current time of day (`nowSlot`).
export function getRecommendedMeals(
  birthDate: string,
  allergens: Allergen[],
  intakeCalories: number,
  intakeProtein: number,
  needs: NutritionNeeds,
  nowSlot?: MealSlot,
  count = 3,
  foods: FoodNutrition[] = FOODS,
  templates: MealTemplate[] = MEAL_TEMPLATES
): MealReco[] {
  const months = ageInMonths(birthDate)
  const allergenSet = new Set(allergens)
  const remaining = Math.max(needs.calories - intakeCalories, 0)
  const remainingProtein = Math.max(needs.protein - intakeProtein, 0)

  const candidates: (MealReco & { score: number })[] = []

  for (const template of templates) {
    if (months < template.minAgeMonths || months > template.maxAgeMonths) continue
    if (template.avoidAllergens.some((a) => allergenSet.has(a))) continue

    const { calories, protein } = computeMealNutrition(template, foods)

    // Calorie fit: closer the meal calories are to the remaining need, the
    // better. When remaining is near 0, prefer lowest-calorie options (snacks).
    const calDenom = remaining > 0 ? remaining : needs.calories
    const calorieFit = 1 - Math.abs(calories - Math.max(remaining, 150)) / calDenom

    // Protein fit: when there's a protein gap, reward the fraction of it a meal
    // fills (capped at 1). When protein is already met, stay neutral so we don't
    // punish protein-rich meals.
    const proteinFit =
      remainingProtein > 0 ? Math.min(protein, remainingProtein) / remainingProtein : 0.5

    // Time-of-day boost: surface breakfasts in the morning, dinners at night.
    const timeBoost = nowSlot && template.time === nowSlot ? 1.15 : 1

    const score = (0.7 * calorieFit + 0.3 * proteinFit) * timeBoost

    candidates.push({ template, calories, protein, score })
  }

  return candidates
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(({ template, calories, protein }) => ({ template, calories, protein }))
}
