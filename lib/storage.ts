import AsyncStorage from '@react-native-async-storage/async-storage'
import { Child } from '../types'

const KEY = 'kidnutri_children'

type ChildInput = Pick<
  Child,
  | 'name'
  | 'birth_date'
  | 'weight_kg'
  | 'height_cm'
  | 'sex'
  | 'activity_level'
  | 'allergens'
>

// Backfill fields added in later versions so older saved profiles still load.
function normalize(c: Partial<Child>): Child {
  return {
    sex: 'male',
    activity_level: 'moderate',
    allergens: [],
    ...c,
  } as Child
}

export async function getChildren(): Promise<Child[]> {
  const raw = await AsyncStorage.getItem(KEY)
  return raw ? (JSON.parse(raw) as Partial<Child>[]).map(normalize) : []
}

export async function addChild(data: ChildInput): Promise<Child> {
  const children = await getChildren()
  const child: Child = {
    ...data,
    id: Date.now().toString(),
    parent_id: 'local',
    created_at: new Date().toISOString(),
  }
  await AsyncStorage.setItem(KEY, JSON.stringify([child, ...children]))
  return child
}

export async function getChildById(id: string): Promise<Child | null> {
  const children = await getChildren()
  return children.find((c) => c.id === id) ?? null
}

export async function updateChild(id: string, data: ChildInput): Promise<void> {
  const children = await getChildren()
  await AsyncStorage.setItem(
    KEY,
    JSON.stringify(children.map((c) => (c.id === id ? { ...c, ...data } : c)))
  )
}

export async function deleteChild(id: string): Promise<void> {
  const children = await getChildren()
  await AsyncStorage.setItem(
    KEY,
    JSON.stringify(children.filter((c) => c.id !== id))
  )
}

export async function clearAllChildren(): Promise<void> {
  await AsyncStorage.removeItem(KEY)
}
