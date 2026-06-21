import { useCallback, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Modal,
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
  addFoodsToDay,
  clearDay,
  clearPlan,
  copyDay,
  buildShoppingList,
} from '../../lib/mealPlanner'
import { mealsBySlot, mealTotals, buildSampleDay } from '../../lib/mealLibrary'
import { getDislikes } from '../../lib/mealDislikes'
import { MealTemplate } from '../../data/mealTemplates'
import { addFromPlan, FOOD_META } from '../../lib/shopping'
import { FOODS } from '../../data/foodNutrition'
import { showToast } from '../../lib/toast'
import PrimaryButton from '../../components/PrimaryButton'
import { colors, fabShadow, radius, shadow } from '../../lib/theme'

const SLOT_LABEL: Record<string, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snacks',
}
const FOOD_NAME = new Map(FOODS.map((f) => [f.id, f.name]))
// A meal's ingredients as shopping/planner food names (canonical FOOD_META name
// so they merge cleanly into the shopping list).
function mealFoodNames(meal: MealTemplate): string[] {
  return meal.items.map((it) => FOOD_META[it.foodId]?.name ?? FOOD_NAME.get(it.foodId) ?? it.foodId)
}

export default function PlannerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [child, setChild] = useState<Child | null>(null)
  const [plan, setPlan] = useState<WeekPlan>({})
  const [day, setDay] = useState(0)
  const [loading, setLoading] = useState(true)
  const [dislikes, setDislikes] = useState<string[]>([])
  const [mealPickerOpen, setMealPickerOpen] = useState(false)

  useFocusEffect(
    useCallback(() => {
      Promise.all([getChildById(id), getPlan(id), getDislikes(id)]).then(([c, p, d]) => {
        setChild(c)
        setPlan(p)
        setDislikes(d)
        setLoading(false)
      })
    }, [id])
  )

  const foods = useMemo(
    () => (child ? getFoodGuide(child.birth_date, child.allergens).foods : []),
    [child]
  )
  const mealGroups = useMemo(
    () => (child ? mealsBySlot(child.birth_date, child.allergens, undefined, dislikes) : []),
    [child, dislikes]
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

  async function addMeal(meal: MealTemplate) {
    setMealPickerOpen(false)
    setPlan(await addFoodsToDay(id, day, mealFoodNames(meal)))
    showToast(`Added ${meal.name} to ${DAYS[day]}`)
  }

  // Drops a deterministic balanced day (one meal per slot) onto the selected day.
  // A fresh seed each tap rotates the picks so repeated taps offer variety.
  async function fillBalancedDay() {
    if (!child) return
    const { meals } = buildSampleDay(child.birth_date, child.allergens, Date.now() % 997)
    if (meals.length === 0) return
    const names = meals.flatMap(mealFoodNames)
    setPlan(await addFoodsToDay(id, day, names))
    showToast(`Filled ${DAYS[day]} with a balanced day`)
  }

  // Fill every *empty* weekday with a varied balanced day, leaving days that
  // already have foods untouched.
  function fillWeek() {
    if (!child) return
    const empty = DAYS.map((_, i) => i).filter((i) => (plan[i]?.length ?? 0) === 0)
    if (empty.length === 0) {
      showToast('Every day already has foods')
      return
    }
    Alert.alert('Fill the week?', `Adds a balanced day to the ${empty.length} empty day${empty.length === 1 ? '' : 's'}.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Fill',
        onPress: async () => {
          let next = plan
          for (const i of empty) {
            const { meals } = buildSampleDay(child.birth_date, child.allergens, i + 1)
            if (meals.length === 0) continue
            next = await addFoodsToDay(id, i, meals.flatMap(mealFoodNames))
          }
          setPlan(next)
          showToast('Filled the week with balanced days')
        },
      },
    ])
  }

  function onClearWeek() {
    const planned = Object.values(plan).reduce((n, d) => n + (d?.length ?? 0), 0)
    if (planned === 0) {
      showToast('Nothing planned yet')
      return
    }
    Alert.alert('Clear the week?', "This removes every day's planned foods.", [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear all',
        style: 'destructive',
        onPress: async () => {
          await clearPlan(id)
          setPlan({})
          showToast('Cleared the week')
        },
      },
    ])
  }

  function onClearDay() {
    Alert.alert(`Clear ${DAYS[day]}?`, "This removes that day's planned foods.", [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          setPlan(await clearDay(id, day))
          showToast(`Cleared ${DAYS[day]}`)
        },
      },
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

      {mealGroups.length > 0 && (
        <View style={styles.weekActions}>
          <Pressable
            style={styles.fillWeekBtn}
            onPress={fillWeek}
            accessibilityRole="button"
            accessibilityLabel="Fill the empty days of the week with balanced meals"
          >
            <Ionicons name="sparkles" size={15} color={colors.pop} />
            <Text style={styles.fillWeekText}>Fill the week</Text>
          </Pressable>
          <Pressable
            style={styles.clearWeekBtn}
            onPress={onClearWeek}
            accessibilityRole="button"
            accessibilityLabel="Clear every planned day this week"
          >
            <Ionicons name="trash-outline" size={15} color={colors.danger} />
            <Text style={styles.clearWeekText}>Clear week</Text>
          </Pressable>
        </View>
      )}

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
          {mealGroups.length > 0 && (
            <Pressable
              style={styles.addMealBtn}
              onPress={() => setMealPickerOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={`Add a whole meal to ${DAYS[day]}`}
            >
              <Ionicons name="add-circle-outline" size={16} color={colors.primary} />
              <Text style={styles.addMealText}>Add a meal — drops its ingredients in</Text>
            </Pressable>
          )}
          <View style={styles.dayActions}>
            {mealGroups.length > 0 && (
              <Pressable
                style={styles.dayActionBtn}
                onPress={fillBalancedDay}
                accessibilityRole="button"
                accessibilityLabel={`Fill ${DAYS[day]} with a balanced day`}
              >
                <Ionicons name="sparkles-outline" size={15} color={colors.primary} />
                <Text style={styles.dayActionText}>Fill balanced day</Text>
              </Pressable>
            )}
            {daySel.length > 0 && (
              <Pressable
                style={styles.dayActionBtn}
                onPress={onClearDay}
                accessibilityRole="button"
                accessibilityLabel={`Clear ${DAYS[day]}`}
              >
                <Ionicons name="trash-outline" size={15} color={colors.danger} />
                <Text style={[styles.dayActionText, { color: colors.danger }]}>Clear day</Text>
              </Pressable>
            )}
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
            <PrimaryButton
              label="Add this week's foods to shopping"
              icon="cart-outline"
              onPress={sendToShopping}
            />
          </>
        )}
      </View>

      <Modal
        visible={mealPickerOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setMealPickerOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setMealPickerOpen(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Add a meal to {DAYS[day]}</Text>
            <Text style={styles.modalSub}>
              Its ingredients drop onto the day and flow into your shopping list.
            </Text>
            <ScrollView style={styles.modalScroll}>
              {mealGroups.map((g) => (
                <View key={g.slot} style={styles.mealGroup}>
                  <Text style={styles.mealSlot}>{SLOT_LABEL[g.slot] ?? g.slot}</Text>
                  {g.meals.map((meal) => {
                    const cals = Math.round(mealTotals(meal).calories)
                    return (
                      <Pressable
                        key={meal.id}
                        style={styles.mealRow}
                        onPress={() => addMeal(meal)}
                        accessibilityRole="button"
                        accessibilityLabel={`Add ${meal.name}, about ${cals} calories`}
                      >
                        <View style={styles.mealRowText}>
                          <Text style={styles.mealName}>{meal.name}</Text>
                          <Text style={styles.mealMeta}>
                            {meal.items.length} ingredient{meal.items.length === 1 ? '' : 's'} · ~{cals} cal
                          </Text>
                        </View>
                        <Ionicons name="add-circle" size={22} color={colors.primary} />
                      </Pressable>
                    )
                  })}
                </View>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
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
    borderRadius: radius.card,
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
  addMealBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingVertical: 9,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  addMealText: { fontSize: 13, fontWeight: '800', color: colors.primary },
  dayActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  dayActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  dayActionText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  weekActions: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  fillWeekBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.popSoft,
    borderRadius: radius.pill,
    paddingVertical: 11,
  },
  fillWeekText: { fontSize: 14, fontWeight: '800', color: colors.pop },
  clearWeekBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: 11,
    paddingHorizontal: 16,
  },
  clearWeekText: { fontSize: 14, fontWeight: '700', color: colors.danger },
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
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
    maxHeight: '82%',
  },
  modalHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: 14,
  },
  modalTitle: { fontSize: 19, fontWeight: '800', color: colors.text },
  modalSub: { fontSize: 13, color: colors.textMuted, marginTop: 4, marginBottom: 12, lineHeight: 18 },
  modalScroll: { flexGrow: 0 },
  mealGroup: { marginBottom: 14 },
  mealSlot: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textFaint,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  mealRowText: { flex: 1 },
  mealName: { fontSize: 15, fontWeight: '700', color: colors.text },
  mealMeta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
})
