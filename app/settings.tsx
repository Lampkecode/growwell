import { useCallback, useRef, useState } from 'react'
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native'
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker'
import Constants from 'expo-constants'
import { useFocusEffect, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import Segmented from '../components/Segmented'
import {
  getSettings,
  updateSettings,
  WeightUnit,
  HeightUnit,
  SortBy,
  ReminderSettings,
} from '../lib/settings'
import { ActivityLevel } from '../types'
import { syncReminders, sendTestReminder, buildReminderRequests, nextReminder } from '../lib/reminders'
import { clearAllChildren, getChildren } from '../lib/storage'
import { addSampleChildren } from '../lib/sampleData'
import { exportData, importData, getLastBackupAt, backupDue, getBackupSummary } from '../lib/backup'
import { timeAgo } from '../lib/utils'
import { TERMS_URL, PRIVACY_URL, SUPPORT_EMAIL } from '../lib/legal'
import { useSubscription } from '../components/SubscriptionProvider'
import { colors, radius, shadow } from '../lib/theme'

const DEFAULT_REMINDERS: ReminderSettings = {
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

type PickerKey = 'water' | 'waterTopUp' | 'vitaminD' | 'breakfast' | 'lunch' | 'dinner' | 'windDown'

function timeToDate(hhmm: string): Date {
  const [h, m] = hhmm.split(':').map(Number)
  const d = new Date()
  d.setHours(h || 0, m || 0, 0, 0)
  return d
}

function dateToTime(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function displayTime(hhmm: string): string {
  return timeToDate(hhmm).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

function pickerValue(key: PickerKey, r: ReminderSettings): string {
  if (key === 'water') return r.waterTime
  if (key === 'waterTopUp') return r.waterTopUpTime
  if (key === 'vitaminD') return r.vitaminDTime
  if (key === 'breakfast') return r.breakfastTime
  if (key === 'lunch') return r.lunchTime
  if (key === 'windDown') return r.windDownTime
  return r.dinnerTime
}

function applyPickerChange(key: PickerKey, time: string, r: ReminderSettings): ReminderSettings {
  if (key === 'water') return { ...r, waterTime: time }
  if (key === 'waterTopUp') return { ...r, waterTopUpTime: time }
  if (key === 'vitaminD') return { ...r, vitaminDTime: time }
  if (key === 'breakfast') return { ...r, breakfastTime: time }
  if (key === 'lunch') return { ...r, lunchTime: time }
  if (key === 'windDown') return { ...r, windDownTime: time }
  return { ...r, dinnerTime: time }
}

const APP_VERSION = Constants.expoConfig?.version ?? '1.0'
const BUILD_NUMBER = Constants.expoConfig?.ios?.buildNumber ?? null
const APP_STORE_ID = '6780671839'
const APP_STORE_URL = `https://apps.apple.com/app/id${APP_STORE_ID}`
const APP_REVIEW_URL = `${APP_STORE_URL}?action=write-review`

export default function SettingsScreen() {
  const router = useRouter()
  // Return to the existing Home screen. Settings is pushed on top of index, so
  // dismiss back to it instead of router.replace('/') — replacing would stack a
  // SECOND index and leave a phantom "index" back button in the header.
  const goHome = () => (router.canDismiss() ? router.dismissAll() : router.replace('/'))
  const { isPremium, activePlan, products, manage, restore } = useSubscription()
  const [unit, setUnit] = useState<WeightUnit>('kg')
  const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm')
  const [sortBy, setSortBy] = useState<SortBy>('recent')
  const [defaultActivity, setDefaultActivity] = useState<ActivityLevel>('moderate')
  const [showHomeReminders, setShowHomeReminders] = useState(true)
  const [reminders, setReminders] = useState<ReminderSettings>(DEFAULT_REMINDERS)
  const [picker, setPicker] = useState<PickerKey | null>(null)
  // True once the OS reports notifications are blocked, so reminders silently
  // won't fire — we surface a one-tap route into system Settings.
  const [notifBlocked, setNotifBlocked] = useState(false)
  const [lastBackup, setLastBackup] = useState<string | null>(null)
  const [hasData, setHasData] = useState(false)
  const [backupInfo, setBackupInfo] = useState<{ profiles: number; bytes: number } | null>(null)

  useFocusEffect(
    useCallback(() => {
      getSettings().then((s) => {
        setUnit(s.weightUnit)
        setHeightUnit(s.heightUnit)
        setSortBy(s.sortBy)
        setDefaultActivity(s.defaultActivity)
        setShowHomeReminders(s.showHomeReminders)
        setReminders(s.reminders)
      })
      getLastBackupAt().then(setLastBackup)
      getChildren().then((c) => setHasData(c.length > 0))
      getBackupSummary().then(setBackupInfo)
    }, [])
  )

  async function changeHomeReminders(next: boolean) {
    setShowHomeReminders(next)
    await updateSettings({ showHomeReminders: next })
  }

  // Notifications are blocked at the OS level: offer a one-tap jump to Settings
  // instead of leaving the parent at a dead end.
  function notificationsBlockedAlert(title: string) {
    setNotifBlocked(true)
    Alert.alert(title, 'Allow notifications for GrowWell in Settings to receive reminders.', [
      { text: 'Not now', style: 'cancel' },
      { text: 'Open Settings', onPress: () => Linking.openSettings() },
    ])
  }

  async function applyReminders(next: ReminderSettings) {
    setReminders(next)
    await updateSettings({ reminders: next })
    const anyOn =
      next.water ||
      next.waterTopUp ||
      next.vitaminD ||
      next.weighIn ||
      next.mealtime ||
      next.windDown ||
      next.weeklyReview
    const ok = await syncReminders(next)
    if (!ok && anyOn) {
      notificationsBlockedAlert('Notifications are off')
    } else if (ok) {
      setNotifBlocked(false)
    }
  }

  function onTimeChange(which: PickerKey) {
    return (_e: DateTimePickerEvent, selected?: Date) => {
      if (Platform.OS === 'android') setPicker(null)
      if (selected) {
        applyReminders(applyPickerChange(which, dateToTime(selected), reminders))
      }
    }
  }

  async function changeUnit(next: WeightUnit) {
    setUnit(next)
    await updateSettings({ weightUnit: next })
  }

  async function changeHeightUnit(next: HeightUnit) {
    setHeightUnit(next)
    await updateSettings({ heightUnit: next })
  }

  async function changeSort(next: SortBy) {
    setSortBy(next)
    await updateSettings({ sortBy: next })
  }

  async function changeDefaultActivity(next: ActivityLevel) {
    setDefaultActivity(next)
    await updateSettings({ defaultActivity: next })
  }

  // Ref guard so a quick double-tap can't seed two sets of example children
  // before we navigate away.
  const seedingRef = useRef(false)
  async function handleTestReminder() {
    const ok = await sendTestReminder()
    if (ok) {
      setNotifBlocked(false)
      Alert.alert('Test reminder sent', 'You should get a notification in a moment.')
    } else {
      notificationsBlockedAlert('Notifications are off')
    }
  }

  // Open the user's mail app with a pre-filled support email. The diagnostics
  // footer helps triage without asking the user for version/device details.
  async function contactSupport() {
    const subject = `GrowWell support (v${APP_VERSION})`
    const body = [
      'How can we help?',
      '',
      '',
      '—',
      `GrowWell v${APP_VERSION} · ${Platform.OS} ${Platform.Version}`,
    ].join('\n')
    const url = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`
    const ok = await Linking.canOpenURL(url)
    if (ok) {
      await Linking.openURL(url)
    } else {
      Alert.alert(
        'No mail app found',
        `Email us at ${SUPPORT_EMAIL} and we'll get back to you.`
      )
    }
  }

  async function rateApp() {
    const ok = await Linking.canOpenURL(APP_REVIEW_URL)
    await Linking.openURL(ok ? APP_REVIEW_URL : APP_STORE_URL)
  }

  async function shareApp() {
    try {
      await Share.share({
        message: `GrowWell — daily nutrition targets and growth tracking for your whole family. ${APP_STORE_URL}`,
      })
    } catch {
      // user dismissed the share sheet — no-op
    }
  }

  async function handleAddExamples() {
    if (seedingRef.current) return
    seedingRef.current = true
    await addSampleChildren()
    goHome()
  }

  async function handleBackup() {
    try {
      await exportData()
      setLastBackup(await getLastBackupAt())
    } catch {
      Alert.alert('Backup failed', 'Sorry, the backup could not be created.')
    }
  }

  function handleRestore() {
    Alert.alert(
      'Restore from file',
      'This replaces everything on this device — every profile and its full history — with the contents of the backup file. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Choose file',
          onPress: async () => {
            try {
              const count = await importData()
              if (count >= 0) {
                Alert.alert('Restored', `${count} profile${count === 1 ? '' : 's'} restored.`)
                goHome()
              }
            } catch {
              Alert.alert('Restore failed', "That file isn't a valid GrowWell backup.")
            }
          },
        },
      ]
    )
  }

  function confirmClear() {
    Alert.alert(
      'Remove all profiles',
      'This permanently deletes every profile on this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete all',
          style: 'destructive',
          onPress: async () => {
            await clearAllChildren()
            goHome()
          },
        },
      ]
    )
  }

  const reminderSpecs = buildReminderRequests(reminders)
  const upcomingReminder = nextReminder(reminderSpecs)

  // Subscription badge: plan name + live price when the store knows it.
  const planName =
    activePlan === 'annual'
      ? 'Annual'
      : activePlan === 'sixmonth'
        ? '6-month'
        : activePlan === 'monthly'
          ? 'Monthly'
          : null
  const planPrice = activePlan ? products[activePlan]?.displayPrice ?? null : null
  const planPeriod =
    activePlan === 'annual' ? '/yr' : activePlan === 'sixmonth' ? '/6mo' : activePlan === 'monthly' ? '/mo' : ''
  const subBadgeLabel = !isPremium
    ? 'Inactive'
    : `Premium${planName ? ` · ${planName}` : ' · Active'}${planPrice ? ` · ${planPrice}${planPeriod}` : ''}`
  // Plans & pricing, visible without opening the paywall (store prices when known,
  // else the documented defaults).
  const monthlyPrice = products.monthly?.displayPrice ?? '$9.99'
  const sixmonthPrice = products.sixmonth?.displayPrice ?? '$47.99'
  const annualPrice = products.annual?.displayPrice ?? '$59.99'

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={[styles.sectionLabel, styles.sectionLabelFirst]}>Subscription</Text>
      <View style={styles.card}>
        <View style={styles.sectionHead}>
          <Ionicons name="star-outline" size={15} color={colors.textMuted} />
          <Text style={styles.cardTitle}>Subscription</Text>
        </View>
        <View style={styles.subRow}>
          <View
            style={[styles.subBadge, { backgroundColor: isPremium ? colors.primarySoft : colors.dangerSoft }]}
          >
            <Text style={[styles.subBadgeText, { color: isPremium ? colors.primary : colors.danger }]}>
              {subBadgeLabel}
            </Text>
          </View>
        </View>
        {!isPremium && (
          <Text style={styles.plansLine}>
            Plans: {monthlyPrice}/mo · {sixmonthPrice}/6mo · {annualPrice}/yr · 7-day free trial
          </Text>
        )}
        <Pressable
          style={styles.dataRow}
          onPress={manage}
          accessibilityRole="button"
          accessibilityLabel="Manage subscription"
        >
          <Ionicons name="card-outline" size={20} color={colors.primary} />
          <Text style={styles.dataText}>Manage subscription</Text>
        </Pressable>
        <Pressable
          style={[styles.dataRow, styles.dataRowLast]}
          onPress={restore}
          accessibilityRole="button"
          accessibilityLabel="Restore purchases"
        >
          <Ionicons name="refresh-outline" size={20} color={colors.primary} />
          <Text style={styles.dataText}>Restore purchases</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionLabel}>Preferences</Text>

      <View style={styles.card}>
        <View style={styles.sectionHead}>
          <Ionicons name="scale-outline" size={15} color={colors.textMuted} />
          <Text style={styles.cardTitle}>Default weight unit</Text>
        </View>
        <Text style={styles.cardHint}>Used as the starting unit when adding a child.</Text>
        <Segmented<WeightUnit>
          value={unit}
          onChange={changeUnit}
          options={[
            { label: 'Pounds (lbs)', value: 'lbs' },
            { label: 'Kilograms (kg)', value: 'kg' },
          ]}
        />
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHead}>
          <Ionicons name="resize-outline" size={15} color={colors.textMuted} />
          <Text style={styles.cardTitle}>Default height unit</Text>
        </View>
        <Text style={styles.cardHint}>Used as the starting unit when adding a child.</Text>
        <Segmented<HeightUnit>
          value={heightUnit}
          onChange={changeHeightUnit}
          options={[
            { label: 'Inches (in)', value: 'in' },
            { label: 'Centimetres (cm)', value: 'cm' },
          ]}
        />
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHead}>
          <Ionicons name="swap-vertical-outline" size={15} color={colors.textMuted} />
          <Text style={styles.cardTitle}>Sort profiles by</Text>
        </View>
        <Text style={styles.cardHint}>Order profiles on the home screen.</Text>
        <Segmented<SortBy>
          value={sortBy}
          onChange={changeSort}
          options={[
            { label: 'Recent', value: 'recent' },
            { label: 'Name', value: 'name' },
            { label: 'Age', value: 'age' },
          ]}
        />
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHead}>
          <Ionicons name="walk-outline" size={15} color={colors.textMuted} />
          <Text style={styles.cardTitle}>Default activity level</Text>
        </View>
        <Text style={styles.cardHint}>The starting activity level when adding a new profile.</Text>
        <Segmented<ActivityLevel>
          value={defaultActivity}
          onChange={changeDefaultActivity}
          options={[
            { label: 'Sedentary', value: 'sedentary' },
            { label: 'Moderate', value: 'moderate' },
            { label: 'Active', value: 'active' },
          ]}
        />
      </View>

      <Text style={styles.sectionLabel}>Reminders</Text>
      <View style={styles.card}>
        <View style={styles.toggleRow}>
          <View style={styles.rowIcon}>
            <Ionicons name="notifications-outline" size={18} color={colors.primary} />
          </View>
          <View style={styles.toggleLabelWrap}>
            <Text style={styles.cardTitle}>Home reminders</Text>
            <Text style={styles.toggleHint}>
              Show the gentle "a couple of things" check-ins on the home screen.
            </Text>
          </View>
          <Switch
            value={showHomeReminders}
            onValueChange={changeHomeReminders}
            trackColor={{ true: colors.accent }}
          />
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHead}>
          <Ionicons name="notifications-outline" size={15} color={colors.textMuted} />
          <Text style={styles.cardTitle}>Reminders</Text>
        </View>
        <Text style={styles.cardHint}>Gentle reminders for water, vitamin D, meals, an evening wind-down, and monthly weigh-ins. Turn on any you'd like.</Text>

        <View style={styles.remSummary}>
          <Ionicons
            name={reminderSpecs.length > 0 ? 'notifications' : 'notifications-off-outline'}
            size={14}
            color={reminderSpecs.length > 0 ? colors.primary : colors.textFaint}
          />
          <Text style={styles.remSummaryText}>
            {reminders.paused
              ? 'Paused'
              : reminderSpecs.length === 0
                ? 'None on yet'
                : `${reminderSpecs.length} on${upcomingReminder ? ` · next: ${upcomingReminder.label} at ${displayTime(upcomingReminder.time)}` : ''}`}
          </Text>
        </View>

        <View style={styles.remRow}>
          <View style={styles.rowIcon}>
            <Ionicons name="pause-circle-outline" size={18} color={colors.primary} />
          </View>
          <View style={styles.remLabelWrap}>
            <Text style={styles.remLabel}>Pause all reminders</Text>
            <Text style={styles.remSubLabel}>Silence them without losing your choices</Text>
          </View>
          <Switch
            value={reminders.paused}
            onValueChange={(v) => applyReminders({ ...reminders, paused: v })}
            trackColor={{ true: colors.accent }}
          />
        </View>

        {notifBlocked && (
          <Pressable
            style={styles.blockedBanner}
            onPress={() => Linking.openSettings()}
            accessibilityRole="button"
            accessibilityLabel="Notifications are blocked. Open Settings to allow them."
          >
            <Ionicons name="notifications-off-outline" size={15} color={colors.warn} />
            <Text style={styles.blockedText}>Notifications are blocked. Tap to open Settings.</Text>
          </Pressable>
        )}

        <View style={styles.remRow}>
          <View style={styles.rowIcon}>
            <Ionicons name="water-outline" size={18} color={colors.primary} />
          </View>
          <View style={styles.remLabelWrap}>
            <Text style={styles.remLabel}>Water reminder</Text>
            {reminders.water && (
              <Pressable onPress={() => setPicker('water')}>
                <Text style={styles.remTime}>{displayTime(reminders.waterTime)}</Text>
              </Pressable>
            )}
          </View>
          <Switch
            value={reminders.water}
            onValueChange={(v) => applyReminders({ ...reminders, water: v })}
            trackColor={{ true: colors.accent }}
          />
        </View>

        <View style={styles.remRow}>
          <View style={styles.rowIcon}>
            <Ionicons name="water-outline" size={18} color={colors.primary} />
          </View>
          <View style={styles.remLabelWrap}>
            <Text style={styles.remLabel}>Afternoon water top-up</Text>
            {reminders.waterTopUp && (
              <Pressable onPress={() => setPicker('waterTopUp')}>
                <Text style={styles.remTime}>{displayTime(reminders.waterTopUpTime)}</Text>
              </Pressable>
            )}
          </View>
          <Switch
            value={reminders.waterTopUp}
            onValueChange={(v) => applyReminders({ ...reminders, waterTopUp: v })}
            trackColor={{ true: colors.accent }}
          />
        </View>

        <View style={styles.remRow}>
          <View style={styles.rowIcon}>
            <Ionicons name="sunny-outline" size={18} color={colors.primary} />
          </View>
          <View style={styles.remLabelWrap}>
            <Text style={styles.remLabel}>Vitamin D reminder</Text>
            {reminders.vitaminD && (
              <Pressable onPress={() => setPicker('vitaminD')}>
                <Text style={styles.remTime}>{displayTime(reminders.vitaminDTime)}</Text>
              </Pressable>
            )}
          </View>
          <Switch
            value={reminders.vitaminD}
            onValueChange={(v) => applyReminders({ ...reminders, vitaminD: v })}
            trackColor={{ true: colors.accent }}
          />
        </View>

        <View style={styles.remRow}>
          <View style={styles.rowIcon}>
            <Ionicons name="scale-outline" size={18} color={colors.primary} />
          </View>
          <View style={styles.remLabelWrap}>
            <Text style={styles.remLabel}>Monthly weigh-in</Text>
          </View>
          <Switch
            value={reminders.weighIn}
            onValueChange={(v) => applyReminders({ ...reminders, weighIn: v })}
            trackColor={{ true: colors.accent }}
          />
        </View>

        <View style={styles.remRow}>
          <View style={styles.rowIcon}>
            <Ionicons name="restaurant-outline" size={18} color={colors.primary} />
          </View>
          <View style={styles.remLabelWrap}>
            <Text style={styles.remLabel}>Meal-time reminders</Text>
            <Text style={styles.remSubLabel}>Breakfast · Lunch · Dinner</Text>
          </View>
          <Switch
            value={reminders.mealtime}
            onValueChange={(v) => applyReminders({ ...reminders, mealtime: v })}
            trackColor={{ true: colors.accent }}
          />
        </View>

        {reminders.mealtime && (
          <View style={styles.mealTimes}>
            {(
              [
                { key: 'breakfast' as PickerKey, label: 'Breakfast', time: reminders.breakfastTime },
                { key: 'lunch' as PickerKey, label: 'Lunch', time: reminders.lunchTime },
                { key: 'dinner' as PickerKey, label: 'Dinner', time: reminders.dinnerTime },
              ] as const
            ).map(({ key, label, time }, i, arr) => (
              <Pressable
                key={key}
                style={[styles.mealTimeRow, i === arr.length - 1 && styles.mealTimeRowLast]}
                onPress={() => setPicker(key)}
              >
                <Text style={styles.mealTimeLabel}>{label}</Text>
                <Text style={styles.remTime}>{displayTime(time)}</Text>
              </Pressable>
            ))}
          </View>
        )}

        <View style={styles.remRow}>
          <View style={styles.rowIcon}>
            <Ionicons name="moon-outline" size={18} color={colors.primary} />
          </View>
          <View style={styles.remLabelWrap}>
            <Text style={styles.remLabel}>Evening wind-down</Text>
            <Text style={styles.remSubLabel}>A gentle added-sugar check before bed</Text>
            {reminders.windDown && (
              <Pressable onPress={() => setPicker('windDown')}>
                <Text style={styles.remTime}>{displayTime(reminders.windDownTime)}</Text>
              </Pressable>
            )}
          </View>
          <Switch
            value={reminders.windDown}
            onValueChange={(v) => applyReminders({ ...reminders, windDown: v })}
            trackColor={{ true: colors.accent }}
          />
        </View>

        <View style={[styles.remRow, styles.remRowLast]}>
          <View style={styles.rowIcon}>
            <Ionicons name="calendar-outline" size={18} color={colors.primary} />
          </View>
          <View style={styles.remLabelWrap}>
            <Text style={styles.remLabel}>Weekly review</Text>
            <Text style={styles.remSubLabel}>A Sunday-evening look back on the week</Text>
          </View>
          <Switch
            value={reminders.weeklyReview}
            onValueChange={(v) => applyReminders({ ...reminders, weeklyReview: v })}
            trackColor={{ true: colors.accent }}
          />
        </View>

        {picker && (
          <DateTimePicker
            value={timeToDate(pickerValue(picker, reminders))}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onTimeChange(picker)}
          />
        )}
        {Platform.OS === 'ios' && picker && (
          <Pressable style={styles.doneBtn} onPress={() => setPicker(null)}>
            <Text style={styles.doneBtnText}>Done</Text>
          </Pressable>
        )}

        <Pressable
          style={styles.testBtn}
          onPress={handleTestReminder}
          accessibilityRole="button"
          accessibilityLabel="Send a test reminder now"
        >
          <Ionicons name="send-outline" size={16} color={colors.primary} />
          <Text style={styles.testBtnText}>Send a test reminder</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionLabel}>Your data</Text>
      {backupDue(lastBackup, hasData) && (
        <Pressable
          style={styles.backupNudge}
          onPress={handleBackup}
          accessibilityRole="button"
          accessibilityLabel={
            lastBackup ? `Time to back up. Last backed up ${timeAgo(lastBackup)}.` : 'Time to back up your data.'
          }
        >
          <Ionicons name="cloud-upload-outline" size={18} color={colors.warn} />
          <Text style={styles.backupNudgeText}>
            {lastBackup ? `Time to back up — last backed up ${timeAgo(lastBackup)}.` : 'Back up your data so you never lose it.'}
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.warn} />
        </Pressable>
      )}
      <View style={styles.card}>
        <View style={styles.sectionHead}>
          <Ionicons name="server-outline" size={15} color={colors.textMuted} />
          <Text style={styles.cardTitle}>Data</Text>
        </View>
        <Text style={styles.cardHint}>Back up everything — profiles, food logs, growth, goals — to a file, or restore from one.</Text>
        <Pressable
          style={styles.dataRow}
          onPress={handleAddExamples}
          accessibilityRole="button"
          accessibilityLabel="Add example profiles across different ages"
        >
          <View style={styles.rowIcon}>
            <Ionicons name="people-outline" size={18} color={colors.primary} />
          </View>
          <Text style={styles.dataText}>Add example profiles</Text>
        </Pressable>
        <Pressable
          style={styles.dataRow}
          onPress={handleBackup}
          accessibilityRole="button"
          accessibilityLabel={
            lastBackup ? `Back up data. Last backed up ${timeAgo(lastBackup)}.` : 'Back up data. Never backed up yet.'
          }
        >
          <View style={styles.rowIcon}>
            <Ionicons name="cloud-upload-outline" size={18} color={colors.primary} />
          </View>
          <View style={styles.dataRowText}>
            <Text style={styles.dataText}>Back up data</Text>
            <Text style={[styles.dataSub, !lastBackup && styles.dataSubWarn]}>
              {lastBackup ? `Last backed up ${timeAgo(lastBackup)}` : 'Never backed up yet'}
            </Text>
            {backupInfo && backupInfo.profiles > 0 && (
              <Text style={styles.dataSub}>
                {backupInfo.profiles} profile{backupInfo.profiles === 1 ? '' : 's'} · {Math.max(1, Math.round(backupInfo.bytes / 1024))} KB
              </Text>
            )}
          </View>
        </Pressable>
        <Pressable
          style={[styles.dataRow, styles.dataRowLast]}
          onPress={handleRestore}
          accessibilityRole="button"
          accessibilityLabel="Restore from file"
        >
          <View style={styles.rowIcon}>
            <Ionicons name="cloud-download-outline" size={18} color={colors.primary} />
          </View>
          <Text style={styles.dataText}>Restore from file</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionLabel}>About & support</Text>
      <Pressable
        style={styles.linkRow}
        onPress={() => router.push('/learn')}
        accessibilityRole="button"
        accessibilityLabel="Learn, trusted reading"
      >
        <View style={styles.rowIcon}>
          <Ionicons name="newspaper-outline" size={18} color={colors.primary} />
        </View>
        <Text style={styles.linkText}>Learn — trusted reading</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
      </Pressable>

      <Pressable
        style={styles.linkRow}
        onPress={() => router.push('/custom-foods')}
        accessibilityRole="button"
        accessibilityLabel="Custom foods"
      >
        <View style={styles.rowIcon}>
          <Ionicons name="restaurant-outline" size={18} color={colors.primary} />
        </View>
        <Text style={styles.linkText}>Custom foods</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
      </Pressable>

      <Pressable
        style={styles.linkRow}
        onPress={() => router.push('/about')}
        accessibilityRole="button"
        accessibilityLabel="About and data sources"
      >
        <View style={styles.rowIcon}>
          <Ionicons name="information-circle-outline" size={18} color={colors.primary} />
        </View>
        <Text style={styles.linkText}>About & data sources</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
      </Pressable>

      <Pressable
        style={styles.linkRow}
        onPress={rateApp}
        accessibilityRole="button"
        accessibilityLabel="Rate GrowWell on the App Store"
      >
        <View style={styles.rowIcon}>
          <Ionicons name="star-outline" size={18} color={colors.primary} />
        </View>
        <Text style={styles.linkText}>Rate GrowWell</Text>
        <Ionicons name="open-outline" size={18} color={colors.textFaint} />
      </Pressable>

      <Pressable
        style={styles.linkRow}
        onPress={shareApp}
        accessibilityRole="button"
        accessibilityLabel="Share GrowWell"
      >
        <View style={styles.rowIcon}>
          <Ionicons name="share-social-outline" size={18} color={colors.primary} />
        </View>
        <Text style={styles.linkText}>Share GrowWell</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
      </Pressable>

      <Pressable
        style={styles.linkRow}
        onPress={() => Linking.openURL(PRIVACY_URL)}
        accessibilityRole="link"
        accessibilityLabel="Privacy Policy"
      >
        <View style={styles.rowIcon}>
          <Ionicons name="lock-closed-outline" size={18} color={colors.primary} />
        </View>
        <Text style={styles.linkText}>Privacy Policy</Text>
        <Ionicons name="open-outline" size={18} color={colors.textFaint} />
      </Pressable>

      <Pressable
        style={styles.linkRow}
        onPress={() => Linking.openURL(TERMS_URL)}
        accessibilityRole="link"
        accessibilityLabel="Terms of Use"
      >
        <View style={styles.rowIcon}>
          <Ionicons name="document-text-outline" size={18} color={colors.primary} />
        </View>
        <Text style={styles.linkText}>Terms of Use</Text>
        <Ionicons name="open-outline" size={18} color={colors.textFaint} />
      </Pressable>

      <Pressable
        style={styles.linkRow}
        onPress={contactSupport}
        accessibilityRole="button"
        accessibilityLabel="Contact support"
      >
        <View style={styles.rowIcon}>
          <Ionicons name="mail-outline" size={18} color={colors.primary} />
        </View>
        <Text style={styles.linkText}>Contact support</Text>
        <Ionicons name="open-outline" size={18} color={colors.textFaint} />
      </Pressable>

      <Pressable
        style={styles.dangerRow}
        onPress={confirmClear}
        accessibilityRole="button"
        accessibilityLabel="Remove all profiles"
      >
        <View style={[styles.rowIcon, styles.rowIconDanger]}>
          <Ionicons name="trash-outline" size={18} color={colors.danger} />
        </View>
        <Text style={styles.dangerText}>Remove all profiles</Text>
      </Pressable>

      <Pressable
        onPress={() => router.push('/about')}
        accessibilityRole="button"
        accessibilityLabel="About GrowWell"
      >
        <Text style={styles.version}>
          GrowWell · v{APP_VERSION}{BUILD_NUMBER ? ` (${BUILD_NUMBER})` : ''}
        </Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 48 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textFaint,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginTop: 8,
    marginBottom: 10,
    marginLeft: 4,
  },
  sectionLabelFirst: { marginTop: 0 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 4 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardHint: { fontSize: 13, color: colors.textMuted, marginBottom: 14 },
  blockedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.warnSoft,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: -4,
    marginBottom: 14,
  },
  blockedText: { flex: 1, fontSize: 13, color: colors.warn, fontWeight: '600' },
  remSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.primarySofter,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 12,
    marginTop: -4,
    marginBottom: 12,
  },
  remSummaryText: { flex: 1, fontSize: 13, color: colors.text, fontWeight: '600' },
  backupNudge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.warnSoft,
    borderRadius: radius.card,
    padding: 14,
    marginBottom: 12,
  },
  backupNudgeText: { flex: 1, fontSize: 14, color: colors.warn, fontWeight: '700' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  toggleLabelWrap: { flex: 1 },
  toggleHint: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  subRow: { flexDirection: 'row', marginTop: 8, marginBottom: 4 },
  subBadge: { borderRadius: 8, paddingVertical: 5, paddingHorizontal: 10 },
  subBadgeText: { fontSize: 13, fontWeight: '700' },
  plansLine: { fontSize: 13, color: colors.textMuted, fontWeight: '600', marginTop: 10 },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  linkText: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconDanger: { backgroundColor: colors.dangerSoft },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dataRowLast: { borderBottomWidth: 0, paddingBottom: 2 },
  dataRowText: { flex: 1 },
  dataText: { fontSize: 15, fontWeight: '600', color: colors.text },
  dataSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  dataSubWarn: { color: colors.warn },
  remRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  remRowLast: { borderBottomWidth: 0 },
  remLabelWrap: { flex: 1 },
  remLabel: { fontSize: 15, fontWeight: '600', color: colors.text },
  remSubLabel: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  remTime: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '700',
    marginTop: 4,
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    overflow: 'hidden',
  },
  mealTimes: {
    marginTop: 10,
    backgroundColor: colors.primarySofter,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  mealTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  mealTimeRowLast: { borderBottomWidth: 0 },
  mealTimeLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  doneBtn: { alignSelf: 'flex-end', paddingVertical: 6, paddingHorizontal: 4, marginTop: 4 },
  doneBtnText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.card,
    padding: 18,
  },
  dangerText: { fontSize: 15, fontWeight: '700', color: colors.danger },
  version: { textAlign: 'center', color: colors.textFaint, fontSize: 13, marginTop: 24 },
  testBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
    paddingVertical: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  testBtnText: { fontSize: 14, fontWeight: '700', color: colors.primary },
})
