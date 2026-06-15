import { addChild, addMeasurement } from './storage'
import { dateToString } from './utils'
import { ActivityLevel, Allergen, Sex } from '../types'

interface Sample {
  name: string
  months: number
  weight_kg: number
  height_cm?: number
  sex: Sex
  activity_level: ActivityLevel
  allergens: Allergen[]
}

// A diverse set that demonstrates each age band, the sex differences, and
// allergy filtering — useful for first-run users and for testing.
const SAMPLES: Sample[] = [
  { name: 'Mia', months: 4, weight_kg: 6, height_cm: 63, sex: 'female', activity_level: 'moderate', allergens: [] },
  { name: 'Ava', months: 30, weight_kg: 13, height_cm: 91, sex: 'female', activity_level: 'active', allergens: ['milk'] },
  { name: 'Noah', months: 78, weight_kg: 22, height_cm: 119, sex: 'male', activity_level: 'active', allergens: ['peanuts', 'tree_nuts'] },
  { name: 'Maya', months: 190, weight_kg: 55, height_cm: 165, sex: 'female', activity_level: 'moderate', allergens: ['fish'] },
]

function monthsAgo(n: number): string {
  const d = new Date()
  d.setMonth(d.getMonth() - n)
  return dateToString(d)
}

// TJ: fully-populated test child with 12 months of growth history.
export async function addTJTestChild(): Promise<void> {
  const dob = new Date()
  dob.setMonth(dob.getMonth() - 50) // ~4 years 2 months old
  const tj = await addChild({
    name: 'TJ',
    birth_date: dateToString(dob),
    weight_kg: 17.2,
    height_cm: 103,
    sex: 'male',
    activity_level: 'active',
    allergens: ['eggs', 'wheat'],
  })
  const history: { mo: number; weight_kg: number; height_cm: number }[] = [
    { mo: 12, weight_kg: 14.2, height_cm: 96.5 },
    { mo: 10, weight_kg: 14.8, height_cm: 98.0 },
    { mo: 8,  weight_kg: 15.3, height_cm: 99.5 },
    { mo: 6,  weight_kg: 15.7, height_cm: 101.0 },
    { mo: 4,  weight_kg: 16.1, height_cm: 102.0 },
    { mo: 2,  weight_kg: 16.7, height_cm: 102.5 },
  ]
  for (const h of history) {
    const d = new Date()
    d.setMonth(d.getMonth() - h.mo)
    await addMeasurement(tj.id, { date: dateToString(d), weight_kg: h.weight_kg, height_cm: h.height_cm })
  }
}

export async function addSampleChildren(): Promise<void> {
  for (const s of SAMPLES) {
    await addChild({
      name: s.name,
      birth_date: monthsAgo(s.months),
      weight_kg: s.weight_kg,
      height_cm: s.height_cm,
      sex: s.sex,
      activity_level: s.activity_level,
      allergens: s.allergens,
    })
  }
}
