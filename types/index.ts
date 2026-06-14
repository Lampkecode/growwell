export type Sex = 'male' | 'female'
export type ActivityLevel = 'sedentary' | 'moderate' | 'active'

export interface Child {
  id: string
  parent_id: string
  name: string
  birth_date: string
  weight_kg: number
  sex: Sex
  activity_level: ActivityLevel
  created_at: string
}

export interface NutritionNeeds {
  ageGroup: string
  calories: number
  protein: number
  fatMin: number
  fatMax: number
  carbs: number
  calcium: number
  iron: number
  vitaminD: number
  fiber: number | null
}
