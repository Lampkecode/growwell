import { addChild, addMeasurement } from './storage'
import { setIntakeForDate, addIntakeEntry, IntakeEntry, MEAL_SLOTS, MealSlot } from './intake'
import { toggleFavorite } from './mealFavorites'
import { toggleDislike } from './mealDislikes'
import { addCustomMeal } from './customMeals'
import { setWaterCups, setWaterTarget } from './water'
import { setSugarGrams } from './sugar'
import { pushRecentFood } from './recentFoods'
import { addCustomItem, toggleItem, ShoppingCategory } from './shopping'
import { toggleFood } from './mealPlanner'
import { getFoodGuide } from './foods'
import { addCustomFood, CustomFoodInput } from './customFoods'
import { setGoal } from './goals'
import { setDrinks } from './alcohol'
import { dateToString } from './utils'
import { ActivityLevel, Allergen, Measurement, Sex } from '../types'

// A rich, varied demo set: six example profiles — four children across age bands
// plus two adults (Mom, 38; Grandma, 73) for whole-family use. Each is seeded
// with a full year of growth measurements, a year of detailed food logs, a
// populated today, recents, water, added-sugar, custom foods, a shopping list
// with items ticked off, and a multi-day meal plan. Dennis (overweight boy) shows
// the weight goal; the adults show the adult nutrition brackets, the weekly drink
// counter, and the kids → adults → seniors home grouping. Exported so a test can
// validate the food ids and age coverage.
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
  head_cm?: number // infants: current head circumference (cm)
  monthlyHeadCm?: number
  foodPool: string[] // age-appropriate, allergy-safe foodIds (from data/foodNutrition.ts)
  waterCups: number
  waterTarget?: number // custom daily cup goal overriding the age default
  sugarGrams?: number // today's added sugar in grams (omitted under 2)
  customFoods?: CustomFoodInput[] // parent-added foods, also logged
  shopping?: { name: string; category: ShoppingCategory }[] // per-child grocery list
  goal?: { targetWeightKg: number; startWeightKg: number } // optional weight goal
  drinks?: { beer?: number; wine?: number; liquor?: number } // this week's drinks (adults)
  mealFavorites?: string[] // MEAL_TEMPLATES ids hearted by the parent
  mealDislikes?: string[] // MEAL_TEMPLATES ids marked "not for us" (hidden)
  customMeals?: { name: string; time: MealSlot; items: { foodId: string; servings: number }[] }[]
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
    head_cm: 48,
    monthlyHeadCm: 0.15,
    foodPool: [
      'banana', 'oatmeal', 'milk-whole', 'yogurt-plain', 'egg', 'sweet-potato',
      'broccoli', 'apple', 'peas', 'avocado', 'carrot', 'pear', 'blueberries',
      'applesauce', 'oat-cereal', 'cheddar', 'pasta', 'cottage-cheese',
    ],
    waterCups: 3,
    // No sugar entry under 2 — the app nudges away from added sugar at this age.
    customFoods: [
      { name: 'Banana oat muffin', calories: 95, protein: 2, serving: '1 muffin' },
      { name: 'Veggie purée pouch', calories: 70, protein: 1, serving: '1 pouch' },
    ],
    shopping: [
      { name: 'Bananas', category: 'Produce' },
      { name: 'Whole milk', category: 'Dairy' },
      { name: 'Oats', category: 'Grains' },
      { name: 'Sweet potatoes', category: 'Produce' },
      { name: 'Plain yogurt', category: 'Dairy' },
      { name: 'Eggs', category: 'Protein' },
    ],
    mealFavorites: ['bfast-oatmeal-banana', 'lunch-chicken-rice'],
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
    foodPool: [
      'banana', 'oatmeal', 'egg', 'chicken-breast', 'rice-white', 'broccoli',
      'apple', 'strawberries', 'bread-wheat', 'pasta', 'carrot', 'peas', 'orange',
      'hummus', 'chickpeas', 'sweet-potato', 'blueberries', 'grapes', 'edamame',
      'tofu',
    ],
    waterCups: 4,
    sugarGrams: 22,
    customFoods: [
      { name: 'Oat & berry smoothie', calories: 150, protein: 4, serving: '1 cup' },
      { name: "Mom's veggie nuggets", calories: 180, protein: 9, serving: '5 pieces' },
    ],
    shopping: [
      { name: 'Strawberries', category: 'Produce' },
      { name: 'Chicken breast', category: 'Protein' },
      { name: 'Hummus', category: 'Other' },
      { name: 'Whole wheat bread', category: 'Grains' },
      { name: 'Oat milk', category: 'Dairy' },
      { name: 'Broccoli', category: 'Produce' },
      { name: 'Eggs', category: 'Protein' },
    ],
    mealFavorites: ['lunch-chicken-rice'],
    mealDislikes: ['dinner-tofu-rice'],
  },
  {
    name: 'Dennis',
    ageMonths: 120, // school-age (10y); peanut + tree-nut allergy; OVERWEIGHT demo
    sex: 'male',
    activity_level: 'moderate',
    allergens: ['peanuts', 'tree_nuts'],
    weight_kg: 39, // BMI ~19.9 at 140 cm → ~88th percentile (Overweight)
    height_cm: 140,
    monthlyWeightKg: 0.42,
    monthlyHeightCm: 0.5,
    foodPool: [
      'chicken-breast', 'rice-white', 'broccoli', 'milk-whole', 'egg', 'banana',
      'apple', 'pasta', 'ground-beef', 'bread-wheat', 'turkey', 'brown-rice',
      'green-beans', 'corn', 'greek-yogurt', 'cheddar', 'black-beans', 'oatmeal',
      'grapes', 'carrot', 'sweet-potato', 'salmon',
    ],
    waterCups: 5,
    sugarGrams: 46, // on the high side — part of the overweight story
    customFoods: [
      { name: "Grandma's turkey chili", calories: 320, protein: 24, serving: '1 bowl' },
      { name: 'Turkey & cheese wrap', calories: 280, protein: 18, serving: '1 wrap' },
    ],
    shopping: [
      { name: 'Chicken breast', category: 'Protein' },
      { name: 'Ground turkey', category: 'Protein' },
      { name: 'Brown rice', category: 'Grains' },
      { name: 'Green beans', category: 'Produce' },
      { name: 'Greek yogurt', category: 'Dairy' },
      { name: 'Apples', category: 'Produce' },
      { name: 'Black beans', category: 'Other' },
    ],
    // Paediatrician-guided: ease toward a healthier weight as he grows taller.
    goal: { targetWeightKg: 37.5, startWeightKg: 39.5 },
    mealFavorites: ['dinner-chicken-pasta', 'lunch-chicken-rice'],
    mealDislikes: ['dinner-salmon-sweet-potato'], // shows the "Hidden" list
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
    foodPool: [
      'chicken-breast', 'quinoa', 'spinach', 'milk-whole', 'egg', 'banana',
      'apple', 'lentils', 'greek-yogurt', 'oat-cereal', 'chickpeas', 'brown-rice',
      'broccoli', 'strawberries', 'almonds', 'hummus', 'edamame', 'tofu',
      'black-beans', 'avocado',
    ],
    waterCups: 6,
    waterTarget: 10, // active teen — a higher custom hydration goal than the default
    sugarGrams: 28,
    customFoods: [
      { name: 'Spinach & lentil power bowl', calories: 340, protein: 19, serving: '1 bowl' },
      { name: 'Greek yogurt protein shake', calories: 220, protein: 25, serving: '1 shake' },
    ],
    shopping: [
      { name: 'Baby spinach', category: 'Produce' },
      { name: 'Lentils', category: 'Other' },
      { name: 'Greek yogurt', category: 'Dairy' },
      { name: 'Chicken breast', category: 'Protein' },
      { name: 'Quinoa', category: 'Grains' },
      { name: 'Almonds', category: 'Other' },
      { name: 'Strawberries', category: 'Produce' },
    ],
    mealFavorites: ['lunch-lentil-rice', 'dinner-black-bean-rice'],
  },
  {
    name: 'Mom',
    ageMonths: 456, // 38 years — adult (31–50 band)
    sex: 'female',
    activity_level: 'moderate',
    allergens: [],
    weight_kg: 68,
    height_cm: 165,
    monthlyWeightKg: 0.04, // adults are weight-stable — a gentle year-long trend
    monthlyHeightCm: 0,
    foodPool: [
      'oatmeal', 'egg', 'greek-yogurt', 'chicken-breast', 'salmon', 'quinoa',
      'brown-rice', 'spinach', 'broccoli', 'banana', 'apple', 'avocado',
      'lentils', 'almonds', 'blueberries', 'sweet-potato', 'black-beans',
      'milk-2percent', 'strawberries', 'tofu',
    ],
    waterCups: 8,
    sugarGrams: 30,
    customFoods: [
      { name: 'Overnight oats', calories: 290, protein: 12, serving: '1 jar' },
      { name: 'Chicken & quinoa bowl', calories: 430, protein: 35, serving: '1 bowl' },
    ],
    shopping: [
      { name: 'Salmon fillets', category: 'Protein' },
      { name: 'Baby spinach', category: 'Produce' },
      { name: 'Greek yogurt', category: 'Dairy' },
      { name: 'Quinoa', category: 'Grains' },
      { name: 'Avocados', category: 'Produce' },
      { name: 'Almonds', category: 'Other' },
      { name: 'Eggs', category: 'Protein' },
    ],
    goal: { targetWeightKg: 65, startWeightKg: 68 },
    drinks: { wine: 2, beer: 1 }, // a few this week — under the moderate range
    mealFavorites: ['dinner-salmon-rice-broccoli'],
    customMeals: [
      {
        name: 'Sheet-pan chicken & veg',
        time: 'dinner',
        items: [
          { foodId: 'chicken-breast', servings: 1 },
          { foodId: 'broccoli', servings: 1 },
          { foodId: 'sweet-potato', servings: 1 },
        ],
      },
    ],
  },
  {
    name: 'Grandma',
    ageMonths: 876, // 73 years — senior (71+ band)
    sex: 'female',
    activity_level: 'sedentary',
    allergens: [],
    weight_kg: 62,
    height_cm: 158,
    monthlyWeightKg: 0.02,
    monthlyHeightCm: 0,
    foodPool: [
      'oatmeal', 'egg', 'salmon', 'chicken-breast', 'greek-yogurt', 'cottage-cheese',
      'banana', 'apple', 'pear', 'spinach', 'broccoli', 'sweet-potato', 'brown-rice',
      'lentils', 'black-beans', 'milk-2percent', 'blueberries', 'tofu', 'green-beans',
      'carrot',
    ],
    waterCups: 6,
    sugarGrams: 18,
    customFoods: [
      { name: 'Vegetable barley soup', calories: 190, protein: 8, serving: '1 bowl' },
      { name: 'Oatmeal with berries', calories: 230, protein: 7, serving: '1 bowl' },
    ],
    shopping: [
      { name: 'Oats', category: 'Grains' },
      { name: 'Salmon fillets', category: 'Protein' },
      { name: 'Greek yogurt', category: 'Dairy' },
      { name: 'Spinach', category: 'Produce' },
      { name: 'Pears', category: 'Produce' },
      { name: 'Lentils', category: 'Other' },
    ],
    drinks: { wine: 1 }, // a glass of wine this week
    mealFavorites: ['bfast-oatmeal-blueberry'],
    customMeals: [
      {
        name: 'Veggie barley soup',
        time: 'lunch',
        items: [
          { foodId: 'lentils', servings: 1 },
          { foodId: 'carrot', servings: 1 },
          { foodId: 'green-beans', servings: 1 },
        ],
      },
    ],
  },
]

