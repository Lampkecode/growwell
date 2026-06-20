import { MEAL_PLANS, MealPlan } from '../data/mealPlans'
import { MealTemplate } from '../data/mealTemplates'
import { ageInMonths } from './nutrition'
import { addIntakeEntry } from './intake'

export function getMealPlan(birthDate: string): MealPlan {
  const months = ageInMonths(birthDate)
  return (
    MEAL_PLANS.find((p) => months >= p.minMonths && months <= p.maxMonths) ??
    MEAL_PLANS[MEAL_PLANS.length - 1]
  )
}

// Logs every food in a meal template to today's food log, stamped with the
// meal's own slot (so a logged breakfast lands under Breakfast). `multiplier`
// scales the servings (e.g. 1.5 to log one-and-a-half of the meal). Shared by
// the hub's "What to make next" and the Meals screen.
export async function logMeal(
  childId: string,
  template: MealTemplate,
  multiplier = 1
): Promise<void> {
  for (const item of template.items) {
    await addIntakeEntry(
      childId,
      item.foodId,
      Math.round(item.servings * multiplier * 10) / 10,
      template.time
    )
  }
}
