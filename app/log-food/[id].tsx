import { useCallback, useMemo, useState } from 'react'
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Alert } from 'react-native'
import { FOODS, FoodNutrition } from '../../data/foodNutrition'
import {
  getIntake,
  getIntakeForDate,
  addIntakeEntry,
  removeIntakeEntry,
  copyYesterdayIntake,
  clearIntake,
  setIntakeForDate,
  today,
  yesterday,
  IntakeEntry,
  groupByMeal,
  MEAL_LABEL,
  MEAL_EMOJI,
} from '../../lib/intake'
import { getRecentFoods, pushRecentFood } from '../../lib/recentFoods'
import { getChildById } from '../../lib/storage'
import { getNutritionNeeds } from '../../lib/nutrition'
import { sumIntake } from '../../lib/intakeTotals'
import { getCalorieProjection } from '../../lib/calorieProjection'
import {
  getCustomFoods,
  addCustomFood,
  removeCustomFood,
  isCustomFood,
} from '../../lib/customFoods'
import { FOOD_META, CATEGORY_ORDER, ShoppingCategory } from '../../lib/shopping'
import { showToast } from '../../lib/toast'
import ChildNavBar from '../../components/ChildNavBar'
import { colors, radius, shadow } from '../../lib/theme'

const CATEGORY_ICON: Record<ShoppingCategory, string> = {
  Produce: '🥦',
  Protein: '🥩',
  Dairy: '🥛',
  Grains: '🌾',
  Other: '🛒',
}

// Tinted chip behind each aisle icon — matches the shopping list's aisle colours.
const CATEGORY_TINT: Record<ShoppingCategory, string> = {
  Produce: colors.successSoft,
  Protein: colors.popSoft,
  Dairy: colors.infoSoft,
  Grains: colors.warnSoft,
  Other: colors.primarySoft,
}