// Fallback grocery list if a spec doesn't supply its own (allergy-neutral staples).
const DEFAULT_SHOPPING: { name: string; category: ShoppingCategory }[] = [
  { name: 'Bananas', category: 'Produce' },
  { name: 'Oats', category: 'Grains' },
  { name: 'Chicken breast', category: 'Protein' },
  { name: 'Broccoli', category: 'Produce' },
]

const DAYS_PER_MONTH = 30.44

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return dateToString(d)
}

function plusDays(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return dateToString(d)
}

// A year of growth measurements: fortnightly for the recent ~2 months then
// monthly back to ~12 months, generated backward along a steady trajectory from
// the current values (never before the child's own birth). The denser recent
// points make the trend line read richly on the growth screen.
function measurementSchedule(spec: ExampleSpec): Measurement[] {
  const maxDays = spec.ageMonths * DAYS_PER_MONTH
  const daysList = [0, 14, 28, 42, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 364]
  return daysList
    .filter((d) => d <= maxDays)
    .map((d) => {
      const months = d / DAYS_PER_MONTH
      return {
        date: daysAgo(d),
        weight_kg: round1(spec.weight_kg - months * spec.monthlyWeightKg),
        height_cm: round1(spec.height_cm - months * spec.monthlyHeightCm),
        ...(spec.head_cm != null
          ? { head_cm: round1(spec.head_cm - months * (spec.monthlyHeadCm ?? 0)) }
          : {}),
      }
    })
}

