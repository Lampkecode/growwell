import {
  AGE_GUIDELINES,
  CALORIE_TABLE,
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
  const year = Math.min(18, Math.max(3, Math.floor(months / 12)))
  return CALORIE_TABLE[sex][year][ACTIVITY_INDEX[activity]]
}

export function getNutritionNeeds(
  birthDate: string,
  weightKg: number,
  sex: Sex,
  activity: ActivityLevel
): NutritionNeeds {
  const months = ageInMonths(birthDate)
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

  return {
    ageGroup: guideline.label,
    calories,
    protein: resolveBySex(guideline.protein, sex),
    fatMin,
    fatMax,
    carbs: guideline.carbs,
    calcium: guideline.calcium,
    iron: resolveBySex(guideline.iron, sex),
    vitaminD: guideline.vitaminD,
    fiber: guideline.fiber == null ? null : resolveBySex(guideline.fiber, sex),
  }
}
