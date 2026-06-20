import AsyncStorage from '@react-native-async-storage/async-storage'

// Per-child set of meal-template IDs the family doesn't want — hidden from the
// library and the sample day. The taste-preference counterpart to favourites.
// Stored as a string array under kidnutri_meal_dislikes_{childId}.
function key(childId: string): string {
  return `kidnutri_meal_dislikes_${childId}`
}

export async function getDislikes(childId: string): Promise<string[]> {
  const raw = await AsyncStorage.getItem(key(childId))
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

// Adds or removes a meal from the "not for us" list; returns the updated list.
export async function toggleDislike(childId: string, mealId: string): Promise<string[]> {
  const list = await getDislikes(childId)
  const next = list.includes(mealId) ? list.filter((m) => m !== mealId) : [...list, mealId]
  await AsyncStorage.setItem(key(childId), JSON.stringify(next))
  return next
}
