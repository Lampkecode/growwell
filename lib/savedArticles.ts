import AsyncStorage from '@react-native-async-storage/async-storage'

// Articles the parent has bookmarked to read later, stored as a list of URLs
// under a single global key (articles aren't profile-specific). Rides along in
// backups like any other kidnutri_ key.
const KEY = 'kidnutri_saved_articles'

export async function getSaved(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(KEY)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

// Adds or removes an article URL from the saved list; returns the updated list.
export async function toggleSaved(url: string): Promise<string[]> {
  const list = await getSaved()
  const next = list.includes(url) ? list.filter((u) => u !== url) : [...list, url]
  await AsyncStorage.setItem(KEY, JSON.stringify(next))
  return next
}
