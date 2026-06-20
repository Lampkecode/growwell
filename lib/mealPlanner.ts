import AsyncStorage from '@react-native-async-storage/async-storage'

// A week of planned foods per child: day index (0=Mon … 6=Sun) → food names.
export type WeekPlan = Record<number, string[]>

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function key(childId: string): string {
  return `kidnutri_plan_${childId}`
}

export async function getPlan(childId: string): Promise<WeekPlan> {
  const raw = await AsyncStorage.getItem(key(childId))
  if (!raw) return {}
  try {
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export async function toggleFood(
  childId: string,
  day: number,
  food: string
): Promise<WeekPlan> {
  const plan = await getPlan(childId)
  const list = plan[day] ?? []
  plan[day] = list.includes(food)
    ? list.filter((f) => f !== food)
    : [...list, food]
  await AsyncStorage.setItem(key(childId), JSON.stringify(plan))
  return plan
}

// Adds foods to a day without removing what's already there (union), so a meal's
// ingredients can be dropped onto a planner day in one go.
export async function addFoodsToDay(
  childId: string,
  day: number,
  names: string[]
): Promise<WeekPlan> {
  const plan = await getPlan(childId)
  const set = new Set(plan[day] ?? [])
  for (const n of names) set.add(n)
  plan[day] = [...set]
  await AsyncStorage.setItem(key(childId), JSON.stringify(plan))
  return plan
}

// Copies one day's planned foods onto each target day (overwriting them).
export async function copyDay(
  childId: string,
  from: number,
  targets: number[]
): Promise<WeekPlan> {
  const plan = await getPlan(childId)
  const src = plan[from] ?? []
  for (const t of targets) {
    if (t === from) continue
    plan[t] = [...src]
  }
  await AsyncStorage.setItem(key(childId), JSON.stringify(plan))
  return plan
}

// Empties a single day, leaving the rest of the week untouched.
export async function clearDay(childId: string, day: number): Promise<WeekPlan> {
  const plan = await getPlan(childId)
  plan[day] = []
  await AsyncStorage.setItem(key(childId), JSON.stringify(plan))
  return plan
}

export async function clearPlan(childId: string): Promise<void> {
  await AsyncStorage.removeItem(key(childId))
}

// Pure: a de-duplicated, sorted shopping list across the whole week.
export function buildShoppingList(plan: WeekPlan): string[] {
  const set = new Set<string>()
  for (const day of Object.keys(plan)) {
    for (const food of plan[Number(day)] ?? []) set.add(food)
  }
  return [...set].sort((a, b) => a.localeCompare(b))
}
