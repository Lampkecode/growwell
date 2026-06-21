import * as Notifications from 'expo-notifications'
import { ReminderSettings } from './settings'
import { pickByDay } from './dayOfYear'

export interface ReminderSpec {
  key: string
  title: string
  body: string
  trigger:
    | { kind: 'daily'; hour: number; minute: number }
    | { kind: 'monthly'; day: number; hour: number; minute: number }
    | { kind: 'weekly'; weekday: number; hour: number; minute: number } // weekday 1=Sun
}

// A few bodies per reminder so the copy rotates daily and doesn't feel canned.
const COPY: Record<string, string[]> = {
  water: [
    'Time to offer your child some water.',
    'Hydration check — offer a cup of water.',
    'A good moment for a water break.',
  ],
  waterTopUp: [
    'Afternoon water top-up — offer another cup.',
    'Halfway through the day — time for more water.',
    'Keep hydration steady with an afternoon drink.',
  ],
  vitaminD: [
    'A daily vitamin D supplement is often recommended — check with your doctor.',
    'Vitamin D time — a little sunshine or a supplement helps bones.',
    "Don't forget today's vitamin D.",
  ],
  windDown: [
    'Winding down — go easy on sugary snacks before bed.',
    'Added-sugar check: how did today look? Keep evenings light.',
    'A calm end to the day — water or milk beats a sugary treat now.',
  ],
  'meal-breakfast': [
    'Log what the kids ate to stay on track today.',
    'Breakfast logged? A quick tap keeps the day accurate.',
    'Start the day right — log breakfast.',
  ],
  'meal-lunch': [
    "Don't forget to log lunch — keep those targets in sight.",
    'Lunchtime — tap in what was eaten.',
    'A quick lunch log keeps today on track.',
  ],
  'meal-dinner': [
    "Log dinner to complete today's nutrition picture.",
    'Dinner done? Log it to round out the day.',
    "Finish today's log with dinner.",
  ],
}

function parseTime(hhmm: string): { hour: number; minute: number } {
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10))
  return {
    hour: Number.isFinite(h) ? h : 9,
    minute: Number.isFinite(m) ? m : 0,
  }
}

// Pure: maps reminder settings to notification specs (tested). `now` seeds the
// daily copy rotation; it defaults to today so callers needn't pass it.
export function buildReminderRequests(r: ReminderSettings, now: Date = new Date()): ReminderSpec[] {
  if (r.paused) return [] // master pause — silence everything, keep the toggles
  const specs: ReminderSpec[] = []
  const body = (key: string) => pickByDay(COPY[key], now)

  if (r.water) {
    const { hour, minute } = parseTime(r.waterTime)
    specs.push({
      key: 'water',
      title: 'Hydration check 💧',
      body: body('water'),
      trigger: { kind: 'daily', hour, minute },
    })
  }

  if (r.waterTopUp) {
    const { hour, minute } = parseTime(r.waterTopUpTime)
    specs.push({
      key: 'waterTopUp',
      title: 'Water top-up 💧',
      body: body('waterTopUp'),
      trigger: { kind: 'daily', hour, minute },
    })
  }

  if (r.vitaminD) {
    const { hour, minute } = parseTime(r.vitaminDTime)
    specs.push({
      key: 'vitaminD',
      title: 'Vitamin D 🌞',
      body: body('vitaminD'),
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
      body: body('meal-breakfast'),
      trigger: { kind: 'daily', hour: breakfast.hour, minute: breakfast.minute },
    })
    const lunch = parseTime(r.lunchTime)
    specs.push({
      key: 'meal-lunch',
      title: 'Lunch time! 🥗',
      body: body('meal-lunch'),
      trigger: { kind: 'daily', hour: lunch.hour, minute: lunch.minute },
    })
    const dinner = parseTime(r.dinnerTime)
    specs.push({
      key: 'meal-dinner',
      title: 'Dinner time! 🍽️',
      body: body('meal-dinner'),
      trigger: { kind: 'daily', hour: dinner.hour, minute: dinner.minute },
    })
  }

  if (r.windDown) {
    const { hour, minute } = parseTime(r.windDownTime)
    specs.push({
      key: 'windDown',
      title: 'Evening wind-down 🌙',
      body: body('windDown'),
      trigger: { kind: 'daily', hour, minute },
    })
  }

  if (r.weeklyReview) {
    specs.push({
      key: 'weeklyReview',
      title: 'Your week in review 📅',
      body: 'Take a moment to look back on the week and plan the next one.',
      trigger: { kind: 'weekly', weekday: 1, hour: 18, minute: 0 }, // Sunday 6pm
    })
  }

  return specs
}

// A short label per reminder key for the Settings summary line.
const REMINDER_LABEL: Record<string, string> = {
  water: 'Water',
  waterTopUp: 'Water top-up',
  vitaminD: 'Vitamin D',
  weighIn: 'Weigh-in',
  'meal-breakfast': 'Breakfast',
  'meal-lunch': 'Lunch',
  'meal-dinner': 'Dinner',
  windDown: 'Wind-down',
  weeklyReview: 'Weekly review',
}

// Pure: the soonest upcoming reminder from now, as a friendly label + time
// ("Lunch", "12:00"). Daily specs roll to tomorrow if already past today; the
// monthly weigh-in is treated as a daily-time candidate (good enough to preview
// the next nudge). Returns null when nothing is scheduled.
export function nextReminder(
  specs: ReminderSpec[],
  now: Date = new Date()
): { label: string; time: string } | null {
  if (specs.length === 0) return null
  const nowMins = now.getHours() * 60 + now.getMinutes()
  let best: { spec: ReminderSpec; wait: number } | null = null
  for (const spec of specs) {
    const mins = spec.trigger.hour * 60 + spec.trigger.minute
    const wait = mins >= nowMins ? mins - nowMins : mins + 1440 - nowMins // wrap to tomorrow
    if (!best || wait < best.wait) best = { spec, wait }
  }
  if (!best) return null
  const { hour, minute } = best.spec.trigger
  const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  return { label: REMINDER_LABEL[best.spec.key] ?? best.spec.key, time }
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
    const t = spec.trigger
    const trigger =
      t.kind === 'daily'
        ? {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: t.hour,
            minute: t.minute,
          }
        : t.kind === 'weekly'
          ? {
              type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
              weekday: t.weekday,
              hour: t.hour,
              minute: t.minute,
            }
          : {
              type: Notifications.SchedulableTriggerInputTypes.MONTHLY,
              day: t.day,
              hour: t.hour,
              minute: t.minute,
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
