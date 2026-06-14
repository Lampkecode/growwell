import { useCallback, useState } from 'react'
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native'
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker'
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
import { syncReminders } from '../lib/reminders'
import { clearAllChildren } from '../lib/storage'
import { exportData, importData } from '../lib/backup'
import { colors, shadow } from '../lib/theme'

const DEFAULT_REMINDERS: ReminderSettings = {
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

type PickerKey = 'water' | 'vitaminD' | 'breakfast' | 'lunch' | 'dinner'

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
  if (key === 'vitaminD') return r.vitaminDTime
  if (key === 'breakfast') return r.breakfastTime
  if (key === 'lunch') return r.lunchTime
  return r.dinnerTime
}

function applyPickerChange(key: PickerKey, time: string, r: ReminderSettings): ReminderSettings {
  if (key === 'water') return { ...r, waterTime: time }
  if (key === 'vitaminD') return { ...r, vitaminDTime: time }
  if (key === 'breakfast') return { ...r, breakfastTime: time }
  if (key === 'lunch') return { ...r, lunchTime: time }
  return { ...r, dinnerTime: time }
}

export default function SettingsScreen() {
  const router = useRouter()
  const [unit, setUnit] = useState<WeightUnit>('kg')
  const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm')
  const [sortBy, setSortBy] = useState<SortBy>('recent')
  const [reminders, setReminders] = useState<ReminderSettings>(DEFAULT_REMINDERS)
  const [picker, setPicker] = useState<PickerKey | null>(null)

  useFocusEffect(
    useCallback(() => {
      getSettings().then((s) => {
        setUnit(s.weightUnit)
        setHeightUnit(s.heightUnit)
        setSortBy(s.sortBy)
        setReminders(s.reminders)
      })
    }, [])
  )

  async function applyReminders(next: ReminderSettings) {
    setReminders(next)
    await updateSettings({ reminders: next })
    const ok = await syncReminders(next)
    if (!ok) {
      Alert.alert(
        'Notifications off',
        'Enable notifications for KidNutri in your device settings to receive reminders.'
      )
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

  async function handleBackup() {
    try {
      await exportData()
    } catch {
      Alert.alert('Backup failed', 'Sorry, the backup could not be created.')
    }
  }

  function handleRestore() {
    Alert.alert(
      'Restore from file',
      'This replaces all current profiles with the contents of the backup file. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Choose file',
          onPress: async () => {
            try {
              const count = await importData()
              if (count >= 0) {
                Alert.alert('Restored', `${count} profile${count === 1 ? '' : 's'} restored.`)
                router.replace('/')
              }
            } catch {
              Alert.alert('Restore failed', "That file isn't a valid KidNutri backup.")
            }
          },
        },
      ]
    )
  }

  function confirmClear() {
    Alert.alert(
      'Remove all profiles',
      'This permanently deletes every child profile on this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete all',
          style: 'destructive',
          onPress: async () => {
            await clearAllChildren()
            router.replace('/')
          },
        },
      ]
    )
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Default weight unit</Text>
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
        <Text style={styles.cardTitle}>Default height unit</Text>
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
        <Text style={styles.cardTitle}>Sort profiles by</Text>
        <Text style={styles.cardHint}>Order children on the home screen.</Text>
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
        <Text style={styles.cardTitle}>Reminders</Text>
        <Text style={styles.cardHint}>Optional notifications. A development build may be needed for full reliability.</Text>

        <View style={styles.remRow}>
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
          <View style={styles.remLabelWrap}>
            <Text style={styles.remLabel}>Monthly weigh-in</Text>
          </View>
          <Switch
            value={reminders.weighIn}
            onValueChange={(v) => applyReminders({ ...reminders, weighIn: v })}
            trackColor={{ true: colors.accent }}
          />
        </View>

        <View style={[styles.remRow, styles.remRowLast]}>
          <View style={styles.remLabelWrap}>
            <Text style={styles.remLabel}>Meal-time reminders</Text>
            <Text style={styles.remSubLabel}>Breakfast · Lunch · Dinner</Text>
          </View>
          <Switch
            value={reminders.mealtime}
            onValueChange={(v) => applyReminders({ ...reminders, mealtime: v })}
            trackColor={{ true: colors.primary }}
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
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Data</Text>
        <Text style={styles.cardHint}>Save a backup file or restore from one.</Text>
        <Pressable style={styles.dataRow} onPress={handleBackup}>
          <Ionicons name="cloud-upload-outline" size={20} color={colors.primary} />
          <Text style={styles.dataText}>Back up data</Text>
        </Pressable>
        <Pressable style={[styles.dataRow, styles.dataRowLast]} onPress={handleRestore}>
          <Ionicons name="cloud-download-outline" size={20} color={colors.primary} />
          <Text style={styles.dataText}>Restore from file</Text>
        </Pressable>
      </View>

      <Pressable style={styles.linkRow} onPress={() => router.push('/about')}>
        <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
        <Text style={styles.linkText}>About & data sources</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
      </Pressable>

      <Pressable style={styles.dangerRow} onPress={confirmClear}>
        <Ionicons name="trash-outline" size={20} color={colors.danger} />
        <Text style={styles.dangerText}>Remove all profiles</Text>
      </Pressable>

      <Text style={styles.version}>KidNutri · v1.0</Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 48 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 4 },
  cardHint: { fontSize: 13, color: colors.textMuted, marginBottom: 14 },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  linkText: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dataRowLast: { borderBottomWidth: 0, paddingBottom: 2 },
  dataText: { fontSize: 15, fontWeight: '600', color: colors.text },
  remRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  remRowLast: { borderBottomWidth: 0 },
  remLabelWrap: { flex: 1 },
  remLabel: { fontSize: 15, fontWeight: '600', color: colors.text },
  remSubLabel: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  remTime: { fontSize: 13, color: colors.primary, fontWeight: '600', marginTop: 2 },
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
    borderRadius: 16,
    padding: 18,
  },
  dangerText: { fontSize: 15, fontWeight: '700', color: colors.danger },
  version: { textAlign: 'center', color: colors.textFaint, fontSize: 13, marginTop: 24 },
})
