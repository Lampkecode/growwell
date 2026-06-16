import { addChild, addMeasurement } from './storage'
import { setIntakeForDate, addIntakeEntry, IntakeEntry } from './intake'
import { setWaterCups } from './water'
import { pushRecentFood } from './recentFoods'
import { addCustomItem, ShoppingCategory } from './shopping'
import { toggleFood } from './mealPlanner'
import { getFoodGuide } from './foods'
import { dateToString } from './utils'
import { ActivityLevel, Allergen, Sex } from '../types'

// A rich, varied demo set: 4 example children across age bands and both sexes,
// each seeded with ~1 year of growth measurements, a year of food logs (viewable
// in the food-history screen), a populated today, recents, water, a shopping
// list, and a weekly meal plan. Exported so a test can validate the food ids.
export interface ExampleSpec {
  name: string
  ageMonths: number
  sex: Sex
  activity_level: ActivityLevel
  allergens: Allergen[]
  weight_kg: number // current
  height_cm: number // current
  monthlyWeightKg: number // approx gain per month at this age
  monthlyHeightCm: number
  foodPool: string[] // age-appropriate, allergy-safe foodIds (from data/foodNutrition.ts)
  waterCups: number
}

export const EXAMPLE_CHILDREN: ExampleSpec[] = [
  {
    name: 'Theo',
    ageMonths: 20, // toddler — under 2, so no BMI-for-age percentile
    sex: 'male',
    activity_level: 'moderate',
    allergens: [],
    weight_kg: 11.8,
    height_cm: 84,
    monthlyWeightKg: 0.18,
    monthlyHeightCm: 0.8,
    foodPool: ['banana', 'oatmeal', 'milk-whole', 'yogurt-plain', 'egg', 'sweet-potato', 'broccoli', 'apple', 'peas'],
    waterCups: 3,
  },
  {
    name: 'Mia',
    ageMonths: 58, // preschool (4–8 band); milk allergy
    sex: 'female',
    activity_level: 'active',
    allergens: ['milk'],
    weight_kg: 18.5,
    height_cm: 110,
    monthlyWeightKg: 0.18,
    monthlyHeightCm: 0.55,
    foodPool: ['banana', 'oatmeal', 'egg', 'chicken-breast', 'rice-white', 'broccoli', 'apple', 'strawberries', 'bread-wheat', 'pasta'],
    waterCups: 4,
  },
  {
    name: 'Noah',
    ageMonths: 120, // school-age (10y); peanut + tree-nut allergy
    sex: 'male',
    activity_level: 'active',
    allergens: ['peanuts', 'tree_nuts'],
    weight_kg: 31,
    height_cm: 138,
    monthlyWeightKg: 0.3,
    monthlyHeightCm: 0.5,
    foodPool: ['chicken-breast', 'rice-white', 'broccoli', 'milk-whole', 'egg', 'banana', 'apple', 'pasta', 'ground-beef', 'bread-wheat'],
    waterCups: 5,
  },
  {
    name: 'Ella',
    ageMonths: 186, // teen (~15.5y); fish allergy; iron focus for girls
    sex: 'female',
    activity_level: 'moderate',
    allergens: ['fish'],
    weight_kg: 56,
    height_cm: 163,
    monthlyWeightKg: 0.4,
    monthlyHeightCm: 0.35,
    foodPool: ['chicken-breast', 'quinoa', 'spinach', 'milk-whole', 'egg', 'banana', 'apple', 'lentils', 'greek-yogurt', 'oat-cereal'],
    waterCups: 6,
  },
]

// A small shopping list seeded for each child (allergy-neutral staples).
const SHOPPING_SEED: { name: string; category: ShoppingCategory }[] = [
  { name: 'Bananas', category: 'Produce' },
  { name: 'Oats', category: 'Grains' },
  { name: 'Chicken breast', category: 'Protein' },
  { name: 'Broccoli', category: 'Produce' },
]

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return dateToString(d)
}

// 12 monthly measurements ending today, generated backward from the current
// values (never going before the child's own birth).
function monthlyMeasurements(spec: ExampleSpec): { date: string; weight_kg: number; height_cm: number }[] {
  const count = Math.min(12, spec.ageMonths)
  const out: { date: string; weight_kg: number; height_cm: number }[] = []
  for (let k = 0; k < count; k++) {
    const d = new Date()
    d.setMonth(d.getMonth() - k)
    out.push({
      date: dateToString(d),
      weight_kg: round1(spec.weight_kg - k * spec.monthlyWeightKg),
      height_cm: round1(spec.height_cm - k * spec.monthlyHeightCm),
    })
  }
  return out
}

// A year of past food logs: daily for the last 6 weeks, then every 3rd day back
// to ~52 weeks. Each day rotates through the child's food pool.
function pastFoodDays(pool: string[]): { date: string; entries: IntakeEntry[] }[] {
  const days: { date: string; entries: IntakeEntry[] }[] = []
  const n = pool.length
  for (let d = 1; d <= 364; d++) {
    if (d > 42 && d % 3 !== 0) continue
    const start = d % n
    const entries: IntakeEntry[] = []
    for (let i = 0; i < 4; i++) entries.push({ foodId: pool[(start + i) % n], servings: 1 })
    days.push({ date: daysAgo(d), entries })
  }
  return days
}

async function seedExampleChild(spec: ExampleSpec): Promise<void> {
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

  // Growth — a year of monthly measurements.
  for (const m of monthlyMeasurements(spec)) {
    await addMeasurement(child.id, m)
  }

  // Food — a year of past days (written in parallel for speed).
  await Promise.all(pastFoodDays(spec.foodPool).map((day) => setIntakeForDate(child.id, day.date, day.entries)))

  // Today — log a few foods (also seeds recents) and set water.
  const todayFoods = spec.foodPool.slice(0, 3)
  for (const foodId of todayFoods) {
    await addIntakeEntry(child.id, foodId, 1)
    await pushRecentFood(child.id, foodId)
  }
  await setWaterCups(child.id, spec.waterCups)

  // Shopping list.
  for (const item of SHOPPING_SEED) {
    await addCustomItem(child.id, item.name, item.category)
  }

  // Weekly meal plan — a few age-valid foods across the first two days. Each
  // food is toggled on exactly once.
  const guideFoods = getFoodGuide(dateToString(dob), spec.allergens).foods.map((f) => f.name)
  for (const name of guideFoods.slice(0, 3)) {
    await toggleFood(child.id, 0, name)
  }
  for (const name of guideFoods.slice(3, 5)) {
    await toggleFood(child.id, 1, name)
  }
}

// Seeds the 4 example children (home empty state + Settings).
export async function addSampleChildren(): Promise<void> {
  for (const spec of EXAMPLE_CHILDREN) {
    await seedExampleChild(spec)
  }
}
