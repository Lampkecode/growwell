import {
  Image,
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
import { Ionicons } from '@expo/vector-icons'
import * as ImagePicker from 'expo-image-picker'
import * as FileSystem from 'expo-file-system/legacy'
import { useFocusEffect, useRouter } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { addChild } from '../lib/storage'
import { getSettings } from '../lib/settings'
import {
  lbsToKg,
  inchesToCm,
  dateToString,
  describeAge,
  MIN_WEIGHT_KG,
  MAX_WEIGHT_KG,
} from '../lib/utils'
import { showToast } from '../lib/toast'
import Segmented from '../components/Segmented'
import ChipToggleGroup from '../components/ChipToggleGroup'
import DoneAccessory, { INPUT_ACCESSORY_ID } from '../components/DoneAccessory'
import { ALLERGEN_OPTIONS } from '../data/allergens'
import { ActivityLevel, Allergen, Sex } from '../types'
import { colors, fabShadow, radius } from '../lib/theme'

type WeightUnit = 'kg' | 'lbs'

const ACTIVITY_HELP: Record<ActivityLevel, string> = {
  sedentary: 'Only the activity of day-to-day life.',
  moderate: 'About 30–60 min of activity most days.',
  active: '60+ min of vigorous activity most days.',
}

// Anchor the picker a couple of years back so most birth dates are a short
// scroll away rather than starting at today.
function defaultBirthDate(): Date {
  const d = new Date()
  d.setFullYear(d.getFullYear() - 2)
  return d
}

export default function AddChildScreen() {
  const [name, setName] = useState('')
  const [date, setDate] = useState(defaultBirthDate())
  const [dateChosen, setDateChosen] = useState(false)
  const [showPicker, setShowPicker] = useState(false)
  const [weightInput, setWeightInput] = useState('')
  const [unit, setUnit] = useState<WeightUnit>('kg')
  const [heightInput, setHeightInput] = useState('')
  const [heightUnit, setHeightUnit] = useState<'cm' | 'in'>('cm')
  const [sex, setSex] = useState<Sex>('male')
  const [activity, setActivity] = useState<ActivityLevel>('moderate')
  const [allergens, setAllergens] = useState<Allergen[]>([])
  const [showMore, setShowMore] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [photoUri, setPhotoUri] = useState<string | undefined>()
  const scrollRef = useRef<ScrollView>(null)
  const router = useRouter()

  // Surface a validation error and scroll it into view — the Save button sits
  // far below the error banner, so without this a tap can look like nothing
  // happened.
  function fail(message: string) {
    setError(message)
    scrollRef.current?.scrollTo({ y: 0, animated: true })
  }

  // Start from the parent's preferred units.
  useFocusEffect(
    useCallback(() => {
      getSettings().then((s) => {
        setUnit(s.weightUnit)
        setHeightUnit(s.heightUnit)
      })
    }, [])
  )

  async function pickPhoto() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== 'granted') {
      showToast('Allow photo access in Settings to add a photo.')
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    })
    if (result.canceled || !result.assets[0]) return
    const src = result.assets[0].uri
    const dir = FileSystem.documentDirectory + 'kidnutri_photos/'
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true })
    const dest = dir + Date.now() + '.jpg'
    await FileSystem.copyAsync({ from: src, to: dest })
    setPhotoUri(dest)
  }

  function toggleAllergen(value: Allergen) {
    setAllergens((prev) =>
      prev.includes(value) ? prev.filter((a) => a !== value) : [...prev, value]
    )
  }

  function onDateChange(_event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === 'android') setShowPicker(false)
    if (selected) {
      setDate(selected)
      setDateChosen(true)
    }
  }

  async function handleSave() {
    setError(null)
    if (!name.trim()) return fail("Please enter the child's name.")
    if (!dateChosen) return fail("Please select the child's date of birth.")
    if (date > new Date()) return fail('Birth date cannot be in the future.')
    const rawWeight = parseFloat(weightInput)
    if (isNaN(rawWeight) || rawWeight <= 0) return fail('Please enter a valid weight.')
    const weightKg = unit === 'lbs' ? lbsToKg(rawWeight) : rawWeight
    if (weightKg < MIN_WEIGHT_KG || weightKg > MAX_WEIGHT_KG) {
      return fail(`Weight should be between ${MIN_WEIGHT_KG}–${MAX_WEIGHT_KG} kg.`)
    }

    let height_cm: number | undefined
    if (heightInput.trim()) {
      const rawHeight = parseFloat(heightInput)
      if (isNaN(rawHeight) || rawHeight <= 0) {
        return fail('Please enter a valid height, or leave it blank.')
      }
      height_cm = heightUnit === 'in' ? inchesToCm(rawHeight) : Math.round(rawHeight * 10) / 10
      if (height_cm < 30 || height_cm > 220) {
        return fail('Height should be between 30–220 cm.')
      }
    }

    setLoading(true)
    const trimmedName = name.trim()
    await addChild({
      name: trimmedName,
      birth_date: dateToString(date),
      weight_kg: weightKg,
      height_cm,
      sex,
      activity_level: activity,
      allergens,
      photoUri,
    })
    setLoading(false)
    showToast(`Saved ${trimmedName}`)
    router.back()
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.inner}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.lead}>
          Add your child's details to get personalised daily nutrition targets.
        </Text>

        {error && <Text style={styles.error}>{error}</Text>}

        <Pressable style={styles.avatarPicker} onPress={pickPhoto} accessibilityLabel="Add profile photo">
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.avatarPickerImg} />
          ) : (
            <View style={styles.avatarPickerPlaceholder}>
              <Ionicons name="camera-outline" size={26} color={colors.primary} />
              <Text style={styles.avatarPickerHint}>Add photo</Text>
            </View>
          )}
          <View style={styles.avatarBadge}>
            <Ionicons name={photoUri ? 'pencil' : 'add'} size={15} color="#FFFFFF" />
          </View>
        </Pressable>

        <Text style={styles.label}>Child's name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Emma"
          placeholderTextColor={colors.placeholder}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          inputAccessoryViewID={INPUT_ACCESSORY_ID}
        />

        <Text style={styles.label}>Date of birth</Text>
        <Pressable style={styles.dateButton} onPress={() => setShowPicker(true)}>
          <Text style={dateChosen ? styles.dateButtonText : styles.datePlaceholder}>
            {dateChosen
              ? date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
              : 'Select date of birth'}
          </Text>
        </Pressable>
        {dateChosen && <Text style={styles.ageHint}>{describeAge(date)}</Text>}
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

        <Text style={styles.label}>Sex</Text>
        <Segmented<Sex>
          value={sex}
          onChange={setSex}
          options={[
            { label: 'Male', value: 'male' },
            { label: 'Female', value: 'female' },
          ]}
        />

        <Text style={styles.label}>Activity level</Text>
        <Segmented<ActivityLevel>
          value={activity}
          onChange={setActivity}
          options={[
            { label: 'Sedentary', value: 'sedentary' },
            { label: 'Moderate', value: 'moderate' },
            { label: 'Active', value: 'active' },
          ]}
        />
        <Text style={styles.help}>{ACTIVITY_HELP[activity]}</Text>

        <Text style={styles.label}>Weight</Text>
        <View style={styles.weightRow}>
          <TextInput
            style={[styles.input, styles.weightInput]}
            placeholder={unit === 'kg' ? 'e.g. 12.5' : 'e.g. 27.6'}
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
                accessibilityRole="button"
                accessibilityState={{ selected: unit === u }}
                accessibilityLabel={`Weight in ${u}`}
              >
                <Text style={[styles.unitText, unit === u && styles.unitTextActive]}>{u}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {!showMore && (
          <Pressable style={styles.moreToggle} onPress={() => setShowMore(true)}>
            <Text style={styles.moreToggleText}>＋ Add height &amp; allergies (optional)</Text>
          </Pressable>
        )}

        {showMore && (
          <>
            <Text style={styles.label}>Height (optional)</Text>
            <View style={styles.weightRow}>
              <TextInput
                style={[styles.input, styles.weightInput]}
                placeholder={heightUnit === 'cm' ? 'e.g. 95' : 'e.g. 37'}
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
                    accessibilityRole="button"
                    accessibilityState={{ selected: heightUnit === u }}
                    accessibilityLabel={`Height in ${u}`}
                  >
                    <Text style={[styles.unitText, heightUnit === u && styles.unitTextActive]}>{u}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <Text style={styles.label}>Allergies (optional)</Text>
            <Text style={styles.subHelp}>
              Foods containing these are hidden from suggestions.
            </Text>
            <ChipToggleGroup<Allergen>
              options={ALLERGEN_OPTIONS}
              selected={allergens}
              onToggle={toggleAllergen}
            />
          </>
        )}

        <Pressable
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Saving…' : 'Save child profile'}</Text>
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
  moreToggle: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    marginBottom: 14,
  },
  moreToggleText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  error: {
    backgroundColor: colors.dangerSoft,
    color: colors.danger,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    fontSize: 14,
  },
  label: { fontSize: 14, fontWeight: '600', color: colors.primary, marginBottom: 6, marginTop: 4 },
  help: { fontSize: 13, color: colors.textMuted, marginTop: -12, marginBottom: 20 },
  subHelp: { fontSize: 13, color: colors.textMuted, marginBottom: 10 },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text,
    marginBottom: 20,
  },
  dateButton: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 8,
  },
  dateButtonText: { fontSize: 16, color: colors.text },
  datePlaceholder: { fontSize: 16, color: colors.placeholder },
  ageHint: { fontSize: 13, color: colors.primary, fontWeight: '600', marginBottom: 12 },
  doneBtn: { alignSelf: 'flex-end', paddingVertical: 6, paddingHorizontal: 4, marginBottom: 12 },
  doneBtnText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  weightRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  weightInput: { flex: 1, marginBottom: 0 },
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
    backgroundColor: colors.pop,
    borderRadius: radius.pill,
    paddingVertical: 17,
    alignItems: 'center',
    marginTop: 8,
    ...fabShadow,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  avatarPicker: { alignSelf: 'center', marginBottom: 24, width: 88, height: 88 },
  avatarPickerImg: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: colors.pop,
  },
  avatarPickerPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.borderStrong,
    borderStyle: 'dashed',
  },
  avatarPickerHint: { fontSize: 11, color: colors.textMuted, marginTop: 2, fontWeight: '600' },
  avatarBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.pop,
    borderWidth: 2,
    borderColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    ...fabShadow,
  },
})