export default function LogFoodScreen() {
  const { id, q } = useLocalSearchParams<{ id: string; q?: string }>()
  const router = useRouter()
  const [entries, setEntries] = useState<IntakeEntry[]>([])
  const [recent, setRecent] = useState<string[]>([])
  const [yesterdayCount, setYesterdayCount] = useState(0)
  const [calorieTarget, setCalorieTarget] = useState<number | null>(null)
  const [proteinTarget, setProteinTarget] = useState<number | null>(null)
  const [customFoods, setCustomFoods] = useState<FoodNutrition[]>([])
  // Pre-seed the search when arriving from a "find in log" deep link (q param).
  const [query, setQuery] = useState(typeof q === 'string' ? q : '')
  // Inline "add a custom food" form.
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newCalories, setNewCalories] = useState('')
  const [newProtein, setNewProtein] = useState('')
  const [showMoreNutrients, setShowMoreNutrients] = useState(false)
  const [newFat, setNewFat] = useState('')
  const [newSatFat, setNewSatFat] = useState('')
  const [newCarbs, setNewCarbs] = useState('')
  const [newSugar, setNewSugar] = useState('')
  const [newFiber, setNewFiber] = useState('')

  const load = useCallback(async () => {
    const [e, r, prev, child, custom] = await Promise.all([
      getIntake(id),
      getRecentFoods(id),
      getIntakeForDate(id, yesterday()),
      getChildById(id),
      getCustomFoods(),
    ])
    setEntries(e)
    setRecent(r)
    setYesterdayCount(prev.length)
    setCustomFoods(custom)
    if (child) {
      const needs = getNutritionNeeds(child.birth_date, child.weight_kg, child.sex, child.activity_level)
      setCalorieTarget(needs.calories)
      setProteinTarget(needs.protein)
    }
  }, [id])
  useFocusEffect(
    useCallback(() => {
      load()
    }, [load])
  )

  // The full catalogue = built-in foods + the parent's own custom foods.
  const allFoods = useMemo(() => [...FOODS, ...customFoods], [customFoods])
  const foodsById = useMemo(() => new Map(allFoods.map((f) => [f.id, f])), [allFoods])
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? allFoods.filter((f) => f.name.toLowerCase().includes(q)) : allFoods
  }, [query, allFoods])

  // Custom foods get their own "My foods" section; the rest group by food aisle.
  const customMatches = useMemo(() => filtered.filter((f) => isCustomFood(f.id)), [filtered])
  const groupedFoods = useMemo(
    () =>
      CATEGORY_ORDER.map((cat) => ({
        cat,
        foods: filtered.filter(
          (f) => !isCustomFood(f.id) && (FOOD_META[f.id]?.category ?? 'Other') === cat
        ),
      })).filter((g) => g.foods.length > 0),
    [filtered]
  )

  // Running totals for the day's log, so progress is visible without leaving
  // this screen.
  const loggedTotals = useMemo(() => sumIntake(entries, allFoods), [entries, allFoods])
  const loggedCalories = loggedTotals.calories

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

  function openAddFood() {
    setNewName(query.trim()) // prefill with whatever they searched
    setNewCalories('')
    setNewProtein('')
    setShowMoreNutrients(false)
    setNewFat('')
    setNewSatFat('')
    setNewCarbs('')
    setNewSugar('')
    setNewFiber('')
    setAdding(true)
  }

  async function saveCustomFood() {
    const name = newName.trim()
    const calories = parseFloat(newCalories)
    if (!name || isNaN(calories) || calories <= 0) {
      showToast('Enter a name and calories.')
      return
    }
    const protein = parseFloat(newProtein)
    const numOrUndef = (s: string) => {
      const n = parseFloat(s)
      return isNaN(n) ? undefined : n
    }
    const food = await addCustomFood({
      name,
      calories,
      protein: isNaN(protein) ? 0 : protein,
      fat: numOrUndef(newFat),
      saturatedFat: numOrUndef(newSatFat),
      carbs: numOrUndef(newCarbs),
      sugar: numOrUndef(newSugar),
      fiber: numOrUndef(newFiber),
    })
    setAdding(false)
    setQuery('')
    await change(food.id, 1) // log it straight away (also reloads custom foods)
    showToast(`Added ${name}`)
  }

  function confirmClearToday() {
    Alert.alert("Clear today's log", 'Remove everything logged today?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          const restore = entries // snapshot of today's log before clearing
          await clearIntake(id)
          await load()
          showToast("Cleared today's log", {
            label: 'Undo',
            onPress: async () => {
              await setIntakeForDate(id, today(), restore)
              await load()
            },
          })
        },
      },
    ])
  }

  function confirmRemoveCustom(food: FoodNutrition) {
    Alert.alert('Remove food', `Remove "${food.name}" from your custom foods?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await removeCustomFood(food.id)
          await load()
        },
      },
    ])
  }

  const searching = query.trim().length > 0

  return (
    <View style={styles.screen}>
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Search is the first thing you reach — no scrolling past the day's log. */}
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search foods…"
          placeholderTextColor={colors.placeholder}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Clear search">
            <Ionicons name="close-circle" size={18} color={colors.textFaint} />
          </Pressable>
        )}
      </View>

      {/* The day's dashboard hides while searching so results show immediately. */}
      {!searching && (
        <>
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
            <View style={styles.summaryFooter}>
              <Text style={[styles.summaryRemaining, over && styles.summaryOver]}>
                {over
                  ? `${(loggedCalories - calorieTarget).toLocaleString()} kcal over target`
                  : `${(calorieTarget - loggedCalories).toLocaleString()} kcal to go`}
              </Text>
            </View>
            {proteinTarget != null && (
              <View style={styles.proteinRow}>
                <Text style={styles.proteinLabel}>Protein</Text>
                <View style={styles.proteinTrack}>
                  <View
                    style={[
                      styles.proteinFill,
                      {
                        width: `${Math.min(100, Math.round((loggedTotals.protein / proteinTarget) * 100))}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.proteinVal}>
                  {Math.round(loggedTotals.protein)}/{Math.round(proteinTarget)}g
                </Text>
              </View>
            )}
            {(() => {
              const proj = getCalorieProjection(loggedCalories, calorieTarget, new Date().getHours())
              if (!proj || loggedCalories === 0) return null
              const badgeColor =
                proj.status === 'behind'
                  ? colors.warn
                  : proj.status === 'over'
                    ? colors.primary
                    : colors.accent
              return (
                <View style={[styles.paceBadge, { backgroundColor: badgeColor + '22' }]}>
                  <View style={[styles.paceDot, { backgroundColor: badgeColor }]} />
                  <Text style={[styles.paceText, { color: badgeColor }]}>{proj.message}</Text>
                </View>
              )
            })()}
          </View>
        )
      })()}

      <Pressable
        style={styles.historyLink}
        onPress={() => router.push(`/food-history/${id}`)}
        accessibilityRole="button"
        accessibilityLabel="View past days of food logs"
      >
        <Ionicons name="time-outline" size={18} color={colors.primary} />
        <Text style={styles.historyLinkText}>View past days</Text>
        <Ionicons name="chevron-forward" size={16} color={colors.primary} />
      </Pressable>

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
          <View style={styles.loggedHead}>
            <Text style={styles.cardTitle}>
              Logged today · {entries.length} food{entries.length === 1 ? '' : 's'}
            </Text>
            <Pressable
              onPress={confirmClearToday}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Clear today's log"
            >
              <Text style={styles.clearText}>Clear</Text>
            </Pressable>
          </View>
          {groupByMeal(entries).map((group) => (
            <View key={group.slot}>
              <Text style={styles.mealHead}>
                {group.slot === 'other'
                  ? '🍽️ Other'
                  : `${MEAL_EMOJI[group.slot]} ${MEAL_LABEL[group.slot]}`}
              </Text>
              {group.entries.map((e, i) => {
                const food = foodsById.get(e.foodId)
                if (!food) return null
                return (
                  <View
                    key={e.foodId}
                    style={[styles.loggedRow, i === group.entries.length - 1 && styles.rowLast]}
                  >
                    <View style={styles.loggedInfo}>
                      <Text style={styles.foodName}>{food.name}</Text>
                      <Text style={styles.foodServing}>
                        {e.servings} × {food.serving} · {Math.round(e.servings * food.calories)} kcal
                      </Text>
                    </View>
                    <View style={styles.stepper}>
                      <Pressable
                        style={styles.stepBtn}
                        onPress={() => change(e.foodId, -0.5)}
                        accessibilityRole="button"
                        accessibilityLabel={`Remove half a serving of ${food.name}`}
                      >
                        <Text style={styles.stepText}>−</Text>
                      </Pressable>
                      <Pressable
                        style={styles.stepBtn}
                        onPress={() => change(e.foodId, 0.5)}
                        accessibilityRole="button"
                        accessibilityLabel={`Add half a serving of ${food.name}`}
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
          ))}
        </View>
      )}

      {quickAdd.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quick add</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.qaShelf}
            keyboardShouldPersistTaps="handled"
          >
            {quickAdd.map((foodId) => {
              const food = foodsById.get(foodId)
              if (!food) return null
              return (
                <View key={foodId} style={styles.qaTile}>
                  <View style={styles.qaInfo}>
                    <Text style={styles.qaName} numberOfLines={2}>
                      {food.name}
                    </Text>
                    <Text style={styles.qaServing} numberOfLines={1}>
                      {food.serving}
                    </Text>
                  </View>
                  <View style={styles.qaBtns}>
                    <Pressable
                      style={styles.qaHalf}
                      onPress={() => change(foodId, 0.5)}
                      accessibilityRole="button"
                      accessibilityLabel={`Add half a serving of ${food.name}`}
                    >
                      <Text style={styles.qaHalfText}>½</Text>
                    </Pressable>
                    <Pressable
                      style={styles.qaAdd}
                      onPress={() => change(foodId, 1)}
                      accessibilityRole="button"
                      accessibilityLabel={`Add one serving of ${food.name}`}
                    >
                      <Text style={styles.qaAddText}>＋1</Text>
                    </Pressable>
                  </View>
                </View>
              )
            })}
          </ScrollView>
        </View>
      )}
        </>
      )}

      {adding ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Add a custom food</Text>
          <TextInput
            style={styles.formInput}
            placeholder="Name (e.g. Grandma's stew)"
            placeholderTextColor={colors.placeholder}
            value={newName}
            onChangeText={setNewName}
            autoFocus
          />
          <View style={styles.formRow}>
            <TextInput
              style={[styles.formInput, styles.formInputHalf]}
              placeholder="Calories"
              placeholderTextColor={colors.placeholder}
              value={newCalories}
              onChangeText={setNewCalories}
              keyboardType="number-pad"
            />
            <TextInput
              style={[styles.formInput, styles.formInputHalf]}
              placeholder="Protein g (optional)"
              placeholderTextColor={colors.placeholder}
              value={newProtein}
              onChangeText={setNewProtein}
              keyboardType="decimal-pad"
            />
          </View>

          {showMoreNutrients ? (
            <>
              <View style={styles.formRow}>
                <TextInput
                  style={[styles.formInput, styles.formInputHalf]}
                  placeholder="Fat g"
                  placeholderTextColor={colors.placeholder}
                  value={newFat}
                  onChangeText={setNewFat}
                  keyboardType="decimal-pad"
                />
                <TextInput
                  style={[styles.formInput, styles.formInputHalf]}
                  placeholder="Saturated fat g"
                  placeholderTextColor={colors.placeholder}
                  value={newSatFat}
                  onChangeText={setNewSatFat}
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={styles.formRow}>
                <TextInput
                  style={[styles.formInput, styles.formInputHalf]}
                  placeholder="Carbs g"
                  placeholderTextColor={colors.placeholder}
                  value={newCarbs}
                  onChangeText={setNewCarbs}
                  keyboardType="decimal-pad"
                />
                <TextInput
                  style={[styles.formInput, styles.formInputHalf]}
                  placeholder="Sugar g"
                  placeholderTextColor={colors.placeholder}
                  value={newSugar}
                  onChangeText={setNewSugar}
                  keyboardType="decimal-pad"
                />
              </View>
              <TextInput
                style={styles.formInput}
                placeholder="Fiber g"
                placeholderTextColor={colors.placeholder}
                value={newFiber}
                onChangeText={setNewFiber}
                keyboardType="decimal-pad"
              />
            </>
          ) : (
            <Pressable
              onPress={() => setShowMoreNutrients(true)}
              accessibilityRole="button"
              hitSlop={8}
            >
              <Text style={styles.moreNutrientsLink}>+ More nutrients (optional)</Text>
            </Pressable>
          )}

          <View style={styles.formBtns}>
            <Pressable style={styles.formCancel} onPress={() => setAdding(false)}>
              <Text style={styles.formCancelText}>Cancel</Text>
            </Pressable>
            <Pressable style={styles.formSave} onPress={saveCustomFood} accessibilityRole="button">
              <Text style={styles.formSaveText}>Save & log</Text>
            </Pressable>
          </View>
          <Text style={styles.formHint}>
            Counts toward calories and any nutrients you add. Add more for fuller tracking, or
            leave them blank.
          </Text>
        </View>
      ) : (
        <View style={styles.findRow}>
          <Pressable
            style={[styles.findBtn, styles.findBtnPrimary]}
            onPress={() => router.push(`/scan-food/${id}`)}
            accessibilityRole="button"
            accessibilityLabel="Scan a barcode"
          >
            <Ionicons name="barcode" size={20} color={colors.primary} />
            <Text style={styles.findBtnText}>Scan barcode</Text>
          </Pressable>
          <Pressable
            style={styles.findBtn}
            onPress={openAddFood}
            accessibilityRole="button"
            accessibilityLabel="Add your own food"
          >
            <Ionicons name="create-outline" size={20} color={colors.primary} />
            <Text style={styles.findBtnText}>Add manually</Text>
          </Pressable>
        </View>
      )}

      {customMatches.length > 0 && (
        <View style={styles.card}>
          <View style={styles.groupHead}>
            <View style={[styles.groupChip, { backgroundColor: colors.warnSoft }]}>
              <Text style={styles.groupEmoji}>⭐</Text>
            </View>
            <Text style={styles.groupLabel}>My foods</Text>
          </View>
          {customMatches.map((food, i) => (
            <Pressable
              key={food.id}
              style={[styles.loggedRow, i === customMatches.length - 1 && styles.rowLast]}
              onLongPress={() => confirmRemoveCustom(food)}
              delayLongPress={350}
              accessibilityLabel={food.name}
              accessibilityHint="Long-press to remove this custom food"
            >
              <View style={styles.loggedInfo}>
                <Text style={styles.foodName}>{food.name}</Text>
                <Text style={styles.foodServing}>
                  {food.serving} · {food.calories} kcal
                </Text>
              </View>
              <View style={styles.stepper}>
                <Pressable
                  style={styles.portionBtn}
                  onPress={() => change(food.id, 0.5)}
                  accessibilityRole="button"
                  accessibilityLabel={`Add half a serving of ${food.name}`}
                >
                  <Text style={styles.portionText}>½</Text>
                </Pressable>
                <Pressable
                  style={styles.portionBtn}
                  onPress={() => change(food.id, 1)}
                  accessibilityRole="button"
                  accessibilityLabel={`Add one serving of ${food.name}`}
                >
                  <Text style={styles.portionText}>＋1</Text>
                </Pressable>
              </View>
            </Pressable>
          ))}
        </View>
      )}

      {groupedFoods.length === 0 && customMatches.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.empty}>
            No foods match “{query}”. Use “Add your own food” above to log it.
          </Text>
        </View>
      ) : (
        groupedFoods.map(({ cat, foods }) => (
          <View key={cat} style={styles.card}>
            <View style={styles.groupHead}>
              <View style={[styles.groupChip, { backgroundColor: CATEGORY_TINT[cat] }]}>
                <Text style={styles.groupEmoji}>{CATEGORY_ICON[cat]}</Text>
              </View>
              <Text style={styles.groupLabel}>{cat}</Text>
            </View>
            {foods.map((food, i) => (
              <View
                key={food.id}
                style={[styles.loggedRow, i === foods.length - 1 && styles.rowLast]}
              >
                <View style={styles.loggedInfo}>
                  <Text style={styles.foodName}>{food.name}</Text>
                  <Text style={styles.foodServing}>
                    {food.serving} · {food.calories} kcal
                  </Text>
                </View>
                <View style={styles.stepper}>
                  <Pressable
                    style={styles.portionBtn}
                    onPress={() => change(food.id, 0.5)}
                    accessibilityRole="button"
                    accessibilityLabel={`Add half a serving of ${food.name}`}
                  >
                    <Text style={styles.portionText}>½</Text>
                  </Pressable>
                  <Pressable
                    style={styles.portionBtn}
                    onPress={() => change(food.id, 1)}
                    accessibilityRole="button"
                    accessibilityLabel={`Add one serving of ${food.name}`}
                  >
                    <Text style={styles.portionText}>＋1</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        ))
      )}

      <Text style={styles.note}>
        Built-in values are per the listed serving (USDA FoodData Central). Custom foods use
        the calories you enter.
      </Text>
    </ScrollView>
      <ChildNavBar childId={id} />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 48 },
  summary: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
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
  summaryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  summaryRemaining: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  proteinRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  proteinLabel: { fontSize: 12, fontWeight: '700', color: colors.textMuted, width: 50 },
  proteinTrack: {
    flex: 1,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  proteinFill: { height: 6, borderRadius: radius.pill, backgroundColor: colors.accent },
  proteinVal: { fontSize: 12, fontWeight: '600', color: colors.textMuted, fontVariant: ['tabular-nums'] },
  paceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  paceDot: { width: 7, height: 7, borderRadius: 4 },
  paceText: { fontSize: 13, fontWeight: '600' },
  loggedHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  clearText: { fontSize: 13, fontWeight: '700', color: colors.danger },
  track: {
    height: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  trackOver: { backgroundColor: colors.popSoft },
  fill: {
    height: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 5,
    elevation: 3,
  },
  fillOver: { backgroundColor: colors.pop, shadowColor: colors.pop },
  copyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primarySofter,
    borderRadius: radius.card,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  historyLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: colors.primarySofter,
    marginBottom: 16,
  },
  historyLinkText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  copyTextWrap: { flex: 1 },
  copyTitle: { fontSize: 15, fontWeight: '700', color: colors.primary },
  copySub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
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
  mealHead: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 12,
    marginBottom: 2,
  },
  loggedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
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
  // "Recently logged" horizontal shelf (Spotify recents row).
  qaShelf: { paddingTop: 10, paddingRight: 4, gap: 10 },
  qaTile: {
    width: 132,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 12,
    justifyContent: 'space-between',
  },
  qaInfo: { minHeight: 52 },
  qaName: { fontSize: 14, fontWeight: '700', color: colors.text, lineHeight: 18 },
  qaServing: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  qaBtns: { flexDirection: 'row', gap: 6, marginTop: 10 },
  qaHalf: {
    width: 36,
    height: 32,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySofter,
  },
  qaHalfText: { fontSize: 14, fontWeight: '700', color: colors.primary },
  qaAdd: {
    flex: 1,
    height: 32,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  qaAddText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  empty: { fontSize: 14, color: colors.textMuted, paddingVertical: 8, lineHeight: 20 },
  findRow: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  findBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  findBtnPrimary: { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  findBtnText: { fontSize: 14, fontWeight: '700', color: colors.primary },
  formInput: {
    backgroundColor: colors.bg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: colors.text,
    marginTop: 10,
  },
  formRow: { flexDirection: 'row', gap: 10 },
  formInputHalf: { flex: 1 },
  formBtns: { flexDirection: 'row', gap: 10, marginTop: 12 },
  formCancel: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  formCancelText: { fontSize: 15, fontWeight: '700', color: colors.textMuted },
  formSave: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: colors.primary,
  },
  formSaveText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  formHint: { fontSize: 12, color: colors.textFaint, lineHeight: 17, marginTop: 10 },
  moreNutrientsLink: { fontSize: 13, color: colors.primary, fontWeight: '700', marginTop: 4 },
  groupHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  groupChip: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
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
