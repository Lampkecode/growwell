import AsyncStorage from '@react-native-async-storage/async-storage'

// Per-child set of favourited meal-template IDs, so a parent can pin the meals
// they reach for. Stored as a string array under kidnutri_meal_favs_{childId}.
function key(childId: string): string {
  return `kidnutri_meal_favs_${childId}`
}

export async function getFavorites(childId: string): Promise<string[]> {
  const raw = await AsyncStorage.getItem(key(childId))
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

// Adds or removes a meal from favourites; returns the updated list.
export async function toggleFavorite(childId: string, mealId: string): Promise<string[]> {
  const list = await getFavorites(childId)
  const next = list.includes(mealId) ? list.filter((m) => m !== mealId) : [...list, mealId]
  await AsyncStorage.setItem(key(childId), JSON.stringify(next))
  return next
}
