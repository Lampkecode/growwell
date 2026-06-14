import { useCallback, useMemo, useState } from 'react'
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useFocusEffect, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { FOODS } from '../../data/foodNutrition'
import {
  getIntake,
  addIntakeEntry,
  removeIntakeEntry,
  IntakeEntry,
} from '../../lib/intake'
import { colors, shadow } from '../../lib/theme'

export default function LogFoodScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [entries, setEntries] = useState<IntakeEntry[]>([])
  const [query, setQuery] = useState('')

  const load = useCallback(() => getIntake(id).then(setEntries), [id])
  useFocusEffect(
    useCallback(() => {
      load()
    }, [load])
  )

  const foodsById = useMemo(() => new Map(FOODS.map((f) => [f.id, f])), [])
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? FOODS.filter((f) => f.name.toLowerCase().includes(q)) : FOODS
  }, [query])

  async function change(foodId: string, delta: number) {
    await addIntakeEntry(id, foodId, delta)
    await load()
  }
  async function remove(foodId: string) {
    await removeIntakeEntry(id, foodId)
    await load()
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {entries.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Logged today</Text>
          {entries.map((e, i) => {
            const food = foodsById.get(e.foodId)
            if (!food) return null
            return (
              <View
                key={e.foodId}
                style={[styles.loggedRow, i === entries.length - 1 && styles.rowLast]}
              >
                <View style={styles.loggedInfo}>
                  <Text style={styles.foodName}>{food.name}</Text>
                  <Text style={styles.foodServing}>
                    {e.servings} × {food.serving}
                  </Text>
                </View>
                <View style={styles.stepper}>
                  <Pressable style={styles.stepBtn} onPress={() => change(e.foodId, -1)}>
                    <Text style={styles.stepText}>−</Text>
                  </Pressable>
                  <Pressable style={styles.stepBtn} onPress={() => change(e.foodId, 1)}>
                    <Text style={styles.stepText}>＋</Text>
                  </Pressable>
                  <Pressable style={styles.stepBtn} onPress={() => remove(e.foodId)}>
                    <Ionicons name="trash-outline" size={16} color={colors.danger} />
                  </Pressable>
                </View>
              </View>
            )
          })}
        </View>
      )}

      <TextInput
        style={styles.search}
        placeholder="Search foods…"
        placeholderTextColor={colors.placeholder}
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
      />

      <View style={styles.card}>
        {filtered.map((food, i) => (
          <Pressable
            key={food.id}
            style={[styles.addRow, i === filtered.length - 1 && styles.rowLast]}
            onPress={() => change(food.id, 1)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${food.name}`}
          >
            <View style={styles.loggedInfo}>
              <Text style={styles.foodName}>{food.name}</Text>
              <Text style={styles.foodServing}>
                {food.serving} · {food.calories} kcal
              </Text>
            </View>
            <Ionicons name="add-circle" size={26} color={colors.primary} />
          </Pressable>
        ))}
        {filtered.length === 0 && <Text style={styles.empty}>No foods match “{query}”.</Text>}
      </View>

      <Text style={styles.note}>
        Values are per the listed serving (USDA FoodData Central). A starter set —
        expandable with the bundled build script.
      </Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 48 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    ...shadow,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  loggedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4F2',
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4F2',
  },
  rowLast: { borderBottomWidth: 0 },
  loggedInfo: { flex: 1 },
  foodName: { fontSize: 15, fontWeight: '600', color: colors.text },
  foodServing: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySofter,
  },
  stepText: { fontSize: 18, fontWeight: '700', color: colors.primary },
  search: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
    marginBottom: 16,
  },
  empty: { fontSize: 14, color: colors.textMuted, paddingVertical: 8 },
  note: {
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    fontStyle: 'italic',
  },
})
