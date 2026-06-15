import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCallback, useEffect, useState } from 'react'
import { getChildById } from '../../lib/storage'
import { getNutritionNeeds, ageInMonths, formatCalorieRange, drinkWaterCups } from '../../lib/nutrition'
import { bmi, formatWeight, formatHeight } from '../../lib/utils'
import { getSettings, WeightUnit, HeightUnit } from '../../lib/settings'
import { getTip } from '../../lib/tips'
import { getFocus } from '../../lib/focus'
import { getFoodGuide } from '../../lib/foods'
import { buildSummary } from '../../lib/summary'
import {
  weightForAgePercentile,
  heightForAgePercentile,
  bmiForAgePercentile,
  classifyBmiPercentile,
  ordinal,
} from '../../lib/growthStandards'
import { Child, NutritionNeeds } from '../../types'
import NutritionPanel from '../../components/NutritionPanel'
import FoodSuggestions from '../../components/FoodSuggestions'
import WaterTracker from '../../components/WaterTracker'
import NutrientProgress from '../../components/NutrientProgress'
import Collapsible from '../../components/Collapsible'
import { getIntake, addIntakeEntry } from '../../lib/intake'
import { sumIntake, buildProgress, ProgressRow } from '../../lib/intakeTotals'
import { getCalorieProjection } from '../../lib/calorieProjection'
import { getRecommendedMeals, MealReco } from '../../lib/mealRecommend'
import { FOODS } from '../../data/foodNutrition'
import { avatarColors, colors, shadow } from '../../lib/theme'

type IconName = React.ComponentProps<typeof Ionicons>['name']

function formatAge(birthDate: string): string {
  const months = ageInMonths(birthDate)
  if (months < 1) return 'Newborn'
  if (months < 12) return `${months} month${months !== 1 ? 's' : ''} old`
  const years = Math.floor(months / 12)
  const rem = months % 12
  if (rem === 0) return `${years} year${years !== 1 ? 's' : ''} old`
  return `${years}y ${rem}m old`
}

const ACTIVITY_LABEL = {
  sedentary: 'Sedentary',
  moderate: 'Moderately active',
  active: 'Active',
} as const

function QuickAction({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      style={styles.qaTile}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Ionicons name={icon} size={22} color={colors.primary} />
      <Text style={styles.qaLabel}>{label}</Text>
    </Pressable>
  )
}

function HeroPill({ label, color }: { label: string; color: string }) {
  return (
    <View style={styles.heroPill}>
      <Text style={[styles.heroPillText, { color }]}>{label}</Text>
    </View>
  )
}

