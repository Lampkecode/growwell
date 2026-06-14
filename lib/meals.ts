import { MEAL_PLANS, MealPlan } from '../data/mealPlans'
import { ageInMonths } from './nutrition'

export function getMealPlan(birthDate: string): MealPlan {
  const months = ageInMonths(birthDate)
  return (
    MEAL_PLANS.find((p) => months >= p.minMonths && months <= p.maxMonths) ??
    MEAL_PLANS[MEAL_PLANS.length - 1]
  )
}
