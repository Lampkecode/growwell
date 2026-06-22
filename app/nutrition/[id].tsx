import {
  ActivityIndicator,
  Image,
  Modal,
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
import { getTip, getTips } from '../../lib/tips'
import { dayOfYear } from '../../lib/dayOfYear'
import { getFocus } from '../../lib/focus'
import { getAgeInfo } from '../../data/ageInfo'
import { getFoodGuide } from '../../lib/foods'
import { buildSummary } from '../../lib/summary'
import { getGoal } from '../../lib/goals'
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
import SugarTracker from '../../components/SugarTracker'
import AlcoholTracker from '../../components/AlcoholTracker'
import WeeklyCalories from '../../components/WeeklyCalories'
import { getWeeklySummary, WeeklySummary } from '../../lib/weeklyIntake'
import NutrientProgress from '../../components/NutrientProgress'
import Collapsible from '../../components/Collapsible'
import Display from '../../components/Display'
import StatNumeral from '../../components/StatNumeral'
import TickLabel from '../../components/TickLabel'
import GrowthCurveHero, { CurveNode } from '../../components/GrowthCurveHero'
import ChildNavBar from '../../components/ChildNavBar'
import { getIntake, slotForHour } from '../../lib/intake'
import { logMeal } from '../../lib/meals'
import { sumAddedSugar } from '../../lib/addedSugar'
import { sumIntake, buildProgress, buildLimits, ProgressRow, LimitRow } from '../../lib/intakeTotals'
import { getCustomFoods } from '../../lib/customFoods'
import { getCalorieProjection } from '../../lib/calorieProjection'
import { getRecommendedMeals, MealReco } from '../../lib/mealRecommend'
import { FOODS } from '../../data/foodNutrition'
import { LinearGradient } from 'expo-linear-gradient'
import { avatarColors, colors, fabShadow, radius, shadow, space } from '../../lib/theme'

// Whole months between a birth date and an arbitrary measurement date.
function monthsAtDate(birth: string, dateStr: string): number {
  const b = new Date(`${birth}T00:00:00`)
  const d = new Date(`${dateStr}T00:00:00`)
  return Math.max(0, (d.getFullYear() - b.getFullYear()) * 12 + (d.getMonth() - b.getMonth()))
}

// Percentile → vertical band (0.15–0.85, so the 50th sits dead-centre at 0.50).
const heroBand = (p: number) => 0.15 + (Math.min(99, Math.max(1, p)) / 100) * 0.7

// "Mar 2026" — the reading's month, for a trajectory point's callout.
function monthYear(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

// The child's own weight-for-age trajectory as normalized curve nodes. With ≥2
// plottable measurements it's a real connected series; otherwise it's a single
// honest dot at the current percentile (no invented rise) — read against the
// dashed 50th-percentile reference drawn in the hero. Each node carries a
// callout (month + percentile) so tapping it deep-links into the full chart.
function trajectoryNodes(
  child: Child,
  currentPct: number | null
): { nodes: CurveNode[]; connect: boolean } {
  const history = [...child.measurements]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((m) => ({
      date: m.date,
      p: weightForAgePercentile(monthsAtDate(child.birth_date, m.date), child.sex, m.weight_kg),
    }))
    .filter((x): x is { date: string; p: number } => x.p != null)

  if (history.length >= 2) {
    return {
      connect: true,
      nodes: history.map((x, i) => ({
        x: i / (history.length - 1),
        y: heroBand(x.p),
        emphasis: i === history.length - 1,
        calloutTitle: monthYear(x.date),
        calloutSubtitle: `${ordinal(x.p)} percentile`,
        childId: child.id,
      })),
    }
  }
  if (currentPct == null) return { nodes: [], connect: false }
  // Not enough history for a line — just mark where they stand today.
  return {
    nodes: [
      {
        x: 0.5,
        y: heroBand(currentPct),
        emphasis: true,
        calloutTitle: 'Today',
        calloutSubtitle: `${ordinal(currentPct)} percentile`,
        childId: child.id,
      },
    ],
    connect: false,
  }
}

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

// Food id → display name, for spelling out what's in a suggested meal.
const FOOD_NAME = new Map(FOODS.map((f) => [f.id, f.name]))

function HeroPill({ label }: { label: string }) {
  return (
    <View style={styles.heroPill}>
      <Text style={styles.heroPillText}>{label}</Text>
    </View>
  )
}

export default function NutritionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [child, setChild] = useState<Child | null>(null)
  const [needs, setNeeds] = useState<NutritionNeeds | null>(null)
  // tipN advances the tip-of-the-day (index = day-of-year + n) when the parent
  // taps "Another tip", cycling through the band without leaving the screen.
  const [tipN, setTipN] = useState(0)
  const [tipsOpen, setTipsOpen] = useState(false)
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg')
  const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm')
  const [progress, setProgress] = useState<ProgressRow[]>([])
  const [limits, setLimits] = useState<LimitRow[]>([])
  const [sugarTotal, setSugarTotal] = useState(0)
  const [loggedAddedSugar, setLoggedAddedSugar] = useState(0)
  const [weekly, setWeekly] = useState<WeeklySummary | null>(null)
  const [recos, setRecos] = useState<MealReco[]>([])
  const [ageInfoOpen, setAgeInfoOpen] = useState(false) // "about this age" bubble
  const [loading, setLoading] = useState(true)
  const [heroWidth, setHeroWidth] = useState(0)

  useFocusEffect(
    useCallback(() => {
      if (!needs || !child) return
      Promise.all([getIntake(id), getCustomFoods()]).then(([entries, custom]) => {
        const allFoods = [...FOODS, ...custom]
        const totals = sumIntake(entries, allFoods)
        setProgress(buildProgress(totals, needs))
        setLimits(buildLimits(totals, needs))
        setSugarTotal(Math.round(totals.sugar))
        setLoggedAddedSugar(sumAddedSugar(entries))
        setRecos(
          getRecommendedMeals(
            child.birth_date,
            child.allergens,
            totals.calories,
            totals.protein,
            needs,
            slotForHour(new Date().getHours())
          )
        )
        getWeeklySummary(id, allFoods).then(setWeekly)
      })
    }, [id, needs, child])
  )

  useEffect(() => {
    getChildById(id).then((c) => {
      if (c) {
        setChild(c)
        setNeeds(getNutritionNeeds(c.birth_date, c.weight_kg, c.sex, c.activity_level))
      }
      setLoading(false)
    })
    getSettings().then((s) => {
      setWeightUnit(s.weightUnit)
      setHeightUnit(s.heightUnit)
    })
  }, [id])

  async function handleLogMeal(reco: MealReco) {
    await logMeal(id, reco.template)
    // Refresh progress and recos after logging
    if (needs && child) {
      const [entries, custom] = await Promise.all([getIntake(id), getCustomFoods()])
      const allFoods = [...FOODS, ...custom]
      const totals = sumIntake(entries, allFoods)
      setProgress(buildProgress(totals, needs))
      setLimits(buildLimits(totals, needs))
      setSugarTotal(Math.round(totals.sugar))
      setLoggedAddedSugar(sumAddedSugar(entries))
      setRecos(
        getRecommendedMeals(
          child.birth_date,
          child.allergens,
          totals.calories,
          totals.protein,
          needs,
          slotForHour(new Date().getHours())
        )
      )
      setWeekly(await getWeeklySummary(id, allFoods))
    }

  }

  async function handleShare() {
    if (!child || !needs) return
    try {
      const goal = await getGoal(id)
      await Share.share({ message: buildSummary(child, needs, goal) })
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
  const tipText = getTip(child.birth_date, dayOfYear() + tipN)
  const ageInfo = getAgeInfo(needs.ageGroup)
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
  const av = avatarColors(child.name)

  return (
    <View style={styles.screen}>
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Growth-station hero — a "now playing" header glowing in the child's colour */}
      <LinearGradient
        colors={[av.fg + '40', colors.inkVerdant]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <TickLabel tone={colors.accent}>Today</TickLabel>
        <View style={styles.heroTopRow}>
          {child.photoUri ? (
            <Image source={{ uri: child.photoUri }} style={styles.heroAvatarPhoto} />
          ) : (
            <View style={styles.heroAvatar}>
              <Text style={styles.heroAvatarText}>{child.name.charAt(0).toUpperCase()}</Text>
            </View>
          )}
          <View style={styles.heroIdentity}>
            <Display variant="l" weight="semibold" color={colors.onInk} numberOfLines={1}>
              {child.name}
            </Display>
            <Text style={styles.heroAge}>{formatAge(child.birth_date)}</Text>
          </View>
          {wPct != null && (
            <StatNumeral
              value={ordinal(wPct)}
              label="weight pctl"
              variant="l"
              color={colors.onInk}
              labelColor={colors.onInkMuted}
              align="center"
            />
          )}
        </View>

        {wPct != null && (
          <View style={styles.heroCurve} onLayout={(e) => setHeroWidth(e.nativeEvent.layout.width)}>
            {heroWidth > 0 && (() => {
              const traj = trajectoryNodes(child, wPct)
              return (
                <GrowthCurveHero
                  nodes={traj.nodes}
                  connect={traj.connect}
                  referenceY={heroBand(50)}
                  referenceLabel="50th"
                  onLayoutWidth={heroWidth}
                  height={116}
                  interactive
                  onNodePress={() => router.push(`/growth/${id}`)}
                />
              )
            })()}
          </View>
        )}

        <View style={styles.heroPills}>
          <HeroPill label={formatWeight(child.weight_kg, weightUnit)} />
          {child.height_cm != null && (
            <HeroPill label={formatHeight(child.height_cm, heightUnit)} />
          )}
          <HeroPill label={child.sex === 'male' ? 'Boy' : 'Girl'} />
        </View>
      </LinearGradient>

      {/* Today */}
      <View style={styles.todayCard}>
        <View style={styles.todayHead}>
          <TickLabel>Today</TickLabel>
          {FOODS.length > 0 && (
            <Pressable style={styles.logPill} onPress={() => router.push(`/log-food/${id}`)}>
              <Ionicons name="add" size={18} color="#FFFFFF" />
              <Text style={styles.logPillText}>Log food</Text>
            </Pressable>
          )}
        </View>
        {(() => {
          const calRow = progress.find((r) => r.label === 'Calories')
          const loggedCal = calRow?.total ?? 0
          const targetCal = calRow?.target ?? needs.calories
          const over = loggedCal > targetCal
          const pct = targetCal ? Math.min(100, Math.round((loggedCal / targetCal) * 100)) : 0
          return (
            <>
              <View style={styles.kcalRow}>
                <Display
                  variant="l"
                  weight="black"
                  tabular
                  color={over ? colors.pop : colors.primary}
                  style={styles.kcalNum}
                >
                  {Math.round(loggedCal).toLocaleString()}
                </Display>
                <Text style={styles.kcalTarget}>
                  / {Math.round(targetCal).toLocaleString()} kcal
                </Text>
              </View>
              <View style={[styles.kcalTrack, over && styles.kcalTrackOver]}>
                <View style={[styles.kcalFill, { width: `${pct}%` }, over && styles.kcalFillOver]} />
              </View>
            </>
          )
        })()}
        {FOODS.length > 0 &&
          (progress.length > 0 ? (
            <>
              <NutrientProgress rows={progress.filter((r) => r.label !== 'Calories')} />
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

      {/* Daily limits (stay under) + total-sugar info — only once something's logged */}
      {progress.length > 0 && (limits.length > 0 || sugarTotal > 0) && (
        <View style={styles.limitsCard}>
          <View style={styles.limitsHead}>
            <Ionicons name="shield-outline" size={15} color={colors.accent} />
            <TickLabel>Daily limits · stay under</TickLabel>
          </View>
          {limits.map((l) => (
            <View key={l.label} style={styles.limitRow}>
              <Text style={[styles.limitLabel, l.over && styles.limitOver]}>{l.label}</Text>
              <Text style={[styles.limitValue, l.over && styles.limitOver]}>
                {l.total} / {l.limit} {l.unit}
              </Text>
            </View>
          ))}
          {sugarTotal > 0 && (
            <Text style={styles.sugarInfo}>
              Total sugar today: {sugarTotal} g — includes natural sugars from fruit & milk.
            </Text>
          )}
        </View>
      )}

      {weekly && weekly.loggedDays >= 1 && (
        <WeeklyCalories summary={weekly} target={needs.calories} />
      )}

      {months >= 12 && (
        <WaterTracker childId={child.id} targetCups={drinkWaterCups(needs.water)} />
      )}

      {/* Added sugar — a manual day tally vs the daily limit, or a firm
          "avoid entirely" warning for under-2s. */}
      <SugarTracker
        childId={child.id}
        addedSugarMax={needs.addedSugarMax}
        loggedAddedSugar={loggedAddedSugar}
      />

      {/* Weekly standard-drink counter — adults only (21+); never shown for minors. */}
      {months >= 252 && <AlcoholTracker childId={child.id} sex={child.sex} />}

      {/* Growth status */}
      {showGrowth && (
        <Pressable
          style={styles.growthCard}
          onPress={() => router.push(`/growth/${id}`)}
          accessibilityRole="button"
          accessibilityLabel="Open growth chart and history"
        >
          <View style={styles.growthHead}>
            <View style={styles.growthTitleRow}>
              <Ionicons name="stats-chart" size={15} color={colors.accent} />
              <TickLabel>Growth percentiles</TickLabel>
            </View>
            <View style={styles.growthLink}>
              <Text style={styles.growthLinkText}>Chart</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.primary} />
            </View>
          </View>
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
            Compared with WHO (under 2) & CDC growth charts — your paediatrician interprets these
            with the trend.
          </Text>
        </Pressable>
      )}

      {/* About this age — tap the header to reveal a bubble of what matters now */}
      <View style={styles.ageCard}>
        <Pressable
          style={styles.ageHead}
          onPress={() => ageInfo && setAgeInfoOpen((v) => !v)}
          disabled={!ageInfo}
          accessibilityRole="button"
          accessibilityState={{ expanded: ageInfoOpen }}
          accessibilityLabel={`About this age: ${ageInfo ? `${ageInfo.stage}, ` : ''}${needs.ageGroup}, ${formatAge(child.birth_date)}.${ageInfo ? ' Tap for more on this age.' : ''}`}
        >
          <View style={styles.ageIcon}>
            <Ionicons name="information-circle" size={18} color={colors.accent} />
          </View>
          <View style={styles.ageHeadText}>
            <Text style={styles.ageEyebrow}>About this age</Text>
            <Text style={styles.ageStage}>
              {ageInfo ? `${ageInfo.stage} · ` : ''}
              {needs.ageGroup} · {formatAge(child.birth_date)}
            </Text>
          </View>
          {ageInfo ? (
            <Ionicons
              name={ageInfoOpen ? 'chevron-up' : 'help-circle-outline'}
              size={20}
              color={colors.textMuted}
            />
          ) : null}
        </Pressable>

        {ageInfo && ageInfoOpen ? (
          <Pressable style={styles.infoBubble} onPress={() => setAgeInfoOpen(false)}>
            <View style={styles.infoBubbleArrow} />
            <Text style={styles.infoBubbleText}>{ageInfo.about}</Text>
          </Pressable>
        ) : null}

        <View style={styles.ageDivider} />
        <Text style={styles.ageText}>
          <Text style={styles.ageBold}>Focus: {focus.nutrient}</Text> — {focus.reason}
        </Text>
        {!!tipText && (
          <View style={styles.tipBox}>
            <Text style={styles.tipText}>💡 {tipText}</Text>
            <View style={styles.tipActions}>
              <Pressable
                onPress={() => setTipN((n) => n + 1)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Show another tip"
                style={styles.tipMoreBtn}
              >
                <Ionicons name="shuffle" size={13} color={colors.primary} />
                <Text style={styles.tipMoreText}>Another tip</Text>
              </Pressable>
              <Pressable
                onPress={() => setTipsOpen(true)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="See all tips for this age"
                style={styles.tipMoreBtn}
              >
                <Ionicons name="list-outline" size={13} color={colors.primary} />
                <Text style={styles.tipMoreText}>See all</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>

      <Modal
        visible={tipsOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setTipsOpen(false)}
      >
        <Pressable style={styles.tipsBackdrop} onPress={() => setTipsOpen(false)}>
          <Pressable style={styles.tipsSheet} onPress={() => {}}>
            <View style={styles.tipsHandle} />
            <Text style={styles.tipsTitle}>Tips for {child.name}'s age</Text>
            <ScrollView style={styles.tipsScroll}>
              {getTips(child.birth_date).map((t, i) => (
                <View key={i} style={styles.tipsRow}>
                  <Text style={styles.tipsBullet}>💡</Text>
                  <Text style={styles.tipsItem}>{t}</Text>
                </View>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Reference (one tap away, out of the way — collapsed by default) */}
      <Collapsible title="Daily nutrition targets" subtitle="Calories, protein, vitamins & limits" icon="list-outline" defaultOpen>
        <NutritionPanel needs={needs} />
      </Collapsible>

      <Collapsible title="Suggested foods" subtitle={foodsSubtitle} icon="restaurant-outline" defaultOpen>
        <FoodSuggestions birthDate={child.birth_date} allergens={child.allergens} childId={child.id} hideHeading />
      </Collapsible>

      {months >= 12 && recos.length > 0 && (
        <Collapsible
          title="What to make next?"
          subtitle={`${recos.length} idea${recos.length !== 1 ? 's' : ''} based on today's intake`}
          icon="sparkles-outline"
          defaultOpen
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recoShelf}
          >
            {recos.map((reco) => (
              <View key={reco.template.id} style={styles.recoCard}>
                <View style={styles.recoHeader}>
                  <Text style={styles.recoName} numberOfLines={1}>
                    {reco.template.name}
                  </Text>
                  <View style={[styles.recoTimePill, { backgroundColor: colors.primarySoft }]}>
                    <Text style={styles.recoTimeText}>
                      {reco.template.time.charAt(0).toUpperCase() + reco.template.time.slice(1)}
                    </Text>
                  </View>
                </View>
                <Text style={styles.recoIngredients} numberOfLines={2}>
                  {reco.template.items
                    .map((it) => FOOD_NAME.get(it.foodId))
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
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
          </ScrollView>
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
      <ChildNavBar childId={id} />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 40 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  notFound: { fontSize: 16, color: colors.textMuted },
  hero: {
    backgroundColor: colors.inkVerdant,
    borderRadius: radius.xl,
    paddingTop: space.xl,
    paddingHorizontal: space.xl,
    paddingBottom: space.lg,
    marginBottom: space.lg,
    overflow: 'hidden',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  heroIdentity: { flex: 1 },
  heroAvatar: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.inkVerdantSoft,
  },
  heroAvatarPhoto: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.inkVerdantSoft,
  },
  heroAvatarText: { fontSize: 22, fontWeight: '800', color: colors.onInk },
  heroAge: { fontSize: 14, fontWeight: '600', color: colors.onInkMuted, marginTop: 2 },
  heroCurve: { marginTop: space.sm },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
    marginTop: space.md,
  },
  heroPill: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  heroPillText: { fontSize: 13, fontWeight: '700', color: colors.onInk },
  todayCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  todayHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  logPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.pop,
    borderRadius: radius.pill,
    paddingVertical: 9,
    paddingHorizontal: 16,
    ...fabShadow,
  },
  logPillText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  kcalRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  kcalNum: { fontSize: 40, lineHeight: 44 },
  kcalTarget: { fontSize: 15, fontWeight: '700', color: colors.textMuted },
  kcalTrack: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    marginTop: 10,
    marginBottom: 4,
  },
  kcalTrackOver: { backgroundColor: colors.popSoft },
  kcalFill: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 3,
  },
  kcalFillOver: { backgroundColor: colors.pop, shadowColor: colors.pop },
  todayEmpty: { fontSize: 14, color: colors.textMuted, lineHeight: 20, marginTop: 12 },
  growthCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  limitsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  limitsHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  limitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  limitLabel: { fontSize: 15, color: colors.text },
  limitValue: { fontSize: 15, fontWeight: '700', color: colors.text },
  limitOver: { color: colors.danger },
  sugarInfo: { fontSize: 12, color: colors.textMuted, lineHeight: 17, marginTop: 10 },
  growthHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  growthTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  growthLink: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 12 },
  growthLinkText: { fontSize: 13, fontWeight: '700', color: colors.primary },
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
  growthValue: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.primary,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    overflow: 'hidden',
  },
  growthNote: { fontSize: 12, color: colors.textMuted, lineHeight: 17, marginTop: 10 },
  ageCard: {
    backgroundColor: colors.primarySofter,
    borderRadius: radius.card,
    padding: 16,
    marginBottom: 16,
  },
  ageHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ageIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ageHeadText: { flex: 1 },
  ageEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  ageStage: { fontSize: 16, fontWeight: '800', color: colors.text },
  infoBubble: {
    marginTop: 12,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    padding: 12,
    ...shadow,
  },
  infoBubbleArrow: {
    position: 'absolute',
    top: -7,
    right: 16,
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.surfaceAlt,
  },
  infoBubbleText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  ageDivider: { height: 1, backgroundColor: colors.border, marginVertical: 12 },
  ageText: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 20 },
  ageBold: { fontWeight: '700', color: colors.primary },
  tipBox: {
    marginTop: 10,
    backgroundColor: colors.primarySofter,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  tipText: { fontSize: 13, color: colors.text, lineHeight: 19 },
  tipActions: { flexDirection: 'row', gap: 18, marginTop: 8 },
  tipMoreBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start' },
  tipMoreText: { fontSize: 12, fontWeight: '800', color: colors.primary },
  tipsBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  tipsSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
    maxHeight: '80%',
  },
  tipsHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: 14,
  },
  tipsTitle: { fontSize: 19, fontWeight: '800', color: colors.text, marginBottom: 12 },
  tipsScroll: { flexGrow: 0 },
  tipsRow: { flexDirection: 'row', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  tipsBullet: { fontSize: 15 },
  tipsItem: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 20 },
  shareLink: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 20,
    marginTop: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  shareLinkText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  recoShelf: { paddingRight: 4 },
  recoCard: {
    width: 250,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 16,
    marginRight: 12,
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
  recoIngredients: { fontSize: 13, color: colors.text, marginTop: 6, lineHeight: 18 },
  recoMacros: { fontSize: 13, color: colors.textMuted, marginTop: 2, marginBottom: 10 },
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
