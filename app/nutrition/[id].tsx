import {
  ActivityIndicator,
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
import { getNutritionNeeds, ageInMonths } from '../../lib/nutrition'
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
import Chip from '../../components/Chip'
import { getIntake } from '../../lib/intake'
import { sumIntake, buildProgress, ProgressRow } from '../../lib/intakeTotals'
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

export default function NutritionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [child, setChild] = useState<Child | null>(null)
  const [needs, setNeeds] = useState<NutritionNeeds | null>(null)
  const [tip, setTip] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg')
  const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm')
  const [progress, setProgress] = useState<ProgressRow[]>([])
  const [loading, setLoading] = useState(true)

  useFocusEffect(
    useCallback(() => {
      if (!needs) return
      getIntake(id).then((entries) =>
        setProgress(buildProgress(sumIntake(entries, FOODS), needs))
      )
    }, [id, needs])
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
      {/* Identity */}
      <View style={styles.childHeader}>
        <View style={[styles.avatar, { backgroundColor: avatarColors(child.name).bg }]}>
          <Text style={[styles.avatarText, { color: avatarColors(child.name).fg }]}>
            {child.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.childName}>{child.name}</Text>
          <Text style={styles.childAge}>{formatAge(child.birth_date)}</Text>
          <View style={styles.chips}>
            <Chip label={formatWeight(child.weight_kg, weightUnit)} />
            {child.height_cm != null && <Chip label={formatHeight(child.height_cm, heightUnit)} />}
            <Chip label={child.sex === 'male' ? 'Boy' : 'Girl'} />
          </View>
        </View>
      </View>

      {/* Quick actions */}
      <View style={styles.quickRow}>
        <QuickAction icon="restaurant-outline" label="Log food" onPress={() => router.push(`/log-food/${id}`)} />
        <QuickAction icon="fast-food-outline" label="Meals" onPress={() => router.push(`/meal-plan/${id}`)} />
        <QuickAction icon="trending-up-outline" label="Growth" onPress={() => router.push(`/growth/${id}`)} />
        <QuickAction icon="create-outline" label="Edit" onPress={() => router.push(`/edit-child/${id}`)} />
      </View>

      {/* Today */}
      <View style={styles.todayCard}>
        <View style={styles.todayHead}>
          <View>
            <Text style={styles.todayTitle}>Today</Text>
            <Text style={styles.todayKcal}>{needs.calories.toLocaleString()} kcal target</Text>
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
            <NutrientProgress rows={progress} />
          ) : (
            <Text style={styles.todayEmpty}>
              Log what your child eats to track progress toward today's targets.
            </Text>
          ))}
      </View>

      {months >= 12 && (
        <WaterTracker childId={child.id} targetCups={Math.round(needs.water / 0.236)} />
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
      <Collapsible title="Daily nutrition targets" subtitle="Calories, protein, vitamins & limits">
        <NutritionPanel needs={needs} />
      </Collapsible>

      <Collapsible title="Suggested foods" subtitle={foodsSubtitle}>
        <FoodSuggestions birthDate={child.birth_date} allergens={child.allergens} hideHeading />
      </Collapsible>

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
  childHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    ...shadow,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: { fontSize: 24, fontWeight: '800' },
  headerInfo: { flex: 1 },
  childName: { fontSize: 21, fontWeight: '700', color: colors.text, marginBottom: 2 },
  childAge: { fontSize: 14, color: colors.textMuted, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  quickRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  qaTile: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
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
  growthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4F2',
  },
  growthRowLast: { borderBottomWidth: 0 },
  growthLabel: { fontSize: 15, color: colors.text },
  growthValue: { fontSize: 15, fontWeight: '700', color: colors.primary },
  growthNote: { fontSize: 12, color: colors.textMuted, lineHeight: 17, marginTop: 10 },
  ageCard: {
    backgroundColor: colors.primarySofter,
    borderRadius: 14,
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
})