// A detailed year of past food logs: every day for the last 7 weeks, then every
// other day back to ~52 weeks. Each day logs 3–5 foods at varied servings (some
// half, some double) and occasionally a parent-added custom food, so the history
// screen and weekly calorie view show real depth and variety.
function pastFoodDays(pool: string[], customIds: string[]): { date: string; entries: IntakeEntry[] }[] {
  const days: { date: string; entries: IntakeEntry[] }[] = []
  const n = pool.length
  for (let d = 1; d <= 364; d++) {
    if (d > 49 && d % 2 !== 0) continue
    const start = (d * 2) % n
    const count = 3 + (d % 3) // 3–5 foods that day
    const entries: IntakeEntry[] = []
    for (let i = 0; i < count; i++) {
      const servings = i === 0 ? 1 : d % 4 === 0 ? 0.5 : d % 5 === 0 ? 2 : 1
      entries.push({ foodId: pool[(start + i) % n], servings, meal: MEAL_SLOTS[i % MEAL_SLOTS.length] })
    }
    // Sprinkle a custom food into roughly every tenth recent day.
    if (customIds.length > 0 && d % 10 === 0) {
      entries.push({ foodId: customIds[(d / 10) % customIds.length], servings: 1 })
    }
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

  // Growth — a year of measurements (dense recent, monthly back to a year).
  for (const m of measurementSchedule(spec)) {
    await addMeasurement(child.id, m)
  }

  // Parent-added custom foods — created first so they can appear in the logs.
  const customIds: string[] = []
  for (const input of spec.customFoods ?? []) {
    const food = await addCustomFood(input)
    customIds.push(food.id)
  }

  // Food — a detailed year of past days (written in parallel for speed).
  await Promise.all(
    pastFoodDays(spec.foodPool, customIds).map((day) => setIntakeForDate(child.id, day.date, day.entries))
  )

  // Today — log a handful of foods plus a custom one, seeding recents too.
  const todayFoods = [...spec.foodPool.slice(0, 4), ...customIds.slice(0, 1)]
  for (const foodId of todayFoods) {
    await addIntakeEntry(child.id, foodId, 1)
    await pushRecentFood(child.id, foodId)
  }
  await setWaterCups(child.id, spec.waterCups)
  if (spec.waterTarget != null) {
    await setWaterTarget(child.id, spec.waterTarget)
  }
  if (spec.sugarGrams != null) {
    await setSugarGrams(child.id, spec.sugarGrams)
  }
  if (spec.drinks) {
    await setDrinks(child.id, {
      beer: spec.drinks.beer ?? 0,
      wine: spec.drinks.wine ?? 0,
      liquor: spec.drinks.liquor ?? 0,
    })
  }

  // Shopping list — per-child items; tick a couple off to show progress.
  const list = spec.shopping ?? DEFAULT_SHOPPING
  let items: Awaited<ReturnType<typeof addCustomItem>> = []
  for (const item of list) {
    items = await addCustomItem(child.id, item.name, item.category)
  }
  for (const item of items.slice(0, 2)) {
    await toggleItem(child.id, item.id)
  }

  // Weekly meal plan — fill the first four days with age-valid, allergy-safe
  // foods. Each food is toggled on exactly once per day.
  const guideFoods = getFoodGuide(dateToString(dob), spec.allergens).foods.map((f) => f.name)
  const perDay = 3
  for (let day = 0; day < 4; day++) {
    for (const name of guideFoods.slice(day * perDay, day * perDay + perDay)) {
      await toggleFood(child.id, day, name)
    }
  }

  // Optional parent-set weight goal (Dennis, to show off the goal feature).
  if (spec.goal) {
    await setGoal(child.id, {
      targetWeightKg: spec.goal.targetWeightKg,
      startWeightKg: spec.goal.startWeightKg,
      targetDate: plusDays(180),
      createdAt: new Date().toISOString(),
    })
  }

  // Meal preferences — favourites, "not for us" dislikes, and parent-built meals,
  // so the Meals tab demonstrates those features on a fresh demo.
  for (const mealId of spec.mealFavorites ?? []) await toggleFavorite(child.id, mealId)
  for (const mealId of spec.mealDislikes ?? []) await toggleDislike(child.id, mealId)
  for (const meal of spec.customMeals ?? []) await addCustomMeal(child.id, meal)
}

// Seeds the 4 example children (home empty state + Settings).
export async function addSampleChildren(): Promise<void> {
  for (const spec of EXAMPLE_CHILDREN) {
    await seedExampleChild(spec)
  }
}
