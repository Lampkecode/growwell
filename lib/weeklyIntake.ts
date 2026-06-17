import { FoodNutrition } from '../data/foodNutrition'
import { getIntakeForDate } from './intake'
import { sumIntake } from './intakeTotals'
import { dateToString } from './utils'

// A rolling 7-day view of calories. Children don't eat balanced every single
// day — what matters is the trend across days, so the hub shows the week, not
// just today, to take the pressure off any one day.

export interface DayCalories {
  date: string // YYYY-MM-DD
  weekday: string // single-letter label for the axis
  calories: number
  logged: boolean
  isToday: boolean
}

export interface WeeklySummary {
  days: DayCalories[] // oldest → newest, exactly 7 entries
  avgCalories: number // mean over LOGGED days only (0 if none logged)
  loggedDays: number
}

function weekdayLabel(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'narrow' })
}

// Builds the last 7 days (6 days ago → today). Average is over days that were
// actually logged, so a missed day doesn't drag the number to zero.
export async function getWeeklySummary(
  childId: string,
  foods: FoodNutrition[]
): Promise<WeeklySummary> {
  const today = dateToString(new Date())
  const days: DayCalories[] = []
  let sum = 0
  let loggedDays = 0

  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const date = dateToString(d)
    const entries = await getIntakeForDate(childId, date)
    const logged = entries.length > 0
    const calories = logged ? Math.round(sumIntake(entries, foods).calories) : 0
    if (logged) {
      sum += calories
      loggedDays++
    }
    days.push({ date, weekday: weekdayLabel(date), calories, logged, isToday: date === today })
  }

  return { days, avgCalories: loggedDays ? Math.round(sum / loggedDays) : 0, loggedDays }
}
