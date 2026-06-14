import { FOOD_GUIDE, FoodItem } from '../data/foodSuggestions'
import { Allergen } from '../types'
import { ageInMonths } from './nutrition'

export interface FoodGuideResult {
  milkPrimary: boolean
  safetyNote?: string
  foods: FoodItem[]
  hiddenCount: number
}

export function getFoodGuide(
  birthDate: string,
  allergens: Allergen[]
): FoodGuideResult {
  const months = ageInMonths(birthDate)
  const band =
    FOOD_GUIDE.find((b) => months >= b.minMonths && months <= b.maxMonths) ??
    FOOD_GUIDE[FOOD_GUIDE.length - 1]

  const allowed = band.foods.filter(
    (food) => !food.allergens.some((a) => allergens.includes(a))
  )

  return {
    milkPrimary: band.milkPrimary ?? false,
    safetyNote: band.safetyNote,
    foods: allowed,
    hiddenCount: band.foods.length - allowed.length,
  }
}
