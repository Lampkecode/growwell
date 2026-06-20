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

// Pure: is the child on pace to hit a dated goal? Projects the trend so far
// (start → now over the elapsed days) out to the target date and compares it to
// the target, within a forgiving tolerance. Returns null when there's no date or
// not enough signal yet (too soon, or no movement) — the UI then hides the chip.
export function goalPace(
  goal: WeightGoal,
  currentWeightKg: number,
  now: Date = new Date()
): { status: 'ahead' | 'on-pace' | 'behind'; text: string } | null {
  if (!goal.targetDate) return null
  const start = goal.startWeightKg
  const target = goal.targetWeightKg
  if (target === start) return null

  const MS_PER_DAY = 86_400_000
  const daysElapsed = (now.getTime() - new Date(goal.createdAt).getTime()) / MS_PER_DAY
  const daysLeft =
    (new Date(`${goal.targetDate}T00:00:00`).getTime() - now.getTime()) / MS_PER_DAY
  if (daysElapsed < 7) return null // too soon to judge
  if (Math.abs(currentWeightKg - start) < 0.05) return null // no movement yet

  const rate = (currentWeightKg - start) / daysElapsed // kg/day
  const projected = daysLeft > 0 ? currentWeightKg + rate * daysLeft : currentWeightKg
  const tol = Math.max(0.3, Math.abs(target - start) * 0.05)
  const gaining = target > start
  const ahead = gaining ? projected > target + tol : projected < target - tol
  const behind = gaining ? projected < target - tol : projected > target + tol
  const status = behind ? 'behind' : ahead ? 'ahead' : 'on-pace'
  const text =
    status === 'on-pace'
      ? 'On track to reach it'
      : status === 'ahead'
        ? 'Ahead of schedule'
        : 'A little behind schedule'
  return { status, text }
}
