import AsyncStorage from '@react-native-async-storage/async-storage'
import { FoodNutrition } from '../data/foodNutrition'

// User-added foods, so the log is never a dead end when a food isn't in the
// built-in catalogue. Stored globally (a food is a food, not per-child). Only
// calories + optional protein are captured; other micronutrients are unknown
// and left at 0 (they simply don't contribute to those totals).
const KEY = 'kidnutri_custom_foods'

export interface CustomFoodInput {
  name: string
  calories: number
  protein?: number
  serving?: string
}

export function isCustomFood(id: string): boolean {
  return id.startsWith('custom_')
}

function newId(): string {
  return 'custom_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

// Pure: expands minimal user input into a full FoodNutrition (unknown fields 0).
export function buildCustomFood(input: CustomFoodInput): FoodNutrition {
  return {
    id: newId(),
    name: input.name.trim(),
    serving: input.serving?.trim() || '1 serving',
    calories: Math.max(0, Math.round(input.calories)),
    protein: Math.max(0, Math.round((input.protein ?? 0) * 10) / 10),
    fat: 0,
    carbs: 0,
    fiber: 0,
    calcium: 0,
    iron: 0,
    vitaminA: 0,
    vitaminC: 0,
    vitaminD: 0,
    zinc: 0,
    potassium: 0,
    sodium: 0,
  }
}

export async function getCustomFoods(): Promise<FoodNutrition[]> {
  const raw = await AsyncStorage.getItem(KEY)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export async function addCustomFood(input: CustomFoodInput): Promise<FoodNutrition> {
  const food = buildCustomFood(input)
  const list = await getCustomFoods()
  await AsyncStorage.setItem(KEY, JSON.stringify([...list, food]))
  return food
}

export async function removeCustomFood(id: string): Promise<FoodNutrition[]> {
  const list = (await getCustomFoods()).filter((f) => f.id !== id)
  await AsyncStorage.setItem(KEY, JSON.stringify(list))
  return list
}
