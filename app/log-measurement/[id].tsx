import { useEffect, useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { addMeasurement } from '../../lib/storage'
import { getSettings } from '../../lib/settings'
import {
  lbsToKg,
  inchesToCm,
  dateToString,
  MIN_WEIGHT_KG,
  MAX_WEIGHT_KG,
} from '../../lib/utils'
import DoneAccessory, { INPUT_ACCESSORY_ID } from '../../components/DoneAccessory'
import { colors } from '../../lib/theme'

type WeightUnit = 'kg' | 'lbs'

export default function LogMeasurementScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()

  const [date, setDate] = useState(new Date())
  const [showPicker, setShowPicker] = useState(false)
  const [weightInput, setWeightInput] = useState('')
  const [unit, setUnit] = useState<WeightUnit>('kg')
  const [heightInput, setHeightInput] = useState('')
  const [heightUnit, setHeightUnit] = useState<'cm' | 'in'>('cm')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getSettings().then((s) => {
      setUnit(s.weightUnit)
      setHeightUnit(s.heightUnit)
    })
  }, [])

  function onDateChange(_event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === 'android') setShowPicker(false)
    if (selected) setDate(selected)
  }

  async function handleSave() {
    setError(null)
    const rawWeight = parseFloat(weightInput)
    if (isNaN(rawWeight) || rawWeight <= 0) {
      setError('Please enter a valid weight.')
      return
    }
    const weightKg = unit === 'lbs' ? lbsToKg(rawWeight) : rawWeight
    if (weightKg < MIN_WEIGHT_KG || weightKg > MAX_WEIGHT_KG) {
      setError('That weight looks off — please double-check it.')
      return
    }

    let height_cm: number | undefined
    if (heightInput.trim()) {
      const rawHeight = parseFloat(heightInput)
      if (isNaN(rawHeight) || rawHeight <= 0) {
        setError('Please enter a valid height, or leave it blank.')
        return
      }
      height_cm = heightUnit === 'in' ? inchesToCm(rawHeight) : Math.round(rawHeight * 10) / 10
      if (height_cm < 30 || height_cm > 220) {
        setError('That height looks off — please double-check it.')
        return
      }
    }

    setSaving(true)
    await addMeasurement(id, {
      date: dateToString(date),
      weight_kg: weightKg,
      height_cm,
    })
    setSaving(false)
    router.back()
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
        <Text style={styles.lead}>
          Record today's measurement to track your child's growth over time.
        </Text>

        {error && <Text style={styles.error}>{error}</Text>}

        <Text style={styles.label}>Date</Text>
        <Pressable style={styles.dateButton} onPress={() => setShowPicker(true)}>
          <Text style={styles.dateButtonText}>
            {date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </Text>
        </Pressable>
        {showPicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            maximumDate={new Date()}
            onChange={onDateChange}
          />
        )}
        {Platform.OS === 'ios' && showPicker && (
          <Pressable style={styles.doneBtn} onPress={() => setShowPicker(false)}>
            <Text style={styles.doneBtnText}>Done</Text>
          </Pressable>
        )}

        <Text style={styles.label}>Weight</Text>
        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.rowInput]}
            placeholder={unit === 'kg' ? 'e.g. 14.2' : 'e.g. 31.3'}
            placeholderTextColor={colors.placeholder}
            value={weightInput}
            onChangeText={setWeightInput}
            keyboardType="decimal-pad"
            inputAccessoryViewID={INPUT_ACCESSORY_ID}
          />
          <View style={styles.unitToggle}>
            {(['kg', 'lbs'] as WeightUnit[]).map((u) => (
              <Pressable
                key={u}
                style={[styles.unitBtn, unit === u && styles.unitBtnActive]}
                onPress={() => setUnit(u)}
              >
                <Text style={[styles.unitText, unit === u && styles.unitTextActive]}>{u}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Text style={styles.label}>Height (optional)</Text>
        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.rowInput]}
            placeholder={heightUnit === 'cm' ? 'e.g. 98' : 'e.g. 39'}
            placeholderTextColor={colors.placeholder}
            value={heightInput}
            onChangeText={setHeightInput}
            keyboardType="decimal-pad"
            inputAccessoryViewID={INPUT_ACCESSORY_ID}
          />
          <View style={styles.unitToggle}>
            {(['cm', 'in'] as const).map((u) => (
              <Pressable
                key={u}
                style={[styles.unitBtn, heightUnit === u && styles.unitBtnActive]}
                onPress={() => setHeightUnit(u)}
              >
                <Text style={[styles.unitText, heightUnit === u && styles.unitTextActive]}>{u}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.buttonText}>{saving ? 'Saving…' : 'Save measurement'}</Text>
        </Pressable>
      </ScrollView>
      <DoneAccessory />
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  inner: { padding: 24, paddingBottom: 48 },
  lead: { fontSize: 15, color: colors.textMuted, lineHeight: 22, marginBottom: 24 },
  error: {
    backgroundColor: colors.dangerSoft,
    color: colors.danger,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    fontSize: 14,
  },
  label: { fontSize: 14, fontWeight: '600', color: colors.primary, marginBottom: 6, marginTop: 4 },
  dateButton: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 20,
  },
  dateButtonText: { fontSize: 16, color: colors.text },
  doneBtn: { alignSelf: 'flex-end', paddingVertical: 6, paddingHorizontal: 4, marginBottom: 12, marginTop: -12 },
  doneBtnText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  rowInput: { flex: 1 },
  unitToggle: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  unitBtn: { paddingHorizontal: 16, paddingVertical: 14 },
  unitBtnActive: { backgroundColor: colors.primary },
  unitText: { fontSize: 15, fontWeight: '600', color: colors.textMuted },
  unitTextActive: { color: '#FFFFFF' },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
})
