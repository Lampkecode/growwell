jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import { getWeeklySummary } from './weeklyIntake'
import { setIntakeForDate } from './intake'
import { dateToString } from './utils'
import { FoodNutrition } from '../data/foodNutrition'

// One fake food worth 100 kcal so the maths is easy to assert.
const FOODS: FoodNutrition[] = [
  {
    id: 'x',
    name: 'X',
    serving: '1',
    calories: 100,
    protein: 0,
    fat: 0,
    saturatedFat: 0,
    carbs: 0,
    sugar: 0,
    fiber: 0,
    calcium: 0,
    iron: 0,
    vitaminA: 0,
    vitaminC: 0,
    vitaminD: 0,
    zinc: 0,
    potassium: 0,
    sodium: 0,
  },
]

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return dateToString(d)
}

beforeEach(async () => {
  await AsyncStorage.clear()
})

describe('weekly summary', () => {
  it('returns 7 days with the last one flagged today', async () => {
    const s = await getWeeklySummary('c1', FOODS)
    expect(s.days).toHaveLength(7)
    expect(s.days[6].isToday).toBe(true)
    expect(s.days[6].date).toBe(dateToString(new Date()))
  })

  it('starts empty', async () => {
    const s = await getWeeklySummary('c1', FOODS)
    expect(s.loggedDays).toBe(0)
    expect(s.avgCalories).toBe(0)
  })

  it('averages over logged days only', async () => {
    await setIntakeForDate('c1', daysAgo(0), [{ foodId: 'x', servings: 2 }]) // 200
    await setIntakeForDate('c1', daysAgo(2), [{ foodId: 'x', servings: 1 }]) // 100

    const s = await getWeeklySummary('c1', FOODS)
    expect(s.loggedDays).toBe(2)
    expect(s.avgCalories).toBe(150) // (200 + 100) / 2, not /7
    expect(s.days[6].calories).toBe(200)
    expect(s.days[6].logged).toBe(true)
    expect(s.days[5].logged).toBe(false)
  })

  it('ignores days outside the 7-day window', async () => {
    await setIntakeForDate('c1', daysAgo(9), [{ foodId: 'x', servings: 5 }])
    const s = await getWeeklySummary('c1', FOODS)
    expect(s.loggedDays).toBe(0)
  })
})
