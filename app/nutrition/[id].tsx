import {
  ActivityIndicator,
  Alert,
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
import { getChildById, deleteChild } from '../../lib/storage'
import { getNutritionNeeds, ageInMonths } from '../../lib/nutrition'
import { bmi, formatWeight, formatHeight } from '../../lib/utils'
import { getSettings, WeightUnit, HeightUnit } from '../../lib/settings'
import { getTip } from '../../lib/tips'
import { getFocus } from '../../lib/focus'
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
import Chip from '../../components/Chip'
import { getIntake } from '../../lib/intake'
import { sumIntake, buildProgress, ProgressRow } from '../../lib/intakeTotals'
import { FOODS } from '../../data/foodNutrition'
import { avatarColors, colors, shadow } from '../../lib/theme'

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
      // user dismissed or sharing unavailable — nothing to do
    }
  }

  async function handleDelete() {
    Alert.alert('Remove child', `Are you sure you want to remove ${child?.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await deleteChild(id)
          router.back()
        },
      },
    ])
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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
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
            {child.height_cm != null && (
              <Chip label={formatHeight(child.height_cm, heightUnit)} />
            )}
            <Chip label={child.sex === 'male' ? 'Boy' : 'Girl'} />
            <Chip label={ACTIVITY_LABEL[child.activity_level]} />
          </View>
          {(() => {
            const metric: string[] = []
            if (weightUnit === 'lbs') metric.push(`${child.weight_kg} kg`)
            if (heightUnit === 'in' && child.height_cm != null)
              metric.push(`${child.height_cm} cm`)
            return metric.length > 0 ? (
              <Text style={styles.metric}>{metric.join(' · ')}</Text>
            ) : null
          })()}
        </View>
      </View>

      {(() => {
        const months = ageInMonths(child.birth_date)
        const wPct = weightForAgePercentile(months, child.sex, child.weight_kg)
        const hPct =
          child.height_cm != null
            ? heightForAgePercentile(months, child.sex, child.height_cm)
            : null
        const bmiVal = child.height_cm != null ? bmi(child.weight_kg, child.height_cm) : null
        const bmiPct =
          bmiVal != null ? bmiForAgePercentile(months, child.sex, bmiVal) : null
        if (wPct == null && hPct == null && bmiPct == null) return null
        return (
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
              Compared with CDC growth charts. A single reading isn't a diagnosis —
              your paediatrician interprets these alongside the overall trend.
            </Text>
          </View>
        )
      })()}

      <View style={styles.hero}>
        <Text style={styles.heroValue}>{needs.calories.toLocaleString()}</Text>
        <Text style={styles.heroUnit}>kcal / day</Text>
        <Text style={styles.heroCaption}>Estimated daily energy need</Text>
      </View>

      {!!tip && (
        <View style={styles.tipCard}>
          <Text style={styles.tipIcon}>💡</Text>
          <Text style={styles.tipText}>{tip}</Text>
        </View>
      )}

      {ageInMonths(child.birth_date) >= 12 && (
        <WaterTracker
          childId={child.id}
          targetCups={Math.round(needs.water / 0.236)}
        />
      )}

      {FOODS.length > 0 && (
        <View style={styles.todayCard}>
          <View style={styles.todayHead}>
            <Text style={styles.todayTitle}>Today's intake</Text>
            <Pressable onPress={() => router.push(`/log-food/${id}`)} hitSlop={8}>
              <Text style={styles.logLink}>＋ Log food</Text>
            </Pressable>
          </View>
          {progress.length > 0 ? (
            <NutrientProgress rows={progress} />
          ) : (
            <Text style={styles.todayEmpty}>
              Log what your child eats to track progress toward today's targets.
            </Text>
          )}
        </View>
      )}

      {(() => {
        const focus = getFocus(child.birth_date, child.sex)
        return (
          <View style={styles.focus}>
            <Text style={styles.focusStar}>⭐</Text>
            <Text style={styles.focusText}>
              <Text style={styles.focusBold}>Focus: {focus.nutrient}</Text> — {focus.reason}
            </Text>
          </View>
        )
      })()}

      <Text style={styles.sectionTitle}>Daily Nutrition Targets</Text>
      <NutritionPanel needs={needs} />

      <View style={styles.foodSection}>
        <FoodSuggestions birthDate={child.birth_date} allergens={child.allergens} />
      </View>

      <Pressable
        style={styles.mealBtn}
        onPress={() => router.push(`/meal-plan/${id}`)}
        accessibilityRole="button"
        accessibilityLabel="See a sample day of meals"
      >
        <Ionicons name="restaurant-outline" size={18} color="#FFFFFF" />
        <Text style={styles.mealBtnText}>See a sample day of meals</Text>
      </Pressable>

      <Pressable
        style={styles.editBtn}
        onPress={() => router.push(`/growth/${id}`)}
        accessibilityRole="button"
        accessibilityLabel="Growth and history"
      >
        <Ionicons name="trending-up-outline" size={18} color={colors.primary} />
        <Text style={styles.editBtnText}>Growth &amp; history</Text>
      </Pressable>

      <Pressable
        style={styles.editBtn}
        onPress={handleShare}
        accessibilityRole="button"
        accessibilityLabel="Share summary"
      >
        <Ionicons name="share-outline" size={18} color={colors.primary} />
        <Text style={styles.editBtnText}>Share summary</Text>
      </Pressable>

      <Pressable
        style={styles.editBtn}
        onPress={() => router.push(`/edit-child/${id}`)}
        accessibilityRole="button"
        accessibilityLabel="Edit profile"
      >
        <Ionicons name="create-outline" size={18} color={colors.primary} />
        <Text style={styles.editBtnText}>Edit profile</Text>
      </Pressable>

      <Pressable
        style={styles.deleteBtn}
        onPress={handleDelete}
        accessibilityRole="button"
        accessibilityLabel="Remove child profile"
      >
        <Ionicons name="trash-outline" size={16} color={colors.danger} />
        <Text style={styles.deleteBtnText}>Remove child profile</Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: 20,
    paddingBottom: 48,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  notFound: {
    fontSize: 16,
    color: colors.textMuted,
  },
  childHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    ...shadow,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.primary,
  },
  headerInfo: {
    flex: 1,
  },
  childName: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 2,
  },
  childAge: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  metric: {
    fontSize: 12,
    color: colors.textFaint,
    marginTop: 6,
  },
  growthCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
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
  growthNote: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 17,
    marginTop: 10,
  },
  hero: {
    backgroundColor: colors.primary,
    borderRadius: 18,
    paddingVertical: 22,
    alignItems: 'center',
    marginBottom: 24,
  },
  heroValue: {
    fontSize: 44,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 48,
  },
  heroUnit: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primarySoft,
    marginTop: 2,
  },
  heroCaption: {
    fontSize: 13,
    color: colors.primarySofter,
    marginTop: 8,
    opacity: 0.85,
  },
  focus: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.warnSoft,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  focusStar: { fontSize: 16, marginRight: 10 },
  focusText: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 20 },
  focusBold: { fontWeight: '700', color: colors.warn },
  todayCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
    ...shadow,
  },
  todayHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  todayTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  logLink: { fontSize: 14, fontWeight: '700', color: colors.primary },
  todayEmpty: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: colors.primarySofter,
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
  },
  tipIcon: { fontSize: 18, marginRight: 10 },
  tipText: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 20 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  foodSection: {
    marginTop: 24,
  },
  mealBtn: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.accent,
    borderRadius: 14,
    paddingVertical: 14,
  },
  mealBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  editBtn: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
  },
  editBtnText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  deleteBtn: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
  },
  deleteBtnText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '600',
  },
})
