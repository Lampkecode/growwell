jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { DAILY: 'daily', MONTHLY: 'monthly' },
}))

import { buildReminderRequests } from './reminders'
import { ReminderSettings } from './settings'

const off: ReminderSettings = {
  water: false,
  waterTime: '10:00',
  vitaminD: false,
  vitaminDTime: '09:00',
  weighIn: false,
  mealtime: false,
  breakfastTime: '08:00',
  lunchTime: '12:00',
  dinnerTime: '18:00',
}

describe('buildReminderRequests', () => {
  it('returns nothing when all reminders are off', () => {
    expect(buildReminderRequests(off)).toEqual([])
  })

  it('schedules a daily water reminder at the chosen time', () => {
    const specs = buildReminderRequests({ ...off, water: true, waterTime: '14:30' })
    expect(specs).toHaveLength(1)
    expect(specs[0].key).toBe('water')
    expect(specs[0].trigger).toEqual({ kind: 'daily', hour: 14, minute: 30 })
  })

  it('schedules a monthly weigh-in reminder', () => {
    const specs = buildReminderRequests({ ...off, weighIn: true })
    expect(specs[0].trigger).toMatchObject({ kind: 'monthly', day: 1 })
  })

  it('can schedule several at once', () => {
    const specs = buildReminderRequests({ ...off, water: true, vitaminD: true, weighIn: true })
    expect(specs.map((s) => s.key)).toEqual(['water', 'vitaminD', 'weighIn'])
  })

  it('schedules three meal-time reminders at configured times', () => {
    const specs = buildReminderRequests({
      ...off,
      mealtime: true,
      breakfastTime: '07:30',
      lunchTime: '12:15',
      dinnerTime: '18:00',
    })
    expect(specs.map((s) => s.key)).toEqual(['meal-breakfast', 'meal-lunch', 'meal-dinner'])
    expect(specs[0].trigger).toEqual({ kind: 'daily', hour: 7, minute: 30 })
    expect(specs[1].trigger).toEqual({ kind: 'daily', hour: 12, minute: 15 })
    expect(specs[2].trigger).toEqual({ kind: 'daily', hour: 18, minute: 0 })
  })
})
