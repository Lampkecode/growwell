import * as Notifications from 'expo-notifications'
import { ReminderSettings } from './settings'

export interface ReminderSpec {
  key: string
  title: string
  body: string
  trigger:
    | { kind: 'daily'; hour: number; minute: number }
    | { kind: 'monthly'; day: number; hour: number; minute: number }
}

function parseTime(hhmm: string): { hour: number; minute: number } {
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10))
  return {
    hour: Number.isFinite(h) ? h : 9,
    minute: Number.isFinite(m) ? m : 0,
  }
}

// Pure: maps reminder settings to notification specs (tested).
export function buildReminderRequests(r: ReminderSettings): ReminderSpec[] {
  const specs: ReminderSpec[] = []

  if (r.water) {
    const { hour, minute } = parseTime(r.waterTime)
    specs.push({
      key: 'water',
      title: 'Hydration check 💧',
      body: 'Time to offer your child some water.',
      trigger: { kind: 'daily', hour, minute },
    })
  }

  if (r.vitaminD) {
    const { hour, minute } = parseTime(r.vitaminDTime)
    specs.push({
      key: 'vitaminD',
      title: 'Vitamin D 🌞',
      body: 'A daily vitamin D supplement is often recommended — check with your doctor.',
      trigger: { kind: 'daily', hour, minute },
    })
  }

  if (r.weighIn) {
    specs.push({
      key: 'weighIn',
      title: 'Monthly check-in 📏',
      body: "Log this month's weight and height to keep the growth trend up to date.",
      trigger: { kind: 'monthly', day: 1, hour: 9, minute: 0 },
    })
  }

  if (r.mealtime) {
    const breakfast = parseTime(r.breakfastTime)
    specs.push({
      key: 'meal-breakfast',
      title: 'Breakfast time! 🥣',
      body: 'Log what the kids ate to stay on track today.',
      trigger: { kind: 'daily', hour: breakfast.hour, minute: breakfast.minute },
    })
    const lunch = parseTime(r.lunchTime)
    specs.push({
      key: 'meal-lunch',
      title: 'Lunch time! 🥗',
      body: "Don't forget to log lunch — keep those targets in sight.",
      trigger: { kind: 'daily', hour: lunch.hour, minute: lunch.minute },
    })
    const dinner = parseTime(r.dinnerTime)
    specs.push({
      key: 'meal-dinner',
      title: 'Dinner time! 🍽️',
      body: "Log dinner to complete today's nutrition picture.",
      trigger: { kind: 'daily', hour: dinner.hour, minute: dinner.minute },
    })
  }

  return specs
}

// IO: reschedules all local notifications to match the current settings.
// Returns false if notification permission was denied.
export async function syncReminders(r: ReminderSettings): Promise<boolean> {
  const specs = buildReminderRequests(r)
  await Notifications.cancelAllScheduledNotificationsAsync()
  if (specs.length === 0) return true

  const { status } = await Notifications.requestPermissionsAsync()
  if (status !== 'granted') return false

  for (const spec of specs) {
    const trigger =
      spec.trigger.kind === 'daily'
        ? {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: spec.trigger.hour,
            minute: spec.trigger.minute,
          }
        : {
            type: Notifications.SchedulableTriggerInputTypes.MONTHLY,
            day: spec.trigger.day,
            hour: spec.trigger.hour,
            minute: spec.trigger.minute,
          }
    await Notifications.scheduleNotificationAsync({
      content: { title: spec.title, body: spec.body },
      trigger: trigger as Notifications.NotificationTriggerInput,
    })
  }
  return true
}

// Fires a one-off notification a couple of seconds from now so a parent can
// confirm reminders actually reach their device. Returns false if denied.
export async function sendTestReminder(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync()
  if (status !== 'granted') return false
  await Notifications.scheduleNotificationAsync({
    content: { title: 'GrowWell', body: 'Test reminder — notifications are working ✅' },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 2,
    } as Notifications.NotificationTriggerInput,
  })
  return true
}
