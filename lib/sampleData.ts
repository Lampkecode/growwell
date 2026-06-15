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

interface MeasurePoint {
  mo: number // months ago
  weight_kg: number
  height_cm: number
}

interface TestChildSpec {
  name: string
  ageMonths: number
  weight_kg: number // current
  height_cm: number // current
  sex: Sex
  activity_level: ActivityLevel
  allergens: Allergen[]
  history: MeasurePoint[]
}

// Adds one fully-populated test child plus its dated growth history.
async function addTestChild(spec: TestChildSpec): Promise<void> {
  const dob = new Date()
  dob.setMonth(dob.getMonth() - spec.ageMonths)
  const child = await addChild({
    name: spec.name,
    birth_date: dateToString(dob),
    weight_kg: spec.weight_kg,
    height_cm: spec.height_cm,
    sex: spec.sex,
    activity_level: spec.activity_level,
    allergens: spec.allergens,
  })
  for (const h of spec.history) {
    const d = new Date()
    d.setMonth(d.getMonth() - h.mo)
    await addMeasurement(child.id, { date: dateToString(d), weight_kg: h.weight_kg, height_cm: h.height_cm })
  }
}

// TJ: fully-populated test child (~4y 2m) with 12 months of growth history.
export async function addTJTestChild(): Promise<void> {
  await addTestChild({
    name: 'TJ',
    ageMonths: 50,
    weight_kg: 17.2,
    height_cm: 103,
    sex: 'male',
    activity_level: 'active',
    allergens: ['eggs', 'wheat'],
    history: [
      { mo: 12, weight_kg: 14.2, height_cm: 96.5 },
      { mo: 10, weight_kg: 14.8, height_cm: 98.0 },
      { mo: 8, weight_kg: 15.3, height_cm: 99.5 },
      { mo: 6, weight_kg: 15.7, height_cm: 101.0 },
      { mo: 4, weight_kg: 16.1, height_cm: 102.0 },
      { mo: 2, weight_kg: 16.7, height_cm: 102.5 },
    ],
  })
}

// Three more test children, spread across age brackets so the app's
// age-dependent output (targets, food suggestions, BMI-for-age) is exercised:
// a toddler (<2 → no BMI percentile), a school-age girl, and a teen girl.
// Each has six monthly measurements (~6 months of history).
const MORE_TEST_CHILDREN: TestChildSpec[] = [
  {
    name: 'Leo',
    ageMonths: 20, // toddler band (13–47 mo)
    weight_kg: 11.6,
    height_cm: 84,
    sex: 'male',
    activity_level: 'moderate',
    allergens: [],
    history: [
      { mo: 6, weight_kg: 10.2, height_cm: 78.5 },
      { mo: 5, weight_kg: 10.5, height_cm: 79.8 },
      { mo: 4, weight_kg: 10.8, height_cm: 81.0 },
      { mo: 3, weight_kg: 11.0, height_cm: 82.0 },
      { mo: 2, weight_kg: 11.2, height_cm: 82.8 },
      { mo: 1, weight_kg: 11.4, height_cm: 83.5 },
    ],
  },
  {
    name: 'Sofia',
    ageMonths: 108, // school-age band (9 years)
    weight_kg: 29.0,
    height_cm: 134,
    sex: 'female',
    activity_level: 'active',
    allergens: ['milk'],
    history: [
      { mo: 6, weight_kg: 27.2, height_cm: 131.0 },
      { mo: 5, weight_kg: 27.6, height_cm: 131.6 },
      { mo: 4, weight_kg: 28.0, height_cm: 132.2 },
      { mo: 3, weight_kg: 28.3, height_cm: 132.8 },
      { mo: 2, weight_kg: 28.6, height_cm: 133.4 },
      { mo: 1, weight_kg: 28.8, height_cm: 133.7 },
    ],
  },
  {
    name: 'Aria',
    ageMonths: 180, // teen band (15 years; iron focus for girls)
    weight_kg: 55.0,
    height_cm: 163,
    sex: 'female',
    activity_level: 'moderate',
    allergens: ['tree_nuts'],
    history: [
      { mo: 6, weight_kg: 52.5, height_cm: 161.5 },
      { mo: 5, weight_kg: 53.0, height_cm: 162.0 },
      { mo: 4, weight_kg: 53.6, height_cm: 162.4 },
      { mo: 3, weight_kg: 54.1, height_cm: 162.7 },
      { mo: 2, weight_kg: 54.5, height_cm: 162.9 },
      { mo: 1, weight_kg: 54.8, height_cm: 163.0 },
    ],
  },
]

// Adds Leo, Sofia, and Aria — three test kids across different age brackets.
export async function addMoreTestChildren(): Promise<void> {
  for (const spec of MORE_TEST_CHILDREN) {
    await addTestChild(spec)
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
