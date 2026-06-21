jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { DAILY: 'daily', WEEKLY: 'weekly', MONTHLY: 'monthly', TIME_INTERVAL: 'timeInterval' },
  requestPermissionsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  cancelAllScheduledNotificationsAsync: jest.fn(),
}))

import * as Notifications from 'expo-notifications'
import { buildReminderRequests, nextReminder, sendTestReminder } from './reminders'
import { ReminderSettings } from './settings'

const off: ReminderSettings = {
  paused: false,
  water: false,
  waterTime: '10:00',
  waterTopUp: false,
  waterTopUpTime: '15:00',
  vitaminD: false,
  vitaminDTime: '09:00',
  weighIn: false,
  mealtime: false,
  breakfastTime: '08:00',
  lunchTime: '12:00',
  dinnerTime: '18:00',
  windDown: false,
  windDownTime: '19:30',
  weeklyReview: false,
}

describe('buildReminderRequests', () => {
  it('returns nothing when all reminders are off', () => {
    expect(buildReminderRequests(off)).toEqual([])
  })

  it('returns nothing when paused, even with reminders on', () => {
    const specs = buildReminderRequests({ ...off, paused: true, water: true, vitaminD: true, mealtime: true })
    expect(specs).toEqual([])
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

  it('schedules an afternoon water top-up at the chosen time', () => {
    const specs = buildReminderRequests({ ...off, waterTopUp: true, waterTopUpTime: '15:30' })
    expect(specs).toHaveLength(1)
    expect(specs[0].key).toBe('waterTopUp')
    expect(specs[0].trigger).toEqual({ kind: 'daily', hour: 15, minute: 30 })
  })

  it('schedules a weekly review on Sunday evening', () => {
    const specs = buildReminderRequests({ ...off, weeklyReview: true })
    expect(specs).toHaveLength(1)
    expect(specs[0].key).toBe('weeklyReview')
    expect(specs[0].trigger).toEqual({ kind: 'weekly', weekday: 1, hour: 18, minute: 0 })
  })

  it('schedules an evening wind-down at the chosen time', () => {
    const specs = buildReminderRequests({ ...off, windDown: true, windDownTime: '20:00' })
    expect(specs).toHaveLength(1)
    expect(specs[0].key).toBe('windDown')
    expect(specs[0].trigger).toEqual({ kind: 'daily', hour: 20, minute: 0 })
  })

  it('rotates reminder copy by day but stays stable within a day', () => {
    const on: ReminderSettings = { ...off, water: true }
    const d1a = buildReminderRequests(on, new Date(2026, 0, 1))[0].body
    const d1b = buildReminderRequests(on, new Date(2026, 0, 1))[0].body
    expect(d1a).toBe(d1b)
    const bodies = new Set(
      Array.from({ length: 6 }, (_, k) => buildReminderRequests(on, new Date(2026, 0, 1 + k))[0].body)
    )
    expect(bodies.size).toBeGreaterThan(1)
  })
})

describe('nextReminder', () => {
  const at = (h: number, m = 0) => new Date(2026, 5, 15, h, m)

  it('returns null when nothing is scheduled', () => {
    expect(nextReminder([], at(8))).toBeNull()
  })

  it('picks the soonest still-upcoming reminder today', () => {
    const specs = buildReminderRequests({
      ...off,
      mealtime: true,
      breakfastTime: '08:00',
      lunchTime: '12:00',
      dinnerTime: '18:00',
    })
    expect(nextReminder(specs, at(10))).toEqual({ label: 'Lunch', time: '12:00' })
  })

  it('wraps to the earliest tomorrow when all are past', () => {
    const specs = buildReminderRequests({
      ...off,
      mealtime: true,
      breakfastTime: '08:00',
      lunchTime: '12:00',
      dinnerTime: '18:00',
    })
    expect(nextReminder(specs, at(20))).toEqual({ label: 'Breakfast', time: '08:00' })
  })
})

describe('sendTestReminder', () => {
  beforeEach(() => jest.clearAllMocks())

  it('schedules a one-off notification when permission is granted', async () => {
    ;(Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'granted' })
    expect(await sendTestReminder()).toBe(true)
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1)
  })

  it('returns false and schedules nothing when permission is denied', async () => {
    ;(Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'denied' })
    expect(await sendTestReminder()).toBe(false)
    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled()
  })
})
