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
import { ageInMonths, getNutritionNeeds } from '../../lib/nutrition'
import { getMealPlan, logMeal } from '../../lib/meals'
import { mealsBySlot, mealsForChild, sampleDayCandidates, mealTotals, dayFit } from '../../lib/mealLibrary'
import { computeMealNutrition } from '../../lib/mealRecommend'
import { getFavorites, toggleFavorite } from '../../lib/mealFavorites'
import { getDislikes, toggleDislike } from '../../lib/mealDislikes'
import { getCustomMeals, removeCustomMeal, isCustomMeal } from '../../lib/customMeals'
import { addFromRecos } from '../../lib/shopping'
import { addFoodsToDay, DAYS } from '../../lib/mealPlanner'
import { MEAL_EMOJI, MEAL_LABEL, MealSlot } from '../../lib/intake'
import { FOODS } from '../../data/foodNutrition'
import { FOOD_META } from '../../lib/shopping'
import { ALLERGEN_OPTIONS } from '../../data/allergens'
import { MEAL_TEMPLATES, MealTemplate } from '../../data/mealTemplates'
import { Child } from '../../types'
import { showToast } from '../../lib/toast'
import ChildNavBar from '../../components/ChildNavBar'
import Display from '../../components/Display'
import PrimaryButton from '../../components/PrimaryButton'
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
  custom,
  onToggleFav,
  onOpen,
}: {
  meal: MealTemplate
  faved: boolean
  custom?: boolean
  onToggleFav: () => void
  onOpen: () => void
}) {
  const n = computeMealNutrition(meal, FOODS)
  return (
    <Pressable style={styles.mealCard} onPress={onOpen} accessibilityRole="button">
      <View style={styles.mealMain}>
        <View style={styles.mealNameRow}>
          <Text style={styles.mealName}>{meal.name}</Text>
          {custom && (
            <View style={styles.customBadge}>
              <Text style={styles.customBadgeText}>Custom</Text>
            </View>
          )}
        </View>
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
  const [dislikes, setDislikes] = useState<string[]>([])
  const [customMeals, setCustomMeals] = useState<MealTemplate[]>([])
  const [picks, setPicks] = useState<Record<string, number>>({}) // sample-day pick index per slot
  const [detail, setDetail] = useState<MealTemplate | null>(null)
  const [mult, setMult] = useState(1) // servings multiplier in the detail sheet
  const [planningOpen, setPlanningOpen] = useState(false) // day picker inside detail
  const [planDayOpen, setPlanDayOpen] = useState(false) // day picker for the whole sample day
  const [showHidden, setShowHidden] = useState(false)
  const [loading, setLoading] = useState(true)

  useFocusEffect(
    useCallback(() => {
      Promise.all([getChildById(id), getFavorites(id), getDislikes(id), getCustomMeals(id)]).then(
        ([c, favs, dis, custom]) => {
          if (c) {
            setChild(c)
            setPlan(getMealPlan(c.birth_date))
          }
          setFavorites(favs)
          setDislikes(dis)
          setCustomMeals(custom)
          setLoading(false)
        }
      )
    }, [id])
  )

  const months = child ? ageInMonths(child.birth_date) : 0
  // Built-in templates plus the parent's own meals.
  const allTemplates = useMemo(() => [...MEAL_TEMPLATES, ...customMeals], [customMeals])
  const needs = useMemo(
    () => (child ? getNutritionNeeds(child.birth_date, child.weight_kg, child.sex, child.activity_level) : null),
    [child]
  )
  const slots = useMemo(
    () => (child && months >= 12 ? mealsBySlot(child.birth_date, child.allergens, allTemplates, dislikes) : []),
    [child, months, dislikes, allTemplates]
  )
  // Per-slot candidate lists (favourites first, dislikes out); picks index into them.
  const candidates = useMemo(
    () =>
      child && months >= 12
        ? sampleDayCandidates(child.birth_date, child.allergens, { favorites, dislikes }, allTemplates)
        : [],
    [child, months, favorites, dislikes, allTemplates]
  )
  const dayMeals = useMemo(
    () => candidates.map((c) => c.meals[(picks[c.slot] ?? 0) % c.meals.length]),
    [candidates, picks]
  )
  const dayTotals = useMemo(() => {
    let calories = 0
    let protein = 0
    for (const meal of dayMeals) {
      const n = computeMealNutrition(meal, FOODS)
      calories += n.calories
      protein += n.protein
    }
    return { calories: Math.round(calories), protein: Math.round(protein * 10) / 10 }
  }, [dayMeals])
  const favMeals = useMemo(
    () => slots.flatMap((g) => g.meals).filter((m) => favorites.includes(m.id)),
    [slots, favorites]
  )
  // Disliked meals that would otherwise be relevant (age + allergen ok) — for the
  // "Hidden" restore list.
  const hiddenMeals = useMemo(
    () =>
      child
        ? mealsForChild(child.birth_date, child.allergens, allTemplates).filter((m) =>
            dislikes.includes(m.id)
          )
        : [],
    [child, dislikes, allTemplates]
  )
  const fit = needs ? dayFit(dayTotals.calories, needs.calories) : null

  function openDetail(meal: MealTemplate) {
    setMult(1)
    setPlanningOpen(false)
    setDetail(meal)
  }

  function swapSlot(slot: string) {
    setPicks((p) => ({ ...p, [slot]: (p[slot] ?? 0) + 1 }))
  }

  function shuffleDay() {
    const next: Record<string, number> = {}
    for (const c of candidates) next[c.slot] = Math.floor(Math.random() * c.meals.length)
    setPicks(next)
  }

  // Favourite/dislike are mutually exclusive.
  async function onToggleFav(mealId: string) {
    const nextFavs = await toggleFavorite(id, mealId)
    if (nextFavs.includes(mealId) && dislikes.includes(mealId)) {
      setDislikes(await toggleDislike(id, mealId))
    }
    setFavorites(nextFavs)
  }

  async function notForUs(meal: MealTemplate) {
    const nextDis = await toggleDislike(id, meal.id)
    if (nextDis.includes(meal.id) && favorites.includes(meal.id)) {
      setFavorites(await toggleFavorite(id, meal.id))
    }
    setDislikes(nextDis)
    setDetail(null)
    showToast(`Hidden ${meal.name}`)
  }

  async function restore(mealId: string) {
    setDislikes(await toggleDislike(id, mealId))
  }

  async function logOne(meal: MealTemplate) {
    await logMeal(id, meal, mult)
    showToast(`Logged ${meal.name}${mult !== 1 ? ` (×${mult})` : ''}`)
    setDetail(null)
  }

  async function logSampleDay() {
    for (const meal of dayMeals) await logMeal(id, meal)
    showToast("Logged today's sample day")
  }

  async function addDayToShopping() {
    await addFromRecos(
      id,
      dayMeals.map((m) => {
        const n = computeMealNutrition(m, FOODS)
        return { template: m, calories: n.calories, protein: n.protein }
      })
    )
    showToast("Added the day's ingredients to shopping")
  }

  async function addDayToPlanner(day: number) {
    const names = dayMeals.flatMap((m) =>
      m.items.map((it) => FOOD_META[it.foodId]?.name ?? foodName(it.foodId))
    )
    await addFoodsToDay(id, day, names)
    setPlanDayOpen(false)
    showToast(`Added the day to ${DAYS[day]}`)
  }

  async function deleteCustom(meal: MealTemplate) {
    setCustomMeals(await removeCustomMeal(id, meal.id))
    setDetail(null)
    showToast(`Deleted ${meal.name}`)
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

        {/* Sample day — swap any slot, or shuffle the whole day */}
        {candidates.length > 0 && (
          <View style={styles.sampleCard}>
            <View style={styles.sampleHead}>
              <Text style={styles.sampleTitle}>Today's sample day</Text>
              <Pressable
                onPress={shuffleDay}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Shuffle the whole day"
              >
                <Text style={styles.shuffle}>🎲 Shuffle</Text>
              </Pressable>
            </View>
            {candidates.map((c) => {
              const meal = c.meals[(picks[c.slot] ?? 0) % c.meals.length]
              return (
                <View key={c.slot} style={styles.sampleRow}>
                  <Pressable
                    style={styles.sampleRowTap}
                    onPress={() => openDetail(meal)}
                    accessibilityRole="button"
                  >
                    <Text style={styles.sampleSlot}>{MEAL_EMOJI[meal.time]}</Text>
                    <View style={styles.sampleRowMain}>
                      <Text style={styles.sampleMeal}>{meal.name}</Text>
                      <Text style={styles.sampleIngredients} numberOfLines={1}>
                        {ingredientLine(meal)}
                      </Text>
                    </View>
                  </Pressable>
                  {c.meals.length > 1 && (
                    <Pressable
                      style={styles.swapBtn}
                      onPress={() => swapSlot(c.slot)}
                      hitSlop={6}
                      accessibilityRole="button"
                      accessibilityLabel={`Swap the ${MEAL_LABEL[c.slot]} meal`}
                    >
                      <Ionicons name="swap-horizontal" size={18} color={colors.primary} />
                    </Pressable>
                  )}
                </View>
              )
            })}
            <View style={styles.sampleTotalRow}>
              <Text style={styles.sampleTotal}>
                ~{dayTotals.calories} kcal · {dayTotals.protein} g protein
                {needs ? ` · ${fit?.pct ?? 0}% of ${needs.calories}` : ''}
              </Text>
              {fit && (
                <View
                  style={[
                    styles.fitChip,
                    fit.label === 'On track'
                      ? styles.fitOk
                      : fit.label === 'Light'
                        ? styles.fitLight
                        : styles.fitHearty,
                  ]}
                >
                  <Text style={styles.fitText}>{fit.label}</Text>
                </View>
              )}
            </View>
            <PrimaryButton label="Log this day" icon="add-circle-outline" onPress={logSampleDay} />
            <View style={styles.dayActionRow}>
              <Pressable
                style={styles.dayActionBtn}
                onPress={addDayToShopping}
                accessibilityRole="button"
              >
                <Ionicons name="cart-outline" size={16} color={colors.primary} />
                <Text style={styles.dayActionText}>Shop this day</Text>
              </Pressable>
              <Pressable
                style={styles.dayActionBtn}
                onPress={() => setPlanDayOpen((v) => !v)}
                accessibilityRole="button"
              >
                <Ionicons name="calendar-outline" size={16} color={colors.primary} />
                <Text style={styles.dayActionText}>Plan this day</Text>
              </Pressable>
            </View>
            {planDayOpen && (
              <View style={styles.dayChips}>
                {DAYS.map((d, i) => (
                  <Pressable
                    key={d}
                    style={styles.dayChip}
                    onPress={() => addDayToPlanner(i)}
                    accessibilityRole="button"
                    accessibilityLabel={`Add the day to ${d}`}
                  >
                    <Text style={styles.dayChipText}>{d}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        )}

        <Pressable style={styles.createBtn} onPress={() => router.push(`/build-meal/${id}`)}>
          <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
          <Text style={styles.createBtnText}>Create a meal</Text>
        </Pressable>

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
                custom={isCustomMeal(meal.id)}
                faved
                onToggleFav={() => onToggleFav(meal.id)}
                onOpen={() => openDetail(meal)}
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
                custom={isCustomMeal(meal.id)}
                faved={favorites.includes(meal.id)}
                onToggleFav={() => onToggleFav(meal.id)}
                onOpen={() => openDetail(meal)}
              />
            ))}
          </View>
        ))}

        {/* Hidden ("not for us") — restore */}
        {hiddenMeals.length > 0 && (
          <View style={styles.section}>
            <Pressable
              style={styles.hiddenHead}
              onPress={() => setShowHidden((v) => !v)}
              accessibilityRole="button"
            >
              <Text style={styles.sectionLabel}>🚫 Hidden ({hiddenMeals.length})</Text>
              <Text style={styles.hiddenToggle}>{showHidden ? 'Hide' : 'Show'}</Text>
            </Pressable>
            {showHidden &&
              hiddenMeals.map((meal) => (
                <View key={meal.id} style={styles.hiddenRow}>
                  <Text style={styles.hiddenName} numberOfLines={1}>
                    {meal.name}
                  </Text>
                  <Pressable
                    onPress={() => restore(meal.id)}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel={`Restore ${meal.name}`}
                  >
                    <Text style={styles.hiddenRestore}>Restore</Text>
                  </Pressable>
                </View>
              ))}
          </View>
        )}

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
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => {
            setDetail(null)
            setPlanningOpen(false)
          }}
          accessibilityLabel="Close meal details"
        >
          <Pressable style={styles.modalSheet} onPress={() => {}}>
           <ScrollView showsVerticalScrollIndicator={false}>
            {detail && <MealDetail meal={detail} mult={mult} />}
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
                  <>
                    <View style={styles.servRow}>
                      <Text style={styles.servLabel}>Servings</Text>
                      <View style={styles.stepper}>
                        <Pressable
                          style={styles.stepBtn}
                          onPress={() => setMult((m) => Math.max(0.5, Math.round((m - 0.5) * 2) / 2))}
                          accessibilityRole="button"
                          accessibilityLabel="Fewer servings"
                        >
                          <Text style={styles.stepText}>−</Text>
                        </Pressable>
                        <Text style={styles.servVal}>×{mult}</Text>
                        <Pressable
                          style={styles.stepBtn}
                          onPress={() => setMult((m) => Math.round((m + 0.5) * 2) / 2)}
                          accessibilityRole="button"
                          accessibilityLabel="More servings"
                        >
                          <Text style={styles.stepText}>＋</Text>
                        </Pressable>
                      </View>
                    </View>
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
                    <View style={styles.prefRow}>
                      <Pressable
                        style={styles.prefBtn}
                        onPress={() => onToggleFav(detail.id)}
                        accessibilityRole="button"
                      >
                        <Ionicons
                          name={favorites.includes(detail.id) ? 'heart' : 'heart-outline'}
                          size={18}
                          color={favorites.includes(detail.id) ? colors.pop : colors.textMuted}
                        />
                        <Text style={styles.prefText}>
                          {favorites.includes(detail.id) ? 'Favorited' : 'Favorite'}
                        </Text>
                      </Pressable>
                      {isCustomMeal(detail.id) ? (
                        <Pressable
                          style={styles.prefBtn}
                          onPress={() => deleteCustom(detail)}
                          accessibilityRole="button"
                        >
                          <Ionicons name="trash-outline" size={18} color={colors.danger} />
                          <Text style={[styles.prefText, { color: colors.danger }]}>Delete</Text>
                        </Pressable>
                      ) : (
                        <Pressable
                          style={styles.prefBtn}
                          onPress={() => notForUs(detail)}
                          accessibilityRole="button"
                        >
                          <Ionicons name="close-circle-outline" size={18} color={colors.textMuted} />
                          <Text style={styles.prefText}>Not for us</Text>
                        </Pressable>
                      )}
                    </View>
                  </>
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
           </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      <ChildNavBar childId={id} />
    </View>
  )
}

