import AsyncStorage from '@react-native-async-storage/async-storage'

// An optional, parent-set weight goal for a child. Stored per child (not
// day-keyed) so it persists until changed. Targets for a growing child should
// come from a paediatrician — the app only records and tracks one.

export interface WeightGoal {
  targetWeightKg: number
  startWeightKg: number // the child's weight when the goal was set (progress baseline)
  targetDate?: string // YYYY-MM-DD, optional
  createdAt: string // ISO timestamp
}

function key(childId: string): string {
  return `kidnutri_goal_${childId}`
}

export async function getGoal(childId: string): Promise<WeightGoal | null> {
  const raw = await AsyncStorage.getItem(key(childId))
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    if (typeof parsed?.targetWeightKg === 'number' && typeof parsed?.startWeightKg === 'number') {
      return parsed as WeightGoal
    }
    return null
  } catch {
    return null
  }
}

export async function setGoal(childId: string, goal: WeightGoal): Promise<void> {
  await AsyncStorage.setItem(key(childId), JSON.stringify(goal))
}

export async function clearGoal(childId: string): Promise<void> {
  await AsyncStorage.removeItem(key(childId))
}
