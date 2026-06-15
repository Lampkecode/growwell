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
  getIntakeForDate,
  addIntakeEntry,
  removeIntakeEntry,
  copyYesterdayIntake,
  yesterday,
  IntakeEntry,
} from '../../lib/intake'
import { getRecentFoods, pushRecentFood } from '../../lib/recentFoods'
import { showToast } from '../../lib/toast'
import { colors, shadow } from '../../lib/theme'

export default function LogFoodScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [entries, setEntries] = useState<IntakeEntry[]>([])
  const [recent, setRecent] = useState<string[]>([])
  const [yesterdayCount, setYesterdayCount] = useState(0)
  const [query, setQuery] = useState('')

  const load = useCallback(async () => {
    const [e, r, prev] = await Promise.all([
      getIntake(id),
      getRecentFoods(id),
      getIntakeForDate(id, yesterday()),
    ])
    setEntries(e)
    setRecent(r)
    setYesterdayCount(prev.length)
  }, [id])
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

  // Recent foods the parent hasn't already logged today — the quick-add list.
  const loggedIds = useMemo(() => new Set(entries.map((e) => e.foodId)), [entries])
  const quickAdd = useMemo(
    () => recent.filter((fid) => !loggedIds.has(fid) && foodsById.has(fid)),
    [recent, loggedIds, foodsById]
  )

  async function change(foodId: string, delta: number) {
    await addIntakeEntry(id, foodId, delta)
    if (delta > 0) await pushRecentFood(id, foodId)
    await load()
  }
  async function remove(foodId: string) {
    await removeIntakeEntry(id, foodId)
    await load()
  }

  async function copyYesterday() {
    const n = await copyYesterdayIntake(id)
    await load()
    showToast(n === 1 ? 'Added 1 food from yesterday' : `Added ${n} foods from yesterday`)
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {entries.length === 0 && yesterdayCount > 0 && (
        <Pressable
          style={styles.copyCard}
          onPress={copyYesterday}
          accessibilityRole="button"
          accessibilityLabel={`Add the ${yesterdayCount} foods logged yesterday`}
        >
          <Ionicons name="repeat" size={20} color={colors.primary} />
          <View style={styles.copyTextWrap}>
            <Text style={styles.copyTitle}>Same as yesterday?</Text>
            <Text style={styles.copySub}>
              Add the {yesterdayCount} food{yesterdayCount !== 1 ? 's' : ''} you logged yesterday
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.primary} />
        </Pressable>
      )}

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

      {quickAdd.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quick add</Text>
          {quickAdd.map((foodId, i) => {
            const food = foodsById.get(foodId)
            if (!food) return null
            return (
              <View
                key={foodId}
                style={[styles.loggedRow, i === quickAdd.length - 1 && styles.rowLast]}
              >
                <View style={styles.loggedInfo}>
                  <Text style={styles.foodName}>{food.name}</Text>
                  <Text style={styles.foodServing}>{food.serving}</Text>
                </View>
                <View style={styles.stepper}>
                  <Pressable
                    style={styles.portionBtn}
                    onPress={() => change(foodId, 0.5)}
                    accessibilityRole="button"
                    accessibilityLabel={`Add half a serving of ${food.name}`}
                  >
                    <Text style={styles.portionText}>½</Text>
                  </Pressable>
                  <Pressable
                    style={styles.portionBtn}
                    onPress={() => change(foodId, 1)}
                    accessibilityRole="button"
                    accessibilityLabel={`Add one serving of ${food.name}`}
                  >
                    <Text style={styles.portionText}>＋1</Text>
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
  copyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primarySofter,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  copyTextWrap: { flex: 1 },
  copyTitle: { fontSize: 15, fontWeight: '700', color: colors.primary },
  copySub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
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
    borderBottomColor: colors.border,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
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
  portionBtn: {
    height: 34,
    minWidth: 40,
    paddingHorizontal: 10,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySofter,
  },
  portionText: { fontSize: 15, fontWeight: '700', color: colors.primary },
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
