import { useCallback, useMemo, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { FOODS, FoodNutrition } from '../../data/foodNutrition'
import { getLoggedDates, getIntakeForDate, setIntakeForDate, today, yesterday, IntakeEntry, groupByMeal, MEAL_SLOTS, MEAL_LABEL, MEAL_EMOJI } from '../../lib/intake'
import { getChildById } from '../../lib/storage'
import { showToast } from '../../lib/toast'
import { getNutritionNeeds } from '../../lib/nutrition'
import { sumIntake } from '../../lib/intakeTotals'
import { getCustomFoods } from '../../lib/customFoods'
import { colors, radius, shadow } from '../../lib/theme'

interface DayLog {
  date: string
  entries: IntakeEntry[]
  calories: number
}

// "Mon 14 Apr 2026" — a friendly label from a YYYY-MM-DD string (parsed as local).
function formatDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function FoodHistoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [days, setDays] = useState<DayLog[]>([])
  const [calorieTarget, setCalorieTarget] = useState<number | null>(null)
  const [customFoods, setCustomFoods] = useState<FoodNutrition[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)

  const load = useCallback(async () => {
    const [dates, child, custom] = await Promise.all([
      getLoggedDates(id),
      getChildById(id),
      getCustomFoods(),
    ])
    const allFoods = [...FOODS, ...custom]
    const logs = await Promise.all(
      dates.map(async (date) => {
        const entries = await getIntakeForDate(id, date)
        return { date, entries, calories: sumIntake(entries, allFoods).calories }
      })
    )
    setCustomFoods(custom)
    setDays(logs)
    if (child) {
      const needs = getNutritionNeeds(
        child.birth_date,
        child.weight_kg,
        child.sex,
        child.activity_level
      )
      setCalorieTarget(needs.calories)
    }
    setLoading(false)
  }, [id])

  useFocusEffect(
    useCallback(() => {
      load()
    }, [load])
  )

  const foodsById = useMemo(
    () => new Map([...FOODS, ...customFoods].map((f) => [f.id, f])),
    [customFoods]
  )
  const todayStr = today()
  const yesterdayStr = yesterday()
  const dayLabel = (date: string) =>
    date === todayStr ? 'Today' : date === yesterdayStr ? 'Yesterday' : formatDate(date)
  const avgCals = days.length
    ? Math.round(days.reduce((s, d) => s + d.calories, 0) / days.length)
    : 0

  // Edit a logged food on a past (or today's) day — adjust servings or remove it.
  // Persists immediately and re-totals the day; a day with no foods left drops out.
  async function editFood(date: string, foodId: string, action: 'inc' | 'dec' | 'remove') {
    const day = days.find((d) => d.date === date)
    if (!day) return
    const prevEntries = day.entries
    let entries: IntakeEntry[]
    if (action === 'remove') {
      entries = day.entries.filter((e) => e.foodId !== foodId)
    } else {
      entries = day.entries
        .map((e) =>
          e.foodId === foodId
            ? { ...e, servings: Math.round((e.servings + (action === 'inc' ? 0.5 : -0.5)) * 2) / 2 }
            : e
        )
        .filter((e) => e.servings > 0)
    }
    await setIntakeForDate(id, date, entries)
    applyDayEntries(date, entries)
    if (action === 'remove') {
      const name = foodsById.get(foodId)?.name ?? 'food'
      showToast(`Removed ${name}`, {
        label: 'Undo',
        onPress: async () => {
          await setIntakeForDate(id, date, prevEntries)
          load()
        },
      })
    }
  }

  // Move a logged food to the next meal slot (breakfast → lunch → dinner → snack).
  async function cycleMeal(date: string, foodId: string) {
    const day = days.find((d) => d.date === date)
    if (!day) return
    const entries = day.entries.map((e) => {
      if (e.foodId !== foodId) return e
      const cur = e.meal && MEAL_SLOTS.includes(e.meal) ? MEAL_SLOTS.indexOf(e.meal) : -1
      return { ...e, meal: MEAL_SLOTS[(cur + 1) % MEAL_SLOTS.length] }
    })
    await setIntakeForDate(id, date, entries)
    applyDayEntries(date, entries)
  }

  // Persist-then-render helper: re-total the day and drop it if it's now empty.
  function applyDayEntries(date: string, entries: IntakeEntry[]) {
    const calories = sumIntake(entries, [...FOODS, ...customFoods]).calories
    setDays((prev) => {
      const i = prev.findIndex((d) => d.date === date)
      if (i < 0) return prev
      const copy = [...prev]
      if (entries.length === 0) copy.splice(i, 1)
      else copy[i] = { ...prev[i], entries, calories }
      return copy
    })
  }

  // One day card. Rendered by the FlatList, so a year of logged days virtualizes
  // instead of all mounting at once.
  const renderDay = ({ item: day }: { item: DayLog }) => {
    const isOpen = expanded === day.date
    const over = calorieTarget != null && day.calories > calorieTarget
    return (
      <View style={[styles.card, day.date === todayStr && styles.cardToday]}>
        <Pressable
          style={styles.dayHead}
          onPress={() => setExpanded(isOpen ? null : day.date)}
          accessibilityRole="button"
          accessibilityLabel={`${dayLabel(day.date)}, ${day.calories} calories. Tap to ${
            isOpen ? 'collapse' : 'expand'
          }.`}
        >
          <View style={styles.dayInfo}>
            <Text style={styles.dayDate}>{dayLabel(day.date)}</Text>
            <Text style={styles.dayMeta}>
              {day.entries.length} food{day.entries.length !== 1 ? 's' : ''}
            </Text>
          </View>
          <View style={styles.dayRight}>
            <Text style={[styles.dayCals, over && styles.dayCalsOver]}>
              {Math.round(day.calories).toLocaleString()}
              {calorieTarget != null && (
                <Text style={styles.dayTarget}> / {calorieTarget.toLocaleString()}</Text>
              )}{' '}
              kcal
            </Text>
            <Ionicons
              name={isOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={colors.textMuted}
            />
          </View>
        </Pressable>

        {calorieTarget != null && (
          <View style={styles.dayTrack}>
            <View
              style={[
                styles.dayFill,
                { width: `${Math.min(100, Math.round((day.calories / calorieTarget) * 100))}%` },
                over && styles.dayFillOver,
              ]}
            />
          </View>
        )}

        {isOpen && (
          <View style={styles.dayBody}>
            {groupByMeal(day.entries).map((group) => (
              <View key={group.slot}>
                <Text style={styles.mealHead}>
                  {group.slot === 'other'
                    ? '🍽️ Other'
                    : `${MEAL_EMOJI[group.slot]} ${MEAL_LABEL[group.slot]}`}
                </Text>
                {group.entries.map((e, i) => {
                  const food = foodsById.get(e.foodId)
                  return (
                    <View
                      key={e.foodId}
                      style={[styles.foodRow, i === group.entries.length - 1 && styles.rowLast]}
                    >
                  <View style={styles.foodInfo}>
                    <Text style={styles.foodName} numberOfLines={1}>
                      {food ? food.name : e.foodId}
                    </Text>
                    <Text style={styles.foodServing}>
                      {e.servings} × {food ? food.serving : 'serving'}
                      {food ? ` · ${Math.round(e.servings * food.calories)} kcal` : ''}
                    </Text>
                  </View>
                  <Pressable
                    style={styles.mealPill}
                    onPress={() => cycleMeal(day.date, e.foodId)}
                    accessibilityRole="button"
                    accessibilityLabel={`Move ${food ? food.name : e.foodId} to the next meal`}
                  >
                    <Text style={styles.mealPillText}>
                      {e.meal && MEAL_EMOJI[e.meal] ? MEAL_EMOJI[e.meal] : '🍽️'}
                    </Text>
                  </Pressable>
                  <Pressable
                    style={styles.stepBtn}
                    onPress={() => editFood(day.date, e.foodId, 'dec')}
                    accessibilityRole="button"
                    accessibilityLabel={`Reduce ${food ? food.name : e.foodId}`}
                  >
                    <Text style={styles.stepText}>−</Text>
                  </Pressable>
                  <Pressable
                    style={styles.stepBtn}
                    onPress={() => editFood(day.date, e.foodId, 'inc')}
                    accessibilityRole="button"
                    accessibilityLabel={`Add more ${food ? food.name : e.foodId}`}
                  >
                    <Text style={styles.stepText}>＋</Text>
                  </Pressable>
                  <Pressable
                    style={styles.rmBtn}
                    onPress={() => editFood(day.date, e.foodId, 'remove')}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${food ? food.name : e.foodId}`}
                  >
                    <Ionicons name="trash-outline" size={16} color={colors.danger} />
                  </Pressable>
                    </View>
                  )
                })}
              </View>
            ))}
          </View>
        )}
      </View>
    )
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={days}
      keyExtractor={(d) => d.date}
      extraData={`${expanded}|${calorieTarget}`}
      renderItem={renderDay}
      initialNumToRender={12}
      windowSize={11}
      removeClippedSubviews
      ListHeaderComponent={
        days.length > 0 ? (
          <View style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <Ionicons name="stats-chart" size={18} color={colors.accent} />
            </View>
            <View style={styles.summaryText}>
              <Text style={styles.summaryStat}>
                {days.length} day{days.length !== 1 ? 's' : ''} logged
              </Text>
              <Text style={styles.summarySub}>
                Avg {avgCals.toLocaleString()} kcal/day
                {calorieTarget != null ? ` · target ${calorieTarget.toLocaleString()}` : ''}
              </Text>
            </View>
          </View>
        ) : null
      }
      ListFooterComponent={
        days.length > 0 ? (
          <Text style={styles.note}>Tap a day to see — or fix — what was logged.</Text>
        ) : null
      }
      ListEmptyComponent={
        loading ? null : (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIcon}>
              <Ionicons name="calendar-outline" size={26} color={colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>Nothing logged yet</Text>
            <Text style={styles.empty}>
              Days you log food will show up here so you can look back.
            </Text>
          </View>
        )
      }
    />
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 48 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...shadow,
  },
  cardToday: { borderLeftWidth: 3, borderLeftColor: colors.pop },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...shadow,
  },
  summaryIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryText: { flex: 1 },
  summaryStat: { fontSize: 16, fontWeight: '800', color: colors.text },
  summarySub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  dayHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dayInfo: { flex: 1 },
  dayDate: { fontSize: 15, fontWeight: '700', color: colors.text },
  dayMeta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  dayRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dayCals: { fontSize: 14, fontWeight: '700', color: colors.text },
  dayCalsOver: { color: colors.pop },
  dayTarget: { fontWeight: '600', color: colors.textMuted },
  dayTrack: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    marginTop: 10,
  },
  dayFill: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 5,
    elevation: 3,
  },
  dayFillOver: { backgroundColor: colors.pop, shadowColor: colors.pop },
  dayBody: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 4,
  },
  mealHead: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 10,
    marginBottom: 2,
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0 },
  foodInfo: { flex: 1, minWidth: 0 },
  foodName: { fontSize: 15, fontWeight: '600', color: colors.text },
  foodServing: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  mealPill: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealPillText: { fontSize: 15 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 16, fontWeight: '800', color: colors.textMuted },
  rmBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyWrap: { alignItems: 'center', paddingTop: 56, paddingHorizontal: 24 },
  emptyIcon: {
    width: 92,
    height: 92,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySofter,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 6 },
  empty: { fontSize: 14, color: colors.textMuted, lineHeight: 20, textAlign: 'center' },
  note: {
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    fontStyle: 'italic',
    marginTop: 4,
  },
})
