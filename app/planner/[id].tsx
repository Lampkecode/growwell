import { useCallback, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { getChildById } from '../../lib/storage'
import { getFoodGuide } from '../../lib/foods'
import { Child } from '../../types'
import {
  DAYS,
  WeekPlan,
  getPlan,
  toggleFood,
  copyDay,
  buildShoppingList,
} from '../../lib/mealPlanner'
import { addFromPlan } from '../../lib/shopping'
import { showToast } from '../../lib/toast'
import { colors, fabShadow, radius, shadow } from '../../lib/theme'

export default function PlannerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [child, setChild] = useState<Child | null>(null)
  const [plan, setPlan] = useState<WeekPlan>({})
  const [day, setDay] = useState(0)
  const [loading, setLoading] = useState(true)

  useFocusEffect(
    useCallback(() => {
      Promise.all([getChildById(id), getPlan(id)]).then(([c, p]) => {
        setChild(c)
        setPlan(p)
        setLoading(false)
      })
    }, [id])
  )

  const foods = useMemo(
    () => (child ? getFoodGuide(child.birth_date, child.allergens).foods : []),
    [child]
  )
  const shopping = useMemo(() => buildShoppingList(plan), [plan])

  async function onToggle(food: string) {
    setPlan(await toggleFood(id, day, food))
  }

  function onCopyDay() {
    const weekdays = [0, 1, 2, 3, 4].filter((d) => d !== day)
    const everyDay = [0, 1, 2, 3, 4, 5, 6].filter((d) => d !== day)
    Alert.alert(`Copy ${DAYS[day]}'s foods to…`, undefined, [
      {
        text: 'Weekdays (Mon–Fri)',
        onPress: async () => {
          setPlan(await copyDay(id, day, weekdays))
          showToast(`Copied ${DAYS[day]} to weekdays`)
        },
      },
      {
        text: 'Every other day',
        onPress: async () => {
          setPlan(await copyDay(id, day, everyDay))
          showToast(`Copied ${DAYS[day]} to every day`)
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ])
  }

  async function sendToShopping() {
    await addFromPlan(id, plan)
    router.push(`/shopping/${id}`)
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  if (!child) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Profile not found.</Text>
      </View>
    )
  }

  const daySel = plan[day] ?? []
  // Prep guidance for the foods picked for this day (only those with a note).
  const selectedNotes = foods.filter((f) => daySel.includes(f.name) && f.note)

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.intro}>
        Tap foods onto each day, then turn the week into a shopping list.
      </Text>
      <Text style={styles.autosave}>Changes save automatically.</Text>

      <View style={styles.dayRow}>
        {DAYS.map((d, i) => {
          const count = plan[i]?.length ?? 0
          return (
            <Pressable
              key={d}
              style={[styles.dayTab, i === day && styles.dayTabActive]}
              onPress={() => setDay(i)}
              accessibilityRole="tab"
              accessibilityState={{ selected: i === day }}
              accessibilityLabel={`${d}${count > 0 ? `, ${count} food${count === 1 ? '' : 's'} planned` : ''}`}
            >
              <Text style={[styles.dayText, i === day && styles.dayTextActive]}>{d}</Text>
              {count > 0 ? (
                <View style={[styles.badge, i === day && styles.badgeActive]}>
                  <Text style={[styles.badgeText, i === day && styles.badgeTextActive]}>{count}</Text>
                </View>
              ) : (
                <View style={styles.badgeSpacer} />
              )}
            </Pressable>
          )
        })}
      </View>

      {foods.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.muted}>No foods to plan at this age yet.</Text>
        </View>
      ) : (
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View style={[styles.iconChip, { backgroundColor: colors.successSoft }]}>
              <Ionicons name="restaurant" size={15} color={colors.accent} />
            </View>
            <Text style={styles.cardTitle}>Tap foods for {DAYS[day]}</Text>
          </View>
          <View style={styles.chips}>
            {foods.map((f) => {
              const on = daySel.includes(f.name)
              return (
                <Pressable
                  key={f.name}
                  style={[styles.chip, on && styles.chipOn]}
                  onPress={() => onToggle(f.name)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${f.name}${on ? ', planned' : ''}`}
                >
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>
                    {f.emoji} {f.name}
                  </Text>
                </Pressable>
              )
            })}
          </View>

          {daySel.length > 0 && (
            <Pressable
              style={styles.copyBtn}
              onPress={onCopyDay}
              accessibilityRole="button"
              accessibilityLabel={`Copy ${DAYS[day]}'s foods to other days`}
            >
              <Ionicons name="copy-outline" size={15} color={colors.primary} />
              <Text style={styles.copyBtnText}>Copy {DAYS[day]} to other days</Text>
            </Pressable>
          )}

          {selectedNotes.length > 0 && (
            <View style={styles.notes}>
              {selectedNotes.map((f) => (
                <Text key={f.name} style={styles.noteLine}>
                  <Text style={styles.noteName}>{f.emoji} {f.name}:</Text> {f.note}
                </Text>
              ))}
            </View>
          )}
        </View>
      )}

      <View style={styles.card}>
        <View style={styles.cardHead}>
          <View style={[styles.iconChip, { backgroundColor: colors.popSoft }]}>
            <Ionicons name="cart" size={15} color={colors.pop} />
          </View>
          <Text style={styles.cardTitle}>Shopping list</Text>
        </View>
        {shopping.length === 0 ? (
          <Text style={styles.muted}>Pick foods across the week to build a list.</Text>
        ) : (
          <>
            <Text style={styles.shopSummary}>
              {shopping.length} {shopping.length === 1 ? 'food' : 'foods'} planned this week
            </Text>
            <Pressable style={styles.shopBtn} onPress={sendToShopping}>
              <Ionicons name="cart-outline" size={18} color="#FFFFFF" />
              <Text style={styles.shopBtnText}>Add this week's foods to shopping list</Text>
              <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
            </Pressable>
          </>
        )}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 48 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  muted: { fontSize: 14, color: colors.textMuted },
  intro: { fontSize: 15, color: colors.textMuted, lineHeight: 21, marginBottom: 4 },
  autosave: { fontSize: 12, color: colors.textFaint, marginBottom: 16 },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginTop: 14,
    paddingVertical: 6,
  },
  copyBtnText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  notes: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    gap: 6,
  },
  noteLine: { fontSize: 12, color: colors.textMuted, lineHeight: 17 },
  noteName: { fontWeight: '700', color: colors.text },
  dayRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  dayTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    marginHorizontal: 2,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  dayTabActive: { backgroundColor: colors.primary },
  dayText: { fontSize: 13, fontWeight: '700', color: colors.textMuted },
  dayTextActive: { color: '#FFFFFF' },
  // Count of foods planned that day — a glanceable badge under the weekday.
  badge: {
    minWidth: 16,
    height: 16,
    borderRadius: radius.pill,
    paddingHorizontal: 4,
    marginTop: 4,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeActive: { backgroundColor: 'rgba(255,255,255,0.3)' },
  badgeText: { fontSize: 10, fontWeight: '800', color: colors.bg },
  badgeTextActive: { color: '#FFFFFF' },
  badgeSpacer: { height: 16, marginTop: 4 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  iconChip: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  chipTextOn: { color: '#FFFFFF' },
  shopSummary: { fontSize: 14, color: colors.textMuted, marginBottom: 12 },
  shopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.pop,
    borderRadius: radius.pill,
    paddingVertical: 14,
    paddingHorizontal: 16,
    ...fabShadow,
  },
  shopBtnText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
})
