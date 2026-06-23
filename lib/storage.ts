import AsyncStorage from '@react-native-async-storage/async-storage'
import { Child, Measurement } from '../types'
import { dateToString } from './utils'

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
> & { photoUri?: string }

// Backfill fields added in later versions so older saved profiles still load.
export function normalizeChild(c: Partial<Child>): Child {
  return {
    sex: 'male',
    activity_level: 'moderate',
    allergens: [],
    measurements: [],
    ...c,
  } as Child
}

export async function getChildren(): Promise<Child[]> {
  const raw = await AsyncStorage.getItem(KEY)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Partial<Child>[]).map(normalizeChild) : []
  } catch {
    return []
  }
}

// Replace every stored profile (used when restoring a backup).
export async function replaceAllChildren(children: Partial<Child>[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(children.map(normalizeChild)))
}

export async function addChild(data: ChildInput): Promise<Child> {
  const children = await getChildren()
  const child: Child = {
    ...data,
    // Timestamp + random suffix so two children created in the same millisecond
    // (e.g. fast seeding) can never collide on id — a collision would duplicate
    // React list keys on the home screen.
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    parent_id: 'local',
    measurements: [
      {
        date: dateToString(new Date()),
        weight_kg: data.weight_kg,
        height_cm: data.height_cm,
      },
    ],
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

// Remove the measurement at the given index in the child's stored (ascending)
// measurement list, keeping current weight/height in sync with the latest.
export async function removeMeasurement(id: string, index: number): Promise<void> {
  const children = await getChildren()
  const next = children.map((c) => {
    if (c.id !== id) return c
    const measurements = c.measurements.filter((_, i) => i !== index)
    const latest = measurements[measurements.length - 1]
    return {
      ...c,
      measurements,
      weight_kg: latest ? latest.weight_kg : c.weight_kg,
      height_cm: latest ? latest.height_cm ?? c.height_cm : c.height_cm,
    }
  })
  await AsyncStorage.setItem(KEY, JSON.stringify(next))
}

export async function updatePhotoUri(id: string, photoUri: string | undefined): Promise<void> {
  const children = await getChildren()
  await AsyncStorage.setItem(
    KEY,
    JSON.stringify(children.map((c) => (c.id === id ? { ...c, photoUri } : c)))
  )
}

// Append a dated measurement and update the child's current weight/height to
// the most recent reading.
export async function addMeasurement(id: string, m: Measurement): Promise<void> {
  const children = await getChildren()
  const next = children.map((c) => {
    if (c.id !== id) return c
    const measurements = [...c.measurements, m].sort((a, b) =>
      a.date.localeCompare(b.date)
    )
    const latest = measurements[measurements.length - 1]
    return {
      ...c,
      measurements,
      weight_kg: latest.weight_kg,
      height_cm: latest.height_cm ?? c.height_cm,
    }
  })
  await AsyncStorage.setItem(KEY, JSON.stringify(next))
}
