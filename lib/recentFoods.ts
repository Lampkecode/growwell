import AsyncStorage from '@react-native-async-storage/async-storage'

// Per-child memory of recently logged foods so the parent can re-log their
// usual items without searching. Intake itself is day-scoped, so this is a
// separate, rolling list of foodIds (most recent first).
const MAX_RECENT = 8

function key(childId: string): string {
  return `kidnutri_recent_foods_${childId}`
}

export async function getRecentFoods(childId: string): Promise<string[]> {
  const raw = await AsyncStorage.getItem(key(childId))
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

// Move foodId to the front, dedupe, and cap the list length.
export async function pushRecentFood(childId: string, foodId: string): Promise<string[]> {
  const current = await getRecentFoods(childId)
  const next = [foodId, ...current.filter((f) => f !== foodId)].slice(0, MAX_RECENT)
  await AsyncStorage.setItem(key(childId), JSON.stringify(next))
  return next
}
