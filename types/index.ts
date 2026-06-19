export type Sex = 'male' | 'female'
export type ActivityLevel = 'sedentary' | 'moderate' | 'active'

// FDA major food allergens.
export type Allergen =
  | 'milk'
  | 'eggs'
  | 'peanuts'
  | 'tree_nuts'
  | 'fish'
  | 'shellfish'
  | 'wheat'
  | 'soy'
  | 'sesame'

export interface Measurement {
  date: string // YYYY-MM-DD
  weight_kg: number
  height_cm?: number
  head_cm?: number // head circumference (infants); WHO percentile 0–24 months
}

export interface Child {
  id: string
  parent_id: string
  name: string
  birth_date: string
  weight_kg: number
  height_cm?: number
  sex: Sex
  activity_level: ActivityLevel
  allergens: Allergen[]
  measurements: Measurement[]
  created_at: string
  photoUri?: string
}

export interface NutritionNeeds {
  ageGroup: string
  isUnderTwo: boolean
  // Energy & macronutrients
  calories: number
  protein: number // g/day (weight-based)
  fatMin: number // g/day
  fatMax: number // g/day
  carbs: number // g/day
  fiber: number | null // g/day
  water: number // litres/day (total water, incl. from food)
  // Key micronutrients
  calcium: number // mg/day
  iron: number // mg/day
  vitaminD: number // IU/day
  vitaminA: number // mcg RAE/day
  vitaminC: number // mg/day
  zinc: number // mg/day
  potassium: number // mg/day
  // Daily limits (upper guidance)
  saturatedFatMax: number | null // g/day; null under age 2
  addedSugarMax: number | null // g/day; null under age 2 (avoid entirely)
  sodiumLimit: number | null // mg/day; null under age 1
}
