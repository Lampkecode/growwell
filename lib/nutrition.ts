import {
  AGE_GUIDELINES,
  CALORIE_TABLE,
  adultCalories,
  resolveBySex,
} from '../data/guidelines'
import { ActivityLevel, NutritionNeeds, Sex } from '../types'

export function ageInMonths(birthDate: string): number {
  const birth = new Date(birthDate)
  const now = new Date()
  return (
    (now.getFullYear() - birth.getFullYear()) * 12 +
    (now.getMonth() - birth.getMonth())
  )
}

const ACTIVITY_INDEX: Record<ActivityLevel, 0 | 1 | 2> = {
  sedentary: 0,
  moderate: 1,
  active: 2,
}

// IOM Estimated Energy Requirement for children under 3 years:
// EER = (89 × weight[kg] − 100) + energy deposition for growth.
function infantEER(months: number, weightKg: number): number {
  let deposition: number
  if (months <= 3) deposition = 175
  else if (months <= 6) deposition = 56
  else if (months <= 12) deposition = 22
  else deposition = 20
  return Math.round(89 * weightKg - 100 + deposition)
}

function getCalories(
  months: number,
  weightKg: number,
  sex: Sex,
  activity: ActivityLevel
): number {
  if (months < 36) return infantEER(months, weightKg)
  const year = Math.floor(months / 12)
  // Adults (19+) use the Dietary Guidelines' adult calorie bands; children 3–18
  // use the per-year table.
  if (year >= 19) return adultCalories(year, sex, ACTIVITY_INDEX[activity])
  const childYear = Math.min(18, Math.max(3, year))
  return CALORIE_TABLE[sex][childYear][ACTIVITY_INDEX[activity]]
}

export function getNutritionNeeds(
  birthDate: string,
  weightKg: number,
  sex: Sex,
  activity: ActivityLevel
): NutritionNeeds {
  const months = ageInMonths(birthDate)
  const isUnderTwo = months < 24
  const guideline =
    AGE_GUIDELINES.find(
      (g) => months >= g.minMonths && months <= g.maxMonths
    ) ?? AGE_GUIDELINES[AGE_GUIDELINES.length - 1]

  const calories = getCalories(months, weightKg, sex, activity)

  let fatMin: number
  let fatMax: number
  if (guideline.fat.type === 'grams') {
    fatMin = guideline.fat.grams
    fatMax = guideline.fat.grams
  } else {
    fatMin = Math.round((calories * (guideline.fat.minPct / 100)) / 9)
    fatMax = Math.round((calories * (guideline.fat.maxPct / 100)) / 9)
  }

  // Daily limits per the Dietary Guidelines: < 10% of calories for both
  // saturated fat and added sugars, for ages 2 and older.
  const saturatedFatMax = isUnderTwo
    ? null
    : Math.round((calories * 0.1) / 9)
  const addedSugarMax = isUnderTwo ? null : Math.round((calories * 0.1) / 4)

  return {
    ageGroup: guideline.label,
    isUnderTwo,
    calories,
    protein: Math.round(guideline.proteinPerKg * weightKg),
    fatMin,
    fatMax,
    carbs: guideline.carbs,
    fiber: guideline.fiber == null ? null : resolveBySex(guideline.fiber, sex),
    water: resolveBySex(guideline.water, sex),
    calcium: resolveBySex(guideline.calcium, sex),
    iron: resolveBySex(guideline.iron, sex),
    vitaminD: guideline.vitaminD,
    vitaminA: resolveBySex(guideline.vitaminA, sex),
    vitaminC: resolveBySex(guideline.vitaminC, sex),
    zinc: resolveBySex(guideline.zinc, sex),
    potassium: resolveBySex(guideline.potassium, sex),
    saturatedFatMax,
    addedSugarMax,
    sodiumLimit: guideline.sodiumLimit,
  }
}

// Calorie needs are an estimate, so a modest ±band communicates individual
// variation. ~7% of the value, rounded to the nearest 10, with a ±20 floor.
// The point value is still the tracking target; this is for display only.
export function calorieRange(calories: number): { low: number; high: number } {
  const delta = Math.max(20, Math.round((calories * 0.07) / 10) * 10)
  return { low: calories - delta, high: calories + delta }
}

export function formatCalorieRange(calories: number): string {
  const { low, high } = calorieRange(calories)
  return `${low.toLocaleString()}–${high.toLocaleString()}`
}

const CUP_LITRES = 0.236

// Total daily water target in cups (this includes water from food).
export function totalWaterCups(litres: number): number {
  return Math.round(litres / CUP_LITRES)
}

// About 80% of total water intake comes from beverages and the rest from food
// (IOM). This "from drinks" figure is the friendlier, actionable number.
export function drinkWaterCups(litres: number): number {
  return Math.round((litres * 0.8) / CUP_LITRES)
}