// ── Meal detail contents (ingredients + full nutrition) ──────────────────────
function MealDetail({ meal, mult }: { meal: MealTemplate; mult: number }) {
  const t = mealTotals(meal, FOODS)
  const g = (n: number) => Math.round(n * mult * 10) / 10
  const rows: { label: string; value: string }[] = [
    { label: 'Calories', value: `${Math.round(t.calories * mult)} kcal` },
    { label: 'Protein', value: `${g(t.protein)} g` },
    { label: 'Fat', value: `${g(t.fat)} g` },
    { label: 'Saturated fat', value: `${g(t.saturatedFat)} g` },
    { label: 'Carbs', value: `${g(t.carbs)} g` },
    { label: 'Sugar', value: `${g(t.sugar)} g` },
    { label: 'Fiber', value: `${g(t.fiber)} g` },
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
            • {g(it.servings)} × {f?.serving ?? 'serving'} {f?.name ?? it.foodId}
          </Text>
        )
      })}

      {meal.avoidAllergens.length > 0 && (
        <Text style={styles.detailAllergens}>
          Contains: {meal.avoidAllergens.map(allergenLabel).join(', ')}
        </Text>
      )}

      <Text style={styles.detailSub}>Nutrition{mult !== 1 ? ` (×${mult})` : ' (whole meal)'}</Text>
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
    borderRadius: radius.card,
    padding: 16,
    marginBottom: 16,
  },
  introText: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 21 },
  // Sample day
  sampleCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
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
  sampleRow: { flexDirection: 'row', alignItems: 'center' },
  sampleRowTap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  swapBtn: { padding: 6, marginLeft: 4 },
  sampleSlot: { fontSize: 20, width: 26, textAlign: 'center' },
  sampleRowMain: { flex: 1 },
  sampleMeal: { fontSize: 15, fontWeight: '600', color: colors.text },
  sampleIngredients: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  sampleTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 6,
    marginBottom: 12,
  },
  sampleTotal: { flex: 1, fontSize: 12, color: colors.textMuted },
  fitChip: { borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 3 },
  fitOk: { backgroundColor: colors.successSoft },
  fitLight: { backgroundColor: colors.warnSoft },
  fitHearty: { backgroundColor: colors.surfaceAlt },
  fitText: { fontSize: 11, fontWeight: '800', color: colors.text },
  dayActionRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  dayActionBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dayActionText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  createBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primary,
    marginBottom: 12,
  },
  createBtnText: { color: colors.primary, fontSize: 14, fontWeight: '800' },
  mealNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  customBadge: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 1,
  },
  customBadgeText: { fontSize: 10, fontWeight: '800', color: colors.primary },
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
    borderRadius: radius.card,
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
    borderRadius: radius.card,
    padding: 16,
    marginBottom: 12,
    ...shadow,
  },
  staticName: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 4 },
  staticIdea: { fontSize: 14, color: colors.textMuted, lineHeight: 21 },
  // Portions
  portions: { backgroundColor: colors.primarySofter, borderRadius: radius.card, padding: 18, marginBottom: 14 },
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
    maxHeight: '88%',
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
  servRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
  },
  servLabel: { fontSize: 15, fontWeight: '700', color: colors.text },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 6,
  },
  stepBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 20, fontWeight: '700', color: colors.primary },
  servVal: { fontSize: 16, fontWeight: '800', color: colors.text, minWidth: 32, textAlign: 'center' },
  prefRow: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginTop: 14 },
  prefBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6 },
  prefText: { fontSize: 13, fontWeight: '700', color: colors.textMuted },
  hiddenHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hiddenToggle: { fontSize: 13, fontWeight: '700', color: colors.primary, marginBottom: 8 },
  hiddenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  hiddenName: { flex: 1, fontSize: 14, color: colors.textMuted },
  hiddenRestore: { fontSize: 13, fontWeight: '700', color: colors.primary },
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
