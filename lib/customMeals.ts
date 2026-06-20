import AsyncStorage from '@react-native-async-storage/async-storage'
import { MealTemplate } from '../data/mealTemplates'
import { MealSlot } from './intake'

// Parent-built meals, stored MealTemplate-shaped so they drop into every existing
// meal helper (library, sample day, detail, logMeal). Per child, since allergens
// and ages differ. Key kidnutri_custom_meals_{childId}.
function key(childId: string): string {
  return `kidnutri_custom_meals_${childId}`
}

export function isCustomMeal(id: string): boolean {
  return id.startsWith('custommeal_')
}

export interface CustomMealInput {
  name: string
  time: MealSlot
  items: { foodId: string; servings: number }[]
}

// Pure: shape a parent's input into a full MealTemplate. Age 0–999 + no allergens
// so a meal they built always shows for their own child.
export function buildCustomMeal(input: CustomMealInput): MealTemplate {
  return {
    id: 'custommeal_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    name: input.name.trim(),
    time: input.time,
    minAgeMonths: 0,
    maxAgeMonths: 999,
    avoidAllergens: [],
    items: input.items.filter((i) => i.servings > 0),
  }
}

export async function getCustomMeals(childId: string): Promise<MealTemplate[]> {
  const raw = await AsyncStorage.getItem(key(childId))
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export async function addCustomMeal(
  childId: string,
  input: CustomMealInput
): Promise<MealTemplate> {
  const meal = buildCustomMeal(input)
  const list = await getCustomMeals(childId)
  await AsyncStorage.setItem(key(childId), JSON.stringify([...list, meal]))
  return meal
}

export async function removeCustomMeal(childId: string, id: string): Promise<MealTemplate[]> {
  const list = (await getCustomMeals(childId)).filter((m) => m.id !== id)
  await AsyncStorage.setItem(key(childId), JSON.stringify(list))
  return list
}
