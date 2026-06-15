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
import { getChildById } from '../../lib/storage'
import { getNutritionNeeds } from '../../lib/nutrition'
import { sumIntake } from '../../lib/intakeTotals'
import { FOOD_META, CATEGORY_ORDER, ShoppingCategory } from '../../lib/shopping'
import { showToast } from '../../lib/toast'
import { colors, shadow } from '../../lib/theme'

const CATEGORY_ICON: Record<ShoppingCategory, string> = {
  Produce: '🥦',
  Protein: '🥩',
  Dairy: '🥛',
  Grains: '🌾',
  Other: '🛒',
}

export default function LogFoodScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [entries, setEntries] = useState<IntakeEntry[]>([])
  const [recent, setRecent] = useState<string[]>([])
  const [yesterdayCount, setYesterdayCount] = useState(0)
  const [calorieTarget, setCalorieTarget] = useState<number | null>(null)
  const [query, setQuery] = useState('')

  const load = useCallback(async () => {
    const [e, r, prev, child] = await Promise.all([
      getIntake(id),
      getRecentFoods(id),
      getIntakeForDate(id, yesterday()),
      getChildById(id),
    ])
    setEntries(e)
    setRecent(r)
    setYesterdayCount(prev.length)
    if (child) {
      const needs = getNutritionNeeds(child.birth_date, child.weight_kg, child.sex, child.activity_level)
      setCalorieTarget(needs.calories)
    }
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

  // Group the browsable list by food group (same aisles as the shopping list)
  // so it's scannable instead of one long dump.
  const groupedFoods = useMemo(
    () =>
      CATEGORY_ORDER.map((cat) => ({
        cat,
        foods: filtered.filter((f) => (FOOD_META[f.id]?.category ?? 'Other') === cat),
      })).filter((g) => g.foods.length > 0),
    [filtered]
  )

  // Running calorie total for the day's log, so progress is visible without
  // leaving this screen.
  const loggedCalories = useMemo(() => sumIntake(entries, FOODS).calories, [entries])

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
      {calorieTarget != null && (() => {
        const over = loggedCalories > calorieTarget
        const pct = Math.min(100, Math.round((loggedCalories / calorieTarget) * 100))
        return (
          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Logged today</Text>
              <Text style={[styles.summaryVal, over && styles.summaryOver]}>
                {loggedCalories.toLocaleString()} / {calorieTarget.toLocaleString()} kcal
              </Text>
            </View>
            <View style={[styles.track, over && styles.trackOver]}>
              <View style={[styles.fill, { width: `${pct}%` }, over && styles.fillOver]} />
            </View>
            <Text style={[styles.summaryRemaining, over && styles.summaryOver]}>
              {over
                ? `${(loggedCalories - calorieTarget).toLocaleString()} kcal over target`
                : `${(calorieTarget - loggedCalories).toLocaleString()} kcal to go`}
            </Text>
          </View>
        )
      })()}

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
                  <Pressable
                    style={styles.stepBtn}
                    onPress={() => change(e.foodId, -1)}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove a serving of ${food.name}`}
                  >
                    <Text style={styles.stepText}>−</Text>
                  </Pressable>
                  <Pressable
                    style={styles.stepBtn}
                    onPress={() => change(e.foodId, 1)}
                    accessibilityRole="button"
                    accessibilityLabel={`Add a serving of ${food.name}`}
                  >
                    <Text style={styles.stepText}>＋</Text>
                  </Pressable>
                  <Pressable
                    style={styles.stepBtn}
                    onPress={() => remove(e.foodId)}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${food.name} from today's log`}
                  >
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

      {groupedFoods.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.empty}>No foods match “{query}”.</Text>
        </View>
      ) : (
        groupedFoods.map(({ cat, foods }) => (
          <View key={cat} style={styles.card}>
            <View style={styles.groupHead}>
              <Text style={styles.groupEmoji}>{CATEGORY_ICON[cat]}</Text>
              <Text style={styles.groupLabel}>{cat}</Text>
            </View>
            {foods.map((food, i) => (
              <Pressable
                key={food.id}
                style={[styles.addRow, i === foods.length - 1 && styles.rowLast]}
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
          </View>
        ))
      )}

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
  summary: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 16,
    ...shadow,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryVal: { fontSize: 14, fontWeight: '700', color: colors.text },
  summaryOver: { color: colors.pop },
  summaryRemaining: { fontSize: 12, color: colors.textMuted, marginTop: 6, fontWeight: '600' },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primarySoft,
    overflow: 'hidden',
  },
  trackOver: { backgroundColor: colors.popSoft },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.accent },
  fillOver: { backgroundColor: colors.pop },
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
  groupHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  groupEmoji: { fontSize: 15 },
  groupLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  note: {
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    fontStyle: 'italic',
  },
})
