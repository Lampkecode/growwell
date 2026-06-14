import { addChild } from './storage'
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
