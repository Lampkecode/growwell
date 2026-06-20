import { useCallback, useMemo, useState } from 'react'
import {
  ActivityIndicator,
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
import { ageInMonths } from '../../lib/nutrition'
import { getMealPlan, logMeal } from '../../lib/meals'
import { mealsBySlot, buildSampleDay, mealTotals } from '../../lib/mealLibrary'
import { computeMealNutrition } from '../../lib/mealRecommend'
import { getFavorites, toggleFavorite } from '../../lib/mealFavorites'
import { addFromRecos } from '../../lib/shopping'
import { addFoodsToDay, DAYS } from '../../lib/mealPlanner'
import { MEAL_EMOJI, MEAL_LABEL, MealSlot } from '../../lib/intake'
import { FOODS } from '../../data/foodNutrition'
import { FOOD_META } from '../../lib/shopping'
import { ALLERGEN_OPTIONS } from '../../data/allergens'
import { MealTemplate } from '../../data/mealTemplates'
import { Child } from '../../types'
import { showToast } from '../../lib/toast'
import ChildNavBar from '../../components/ChildNavBar'
import Display from '../../components/Display'
import { MealPlan } from '../../data/mealPlans'
import { colors, fabShadow, radius, shadow } from '../../lib/theme'

const FOOD = new Map(FOODS.map((f) => [f.id, f]))
const foodName = (id: string) => FOOD.get(id)?.name ?? id
const ingredientLine = (t: MealTemplate) => t.items.map((it) => foodName(it.foodId)).join(' · ')
const allergenLabel = (a: string) => ALLERGEN_OPTIONS.find((o) => o.value === a)?.label ?? a

// ── Meal card (browse + favorites + sample day) ──────────────────────────────
function MealCard({
  meal,
  faved,
  onToggleFav,
  onOpen,
}: {
  meal: MealTemplate
  faved: boolean
  onToggleFav: () => void
  onOpen: () => void
}) {
  const n = computeMealNutrition(meal, FOODS)
  return (
    <Pressable style={styles.mealCard} onPress={onOpen} accessibilityRole="button">
      <View style={styles.mealMain}>
        <Text style={styles.mealName}>{meal.name}</Text>
        <Text style={styles.mealIngredients} numberOfLines={2}>
          {ingredientLine(meal)}
        </Text>
        <Text style={styles.mealMacros}>
          ~{n.calories} kcal · {n.protein} g protein
        </Text>
      </View>
      <Pressable
        onPress={onToggleFav}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={faved ? `Unfavorite ${meal.name}` : `Favorite ${meal.name}`}
      >
        <Ionicons
          name={faved ? 'heart' : 'heart-outline'}
          size={22}
          color={faved ? colors.pop : colors.textMuted}
        />
      </Pressable>
    </Pressable>
  )
}

export default function MealPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [child, setChild] = useState<Child | null>(null)
  const [plan, setPlan] = useState<MealPlan | null>(null)
  const [favorites, setFavorites] = useState<string[]>([])
  const [seed, setSeed] = useState(0)
  const [detail, setDetail] = useState<MealTemplate | null>(null)
  const [planningOpen, setPlanningOpen] = useState(false) // day picker inside detail
  const [loading, setLoading] = useState(true)

  useFocusEffect(
    useCallback(() => {
      Promise.all([getChildById(id), getFavorites(id)]).then(([c, favs]) => {
        if (c) {
          setChild(c)
          setPlan(getMealPlan(c.birth_date))
        }
        setFavorites(favs)
        setLoading(false)
      })
    }, [id])
  )

  const months = child ? ageInMonths(child.birth_date) : 0
  const slots = useMemo(
    () => (child && months >= 12 ? mealsBySlot(child.birth_date, child.allergens) : []),
    [child, months]
  )
  const sampleDay = useMemo(
    () => (child && months >= 12 ? buildSampleDay(child.birth_date, child.allergens, seed) : null),
    [child, months, seed]
  )
  const favMeals = useMemo(
    () => slots.flatMap((g) => g.meals).filter((m) => favorites.includes(m.id)),
    [slots, favorites]
  )

  async function onToggleFav(mealId: string) {
    setFavorites(await toggleFavorite(id, mealId))
  }

  async function logOne(meal: MealTemplate) {
    await logMeal(id, meal)
    showToast(`Logged ${meal.name}`)
    setDetail(null)
  }

  async function logSampleDay() {
    if (!sampleDay) return
    for (const meal of sampleDay.meals) await logMeal(id, meal)
    showToast("Logged today's sample day")
  }

  async function addToShopping(meal: MealTemplate) {
    const n = computeMealNutrition(meal, FOODS)
    await addFromRecos(id, [{ template: meal, calories: n.calories, protein: n.protein }])
    showToast('Added ingredients to shopping')
  }

  async function addToPlannerDay(meal: MealTemplate, day: number) {
    const names = meal.items.map((it) => FOOD_META[it.foodId]?.name ?? foodName(it.foodId))
    await addFoodsToDay(id, day, names)
    setPlanningOpen(false)
    setDetail(null)
    showToast(`Added to ${DAYS[day]}`)
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }
  if (!child || !plan) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Profile not found.</Text>
      </View>
    )
  }

  // Infants (<12mo) have no real meal templates — keep the milk / soft-food guide.
  if (months < 12) {
    return (
      <View style={styles.screen}>
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Display variant="l" weight="bold" color={colors.text}>
              {child.name}'s day
            </Display>
            <Text style={styles.headerSub}>A sample day of meals, sized for this age.</Text>
          </View>
          <View style={styles.introCard}>
            <Ionicons name="information-circle" size={18} color={colors.accent} />
            <Text style={styles.introText}>{plan.intro}</Text>
          </View>
          {plan.meals.map((meal) => (
            <View key={meal.name} style={styles.staticCard}>
              <Text style={styles.staticName}>
                {meal.emoji} {meal.name}
              </Text>
              <Text style={styles.staticIdea}>{meal.idea}</Text>
            </View>
          ))}
          <View style={styles.portions}>
            <Text style={styles.portionsTitle}>🍽️ Portion guide</Text>
            <Text style={styles.portionsText}>{plan.portions}</Text>
          </View>
        </ScrollView>
        <ChildNavBar childId={id} />
      </View>
    )
  }

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Display variant="l" weight="bold" color={colors.text}>
            {child.name}'s meals
          </Display>
          <Text style={styles.headerSub}>{plan.intro}</Text>
        </View>

        {/* Sample day */}
        {sampleDay && sampleDay.meals.length > 0 && (
          <View style={styles.sampleCard}>
            <View style={styles.sampleHead}>
              <Text style={styles.sampleTitle}>Today's sample day</Text>
              <Pressable
                onPress={() => setSeed((s) => s + 1)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Shuffle the sample day"
              >
                <Text style={styles.shuffle}>🎲 Shuffle</Text>
              </Pressable>
            </View>
            {sampleDay.meals.map((meal) => (
              <Pressable key={meal.id} style={styles.sampleRow} onPress={() => setDetail(meal)}>
                <Text style={styles.sampleSlot}>{MEAL_EMOJI[meal.time]}</Text>
                <View style={styles.sampleRowMain}>
                  <Text style={styles.sampleMeal}>{meal.name}</Text>
                  <Text style={styles.sampleIngredients} numberOfLines={1}>
                    {ingredientLine(meal)}
                  </Text>
                </View>
              </Pressable>
            ))}
            <Text style={styles.sampleTotal}>
              Day total ~{sampleDay.calories} kcal · {sampleDay.protein} g protein
            </Text>
            <Pressable style={styles.logDayBtn} onPress={logSampleDay} accessibilityRole="button">
              <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
              <Text style={styles.logDayBtnText}>Log this day</Text>
            </Pressable>
          </View>
        )}

        <Pressable style={styles.planBtn} onPress={() => router.push(`/planner/${id}`)}>
          <Ionicons name="calendar-outline" size={18} color="#FFFFFF" />
          <Text style={styles.planBtnText}>Plan the week &amp; make a shopping list</Text>
        </Pressable>

        {/* Favorites */}
        {favMeals.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>❤️ Favorites</Text>
            {favMeals.map((meal) => (
              <MealCard
                key={meal.id}
                meal={meal}
                faved
                onToggleFav={() => onToggleFav(meal.id)}
                onOpen={() => setDetail(meal)}
              />
            ))}
          </View>
        )}

        {/* Browse by slot */}
        {slots.map((group) => (
          <View key={group.slot} style={styles.section}>
            <Text style={styles.sectionLabel}>
              {MEAL_EMOJI[group.slot]} {MEAL_LABEL[group.slot]}
            </Text>
            {group.meals.map((meal) => (
              <MealCard
                key={meal.id}
                meal={meal}
                faved={favorites.includes(meal.id)}
                onToggleFav={() => onToggleFav(meal.id)}
                onOpen={() => setDetail(meal)}
              />
            ))}
          </View>
        ))}

        {/* Portion guide */}
        <View style={styles.portions}>
          <Text style={styles.portionsTitle}>🍽️ Portion guide</Text>
          <Text style={styles.portionsText}>{plan.portions}</Text>
        </View>

        <Text style={styles.disclaimer}>
          Example ideas for {child.name} — adapt portions and foods to appetite, culture, and any
          allergies. Speak with your paediatrician about specific concerns.
        </Text>
      </ScrollView>

      {/* Meal detail */}
      <Modal
        visible={detail != null}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setDetail(null)
          setPlanningOpen(false)
        }}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            {detail && <MealDetail meal={detail} />}
            {detail && (
              <>
                {planningOpen ? (
                  <View>
                    <Text style={styles.pickDayLabel}>Add to which day?</Text>
                    <View style={styles.dayChips}>
                      {DAYS.map((d, i) => (
                        <Pressable
                          key={d}
                          style={styles.dayChip}
                          onPress={() => addToPlannerDay(detail, i)}
                          accessibilityRole="button"
                          accessibilityLabel={`Add to ${d}`}
                        >
                          <Text style={styles.dayChipText}>{d}</Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                ) : (
                  <View style={styles.actionRow}>
                    <Pressable
                      style={[styles.actionBtn, styles.actionPrimary]}
                      onPress={() => logOne(detail)}
                    >
                      <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
                      <Text style={styles.actionPrimaryText}>Log it</Text>
                    </Pressable>
                    <Pressable style={styles.actionBtn} onPress={() => setPlanningOpen(true)}>
                      <Ionicons name="calendar-outline" size={18} color={colors.primary} />
                      <Text style={styles.actionText}>Plan</Text>
                    </Pressable>
                    <Pressable style={styles.actionBtn} onPress={() => addToShopping(detail)}>
                      <Ionicons name="cart-outline" size={18} color={colors.primary} />
                      <Text style={styles.actionText}>Shop</Text>
                    </Pressable>
                  </View>
                )}
                <Pressable
                  style={styles.closeBtn}
                  onPress={() => {
                    setDetail(null)
                    setPlanningOpen(false)
                  }}
                  accessibilityRole="button"
                >
                  <Text style={styles.closeText}>Close</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>

      <ChildNavBar childId={id} />
    </View>
  )
}

// ── Meal detail contents (ingredients + full nutrition) ──────────────────────
function MealDetail({ meal }: { meal: MealTemplate }) {
  const t = mealTotals(meal, FOODS)
  const rows: { label: string; value: string }[] = [
    { label: 'Calories', value: `${Math.round(t.calories)} kcal` },
    { label: 'Protein', value: `${t.protein} g` },
    { label: 'Fat', value: `${t.fat} g` },
    { label: 'Saturated fat', value: `${t.saturatedFat} g` },
    { label: 'Carbs', value: `${t.carbs} g` },
    { label: 'Sugar', value: `${t.sugar} g` },
    { label: 'Fiber', value: `${t.fiber} g` },
  ]
  return (
    <View>
      <Text style={styles.detailSlot}>
        {MEAL_EMOJI[meal.time]} {MEAL_LABEL[meal.time]}
      </Text>
      <Text style={styles.detailName}>{meal.name}</Text>

      <Text style={styles.detailSub}>Ingredients</Text>
      {meal.items.map((it) => {
        const f = FOOD.get(it.foodId)
        return (
          <Text key={it.foodId} style={styles.detailItem}>
            • {it.servings} × {f?.serving ?? 'serving'} {f?.name ?? it.foodId}
          </Text>
        )
      })}

      {meal.avoidAllergens.length > 0 && (
        <Text style={styles.detailAllergens}>
          Contains: {meal.avoidAllergens.map(allergenLabel).join(', ')}
        </Text>
      )}

      <Text style={styles.detailSub}>Nutrition (whole meal)</Text>
      <View style={styles.nutriGrid}>
        {rows.map((r) => (
          <View key={r.label} style={styles.nutriCell}>
            <Text style={styles.nutriValue}>{r.value}</Text>
            <Text style={styles.nutriLabel}>{r.label}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  muted: { fontSize: 16, color: colors.textMuted },
  header: { marginBottom: 16 },
  headerSub: { fontSize: 14, color: colors.textMuted, marginTop: 4, lineHeight: 20 },
  introCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: colors.primarySofter,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  introText: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 21 },
  // Sample day
  sampleCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  sampleHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  sampleTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  shuffle: { fontSize: 13, fontWeight: '700', color: colors.primary },
  sampleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  sampleSlot: { fontSize: 20, width: 26, textAlign: 'center' },
  sampleRowMain: { flex: 1 },
  sampleMeal: { fontSize: 15, fontWeight: '600', color: colors.text },
  sampleIngredients: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  sampleTotal: { fontSize: 12, color: colors.textMuted, marginTop: 6, marginBottom: 12 },
  logDayBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.pop,
    borderRadius: radius.pill,
    paddingVertical: 13,
    ...fabShadow,
  },
  logDayBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  planBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: 14,
    marginBottom: 18,
  },
  planBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  // Sections / cards
  section: { marginBottom: 18 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  mealCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    ...shadow,
  },
  mealMain: { flex: 1 },
  mealName: { fontSize: 15, fontWeight: '700', color: colors.text },
  mealIngredients: { fontSize: 13, color: colors.textMuted, marginTop: 2, lineHeight: 18 },
  mealMacros: { fontSize: 12, color: colors.primary, fontWeight: '600', marginTop: 4 },
  // Static (infant)
  staticCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...shadow,
  },
  staticName: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 4 },
  staticIdea: { fontSize: 14, color: colors.textMuted, lineHeight: 21 },
  // Portions
  portions: { backgroundColor: colors.primarySofter, borderRadius: 16, padding: 18, marginBottom: 14 },
  portionsTitle: { fontSize: 15, fontWeight: '700', color: colors.primary, marginBottom: 6 },
  portionsText: { fontSize: 14, color: colors.text, lineHeight: 21 },
  disclaimer: { fontSize: 12, color: colors.textFaint, lineHeight: 17, fontStyle: 'italic' },
  // Modal
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 22,
    paddingBottom: 34,
  },
  detailSlot: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailName: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 2, marginBottom: 12 },
  detailSub: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 12,
    marginBottom: 6,
  },
  detailItem: { fontSize: 14, color: colors.text, lineHeight: 22 },
  detailAllergens: { fontSize: 13, color: colors.danger, fontWeight: '600', marginTop: 8 },
  nutriGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 2 },
  nutriCell: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    minWidth: 88,
  },
  nutriValue: { fontSize: 15, fontWeight: '800', color: colors.text },
  nutriLabel: { fontSize: 11, color: colors.textMuted, marginTop: 1 },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 18 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  actionPrimary: { backgroundColor: colors.pop, borderColor: colors.pop, ...fabShadow },
  actionPrimaryText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  actionText: { color: colors.primary, fontSize: 14, fontWeight: '700' },
  pickDayLabel: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 18, marginBottom: 10 },
  dayChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dayChip: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  dayChipText: { fontSize: 14, fontWeight: '700', color: colors.primary },
  closeBtn: { alignItems: 'center', paddingVertical: 14, marginTop: 6 },
  closeText: { fontSize: 15, fontWeight: '700', color: colors.textMuted },
})
