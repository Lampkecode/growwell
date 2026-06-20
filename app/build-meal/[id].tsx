import { useMemo, useState } from 'react'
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
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { FOODS } from '../../data/foodNutrition'
import { sumIntake } from '../../lib/intakeTotals'
import { addCustomMeal } from '../../lib/customMeals'
import { MealSlot } from '../../lib/intake'
import { showToast } from '../../lib/toast'
import Segmented from '../../components/Segmented'
import { colors, fabShadow, radius } from '../../lib/theme'

const FOOD = new Map(FOODS.map((f) => [f.id, f]))

const SLOT_OPTS: { label: string; value: MealSlot }[] = [
  { label: 'Breakfast', value: 'breakfast' },
  { label: 'Lunch', value: 'lunch' },
  { label: 'Dinner', value: 'dinner' },
  { label: 'Snack', value: 'snack' },
]

export default function BuildMealScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [name, setName] = useState('')
  const [time, setTime] = useState<MealSlot>('breakfast')
  const [query, setQuery] = useState('')
  const [items, setItems] = useState<{ foodId: string; servings: number }[]>([])
  const [saving, setSaving] = useState(false)

  const added = useMemo(() => new Set(items.map((i) => i.foodId)), [items])
  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return FOODS.filter((f) => f.name.toLowerCase().includes(q) && !added.has(f.id)).slice(0, 10)
  }, [query, added])

  const totals = useMemo(() => sumIntake(items, FOODS), [items])

  function addFood(foodId: string) {
    setItems((prev) => [...prev, { foodId, servings: 1 }])
    setQuery('')
  }
  function step(foodId: string, delta: number) {
    setItems((prev) =>
      prev
        .map((i) =>
          i.foodId === foodId
            ? { ...i, servings: Math.round((i.servings + delta) * 2) / 2 }
            : i
        )
        .filter((i) => i.servings > 0)
    )
  }
  function remove(foodId: string) {
    setItems((prev) => prev.filter((i) => i.foodId !== foodId))
  }

  const canSave = name.trim().length > 0 && items.length > 0

  async function save() {
    if (!canSave || saving) return
    setSaving(true)
    await addCustomMeal(id, { name, time, items })
    showToast(`Saved ${name.trim()}`)
    router.back()
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Meal name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Grandma's pasta"
          placeholderTextColor={colors.placeholder}
          value={name}
          onChangeText={setName}
          autoFocus
        />

        <Text style={styles.label}>When</Text>
        <Segmented options={SLOT_OPTS} value={time} onChange={setTime} />

        <Text style={styles.label}>Foods</Text>
        {items.length === 0 ? (
          <Text style={styles.empty}>Search below and tap to add foods to this meal.</Text>
        ) : (
          items.map((it) => {
            const f = FOOD.get(it.foodId)
            return (
              <View key={it.foodId} style={styles.itemRow}>
                <View style={styles.itemMain}>
                  <Text style={styles.itemName}>{f?.name ?? it.foodId}</Text>
                  <Text style={styles.itemServing}>
                    {it.servings} × {f?.serving ?? 'serving'}
                    {f ? ` · ${Math.round(it.servings * f.calories)} kcal` : ''}
                  </Text>
                </View>
                <Pressable
                  style={styles.stepBtn}
                  onPress={() => step(it.foodId, -0.5)}
                  accessibilityRole="button"
                  accessibilityLabel={`Less ${f?.name ?? ''}`}
                >
                  <Text style={styles.stepText}>−</Text>
                </Pressable>
                <Pressable
                  style={styles.stepBtn}
                  onPress={() => step(it.foodId, 0.5)}
                  accessibilityRole="button"
                  accessibilityLabel={`More ${f?.name ?? ''}`}
                >
                  <Text style={styles.stepText}>＋</Text>
                </Pressable>
                <Pressable
                  style={styles.rmBtn}
                  onPress={() => remove(it.foodId)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${f?.name ?? ''}`}
                >
                  <Ionicons name="trash-outline" size={16} color={colors.danger} />
                </Pressable>
              </View>
            )
          })
        )}

        {items.length > 0 && (
          <Text style={styles.total}>
            Meal total ~{Math.round(totals.calories)} kcal · {totals.protein} g protein
          </Text>
        )}

        <TextInput
          style={[styles.input, styles.searchInput]}
          placeholder="Search foods to add…"
          placeholderTextColor={colors.placeholder}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
        />
        {results.map((f) => (
          <Pressable
            key={f.id}
            style={styles.resultRow}
            onPress={() => addFood(f.id)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${f.name}`}
          >
            <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
            <Text style={styles.resultName}>{f.name}</Text>
            <Text style={styles.resultServing}>{f.serving}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.saveBtn, !canSave && styles.saveDisabled]}
          onPress={save}
          disabled={!canSave}
          accessibilityRole="button"
        >
          <Text style={styles.saveText}>{saving ? 'Saving…' : 'Save meal'}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 40 },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 6,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
    marginBottom: 6,
  },
  searchInput: { marginTop: 16 },
  empty: { fontSize: 13, color: colors.textMuted, marginBottom: 6 },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemMain: { flex: 1, minWidth: 0 },
  itemName: { fontSize: 15, fontWeight: '600', color: colors.text },
  itemServing: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 16, fontWeight: '800', color: colors.primary },
  rmBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  total: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 12 },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  resultName: { flex: 1, fontSize: 15, color: colors.text },
  resultServing: { fontSize: 12, color: colors.textMuted },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  saveBtn: {
    backgroundColor: colors.pop,
    borderRadius: radius.pill,
    paddingVertical: 16,
    alignItems: 'center',
    ...fabShadow,
  },
  saveDisabled: { opacity: 0.5 },
  saveText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
})