export default function NutritionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [child, setChild] = useState<Child | null>(null)
  const [needs, setNeeds] = useState<NutritionNeeds | null>(null)
  const [tip, setTip] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg')
  const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm')
  const [progress, setProgress] = useState<ProgressRow[]>([])
  const [recos, setRecos] = useState<MealReco[]>([])
  const [loading, setLoading] = useState(true)

  useFocusEffect(
    useCallback(() => {
      if (!needs || !child) return
      getIntake(id).then((entries) => {
        const totals = sumIntake(entries, FOODS)
        setProgress(buildProgress(totals, needs))
        setRecos(getRecommendedMeals(child.birth_date, child.allergens, totals.calories, needs))
      })
    }, [id, needs, child])
  )

  useEffect(() => {
    getChildById(id).then((c) => {
      if (c) {
        setChild(c)
        setNeeds(getNutritionNeeds(c.birth_date, c.weight_kg, c.sex, c.activity_level))
        setTip(getTip(c.birth_date))
      }
      setLoading(false)
    })
    getSettings().then((s) => {
      setWeightUnit(s.weightUnit)
      setHeightUnit(s.heightUnit)
    })
  }, [id])

  async function handleLogMeal(reco: MealReco) {
    for (const item of reco.template.items) {
      await addIntakeEntry(id, item.foodId, item.servings)
    }
    // Refresh progress and recos after logging
    if (needs && child) {
      const entries = await getIntake(id)
      const totals = sumIntake(entries, FOODS)
      setProgress(buildProgress(totals, needs))
      setRecos(getRecommendedMeals(child.birth_date, child.allergens, totals.calories, needs))
    }
  }

  async function handleShare() {
    if (!child || !needs) return
    try {
      await Share.share({ message: buildSummary(child, needs) })
    } catch {
      // user dismissed or sharing unavailable
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  if (!child || !needs) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>Profile not found.</Text>
      </View>
    )
  }

  const months = ageInMonths(child.birth_date)
  const focus = getFocus(child.birth_date, child.sex)
  const guide = getFoodGuide(child.birth_date, child.allergens)
  const foodsSubtitle = guide.milkPrimary
    ? 'Milk only at this age'
    : `${guide.foods.length} ideas for this age`

  const wPct = weightForAgePercentile(months, child.sex, child.weight_kg)
  const hPct =
    child.height_cm != null ? heightForAgePercentile(months, child.sex, child.height_cm) : null
  const bmiVal = child.height_cm != null ? bmi(child.weight_kg, child.height_cm) : null
  const bmiPct = bmiVal != null ? bmiForAgePercentile(months, child.sex, bmiVal) : null
  const showGrowth = wPct != null || hPct != null || bmiPct != null

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Identity hero */}
      <View style={[styles.heroCard, { backgroundColor: avatarColors(child.name).bg }]}>
        {child.photoUri ? (
          <Image source={{ uri: child.photoUri }} style={styles.heroAvatarPhoto} />
        ) : (
          <View style={[styles.heroAvatar, { backgroundColor: avatarColors(child.name).fg + '22' }]}>
            <Text style={[styles.heroAvatarText, { color: avatarColors(child.name).fg }]}>
              {child.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <Text style={[styles.heroName, { color: avatarColors(child.name).fg }]}>{child.name}</Text>
        <Text style={[styles.heroAge, { color: avatarColors(child.name).fg }]}>
          {formatAge(child.birth_date)}
        </Text>
        <View style={styles.heroPills}>
          <HeroPill label={formatWeight(child.weight_kg, weightUnit)} color={avatarColors(child.name).fg} />
          {child.height_cm != null && (
            <HeroPill label={formatHeight(child.height_cm, heightUnit)} color={avatarColors(child.name).fg} />
          )}
          <HeroPill label={child.sex === 'male' ? 'Boy' : 'Girl'} color={avatarColors(child.name).fg} />
        </View>
      </View>

      {/* Quick actions */}
      <View style={styles.quickRow}>
        <QuickAction icon="restaurant-outline" label="Log food" onPress={() => router.push(`/log-food/${id}`)} />
        <QuickAction icon="fast-food-outline" label="Meals" onPress={() => router.push(`/meal-plan/${id}`)} />
        <QuickAction icon="cart-outline" label="Shopping" onPress={() => router.push(`/shopping/${id}`)} />
        <QuickAction icon="trending-up-outline" label="Growth" onPress={() => router.push(`/growth/${id}`)} />
        <QuickAction icon="create-outline" label="Edit" onPress={() => router.push(`/edit-child/${id}`)} />
      </View>

      {/* Today */}
      <View style={styles.todayCard}>
        <View style={styles.todayHead}>
          <View>
            <Text style={styles.todayTitle}>Today</Text>
            <Text style={styles.todayKcal}>{formatCalorieRange(needs.calories)} kcal</Text>
            <Text style={styles.todayKcalSub}>estimated daily target</Text>
          </View>
          {FOODS.length > 0 && (
            <Pressable style={styles.logBtn} onPress={() => router.push(`/log-food/${id}`)}>
              <Ionicons name="add" size={18} color="#FFFFFF" />
              <Text style={styles.logBtnText}>Log food</Text>
            </Pressable>
          )}
        </View>
        {FOODS.length > 0 &&
          (progress.length > 0 ? (
            <>
              <NutrientProgress rows={progress} />
              {(() => {
                const kcal = progress.find((r) => r.label === 'Calories')?.total ?? 0
                const proj = getCalorieProjection(kcal, needs.calories, new Date().getHours())
                if (!proj || kcal === 0) return null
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
            </>
          ) : (
            <Text style={styles.todayEmpty}>
              Log what your child eats to track progress toward today's targets.
            </Text>
          ))}
      </View>

      {months >= 12 && (
        <WaterTracker childId={child.id} targetCups={drinkWaterCups(needs.water)} />
      )}

      {/* Growth status */}
      {showGrowth && (
        <View style={styles.growthCard}>
          <Text style={styles.growthTitle}>Growth percentiles</Text>
          {wPct != null && (
            <View style={styles.growthRow}>
              <Text style={styles.growthLabel}>Weight-for-age</Text>
              <Text style={styles.growthValue}>{ordinal(wPct)} pct</Text>
            </View>
          )}
          {hPct != null && (
            <View style={styles.growthRow}>
              <Text style={styles.growthLabel}>Height-for-age</Text>
              <Text style={styles.growthValue}>{ordinal(hPct)} pct</Text>
            </View>
          )}
          {bmiVal != null && (
            <View style={[styles.growthRow, styles.growthRowLast]}>
              <Text style={styles.growthLabel}>
                BMI{bmiPct != null ? ` · ${classifyBmiPercentile(bmiPct)}` : ''}
              </Text>
              <Text style={styles.growthValue}>
                {bmiVal}
                {bmiPct != null ? ` · ${ordinal(bmiPct)}` : ''}
              </Text>
            </View>
          )}
          <Text style={styles.growthNote}>
            Compared with CDC growth charts — your paediatrician interprets these with the trend.
          </Text>
        </View>
      )}

      {/* For this age */}
      <View style={styles.ageCard}>
        <Text style={styles.ageText}>
          <Text style={styles.ageBold}>Focus: {focus.nutrient}</Text> — {focus.reason}
        </Text>
        {!!tip && <Text style={styles.ageTip}>💡 {tip}</Text>}
      </View>

      {/* Reference (one tap away, out of the way) */}
      <Collapsible title="Daily nutrition targets" subtitle="Calories, protein, vitamins & limits" defaultOpen>
        <NutritionPanel needs={needs} />
      </Collapsible>

      <Collapsible title="Suggested foods" subtitle={foodsSubtitle} defaultOpen>
        <FoodSuggestions birthDate={child.birth_date} allergens={child.allergens} hideHeading />
      </Collapsible>

      {months >= 12 && recos.length > 0 && (
        <Collapsible
          title="What to make next?"
          subtitle={`${recos.length} idea${recos.length !== 1 ? 's' : ''} based on today's intake`}
          defaultOpen
        >
          {recos.map((reco) => (
            <View key={reco.template.id} style={styles.recoCard}>
              <View style={styles.recoHeader}>
                <Text style={styles.recoName}>{reco.template.name}</Text>
                <View style={[styles.recoTimePill, { backgroundColor: colors.primarySoft }]}>
                  <Text style={styles.recoTimeText}>
                    {reco.template.time.charAt(0).toUpperCase() + reco.template.time.slice(1)}
                  </Text>
                </View>
              </View>
              <Text style={styles.recoMacros}>
                ~{reco.calories} kcal · {reco.protein}g protein
              </Text>
              <Pressable
                style={styles.recoLogBtn}
                onPress={() => handleLogMeal(reco)}
                accessibilityRole="button"
                accessibilityLabel={`Log ${reco.template.name}`}
              >
                <Ionicons name="add-circle-outline" size={16} color={colors.primary} />
                <Text style={styles.recoLogBtnText}>Log this meal</Text>
              </Pressable>
            </View>
          ))}
        </Collapsible>
      )}

      <Pressable
        style={styles.shareLink}
        onPress={handleShare}
        accessibilityRole="button"
        accessibilityLabel="Share summary"
      >
        <Ionicons name="share-outline" size={16} color={colors.primary} />
        <Text style={styles.shareLinkText}>Share summary</Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 40 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  notFound: { fontSize: 16, color: colors.textMuted },
  heroCard: {
    alignItems: 'center',
    borderRadius: 20,
    padding: 20,
    marginBottom: 14,
    ...shadow,
  },
  heroAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    ...shadow,
  },
  heroAvatarPhoto: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    ...shadow,
  },
  heroAvatarText: { fontSize: 34, fontWeight: '800' },
  heroName: { fontSize: 26, fontWeight: '800', marginTop: 12 },
  heroAge: { fontSize: 14, fontWeight: '600', opacity: 0.75, marginTop: 2 },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
  },
  heroPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  heroPillText: { fontSize: 13, fontWeight: '700' },
  quickRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  qaTile: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingVertical: 12,
    ...shadow,
  },
  qaLabel: { fontSize: 12, fontWeight: '600', color: colors.text, marginTop: 5 },
  todayCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  todayHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  todayTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  todayKcal: { fontSize: 24, fontWeight: '800', color: colors.primary, marginTop: 2 },
  todayKcalSub: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  logBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 14,
  },
  logBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  todayEmpty: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  growthCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  growthTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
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
  growthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  growthRowLast: { borderBottomWidth: 0 },
  growthLabel: { fontSize: 15, color: colors.text },
  growthValue: { fontSize: 15, fontWeight: '700', color: colors.primary },
  growthNote: { fontSize: 12, color: colors.textMuted, lineHeight: 17, marginTop: 10 },
  ageCard: {
    backgroundColor: colors.primarySofter,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  ageText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  ageBold: { fontWeight: '700', color: colors.primary },
  ageTip: { fontSize: 13, color: colors.textMuted, lineHeight: 19, marginTop: 8 },
  shareLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    marginTop: 4,
  },
  shareLinkText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  recoCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    ...shadow,
  },
  recoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
    gap: 8,
  },
  recoName: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text },
  recoTimePill: {
    borderRadius: 10,
    paddingVertical: 3,
    paddingHorizontal: 9,
  },
  recoTimeText: { fontSize: 12, fontWeight: '600', color: colors.primary },
  recoMacros: { fontSize: 13, color: colors.textMuted, marginBottom: 10 },
  recoLogBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  recoLogBtnText: { fontSize: 14, fontWeight: '700', color: colors.primary },
})
