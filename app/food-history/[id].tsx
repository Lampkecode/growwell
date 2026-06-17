import { useCallback, useMemo, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { FOODS, FoodNutrition } from '../../data/foodNutrition'
import { getLoggedDates, getIntakeForDate, today, yesterday, IntakeEntry } from '../../lib/intake'
import { getChildById } from '../../lib/storage'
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
            {day.entries.map((e, i) => {
              const food = foodsById.get(e.foodId)
              return (
                <View
                  key={e.foodId}
                  style={[styles.foodRow, i === day.entries.length - 1 && styles.rowLast]}
                >
                  <Text style={styles.foodName}>{food ? food.name : e.foodId}</Text>
                  <Text style={styles.foodServing}>
                    {e.servings} × {food ? food.serving : 'serving'}
                    {food ? ` · ${Math.round(e.servings * food.calories)} kcal` : ''}
                  </Text>
                </View>
              )
            })}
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
          <Text style={styles.note}>Past days are read-only. Tap a day to see what was logged.</Text>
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
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0 },
  foodName: { fontSize: 15, fontWeight: '600', color: colors.text, flex: 1 },
  foodServing: { fontSize: 12, color: colors.textMuted, marginLeft: 12 },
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
