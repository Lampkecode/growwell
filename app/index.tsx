import {
  AccessibilityInfo,
  ActivityIndicator,
  Alert,
  Animated,
  FlatList,
  LayoutChangeEvent,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useFocusEffect, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { getChildren, deleteChild } from '../lib/storage'
import { getIntake } from '../lib/intake'
import { getCustomFoods } from '../lib/customFoods'
import { sumIntake } from '../lib/intakeTotals'
import { FOODS } from '../data/foodNutrition'
import { getWaterCups, getWaterTarget, setWaterCups } from '../lib/water'
import { getLastBackupAt, backupDue } from '../lib/backup'
import { ageInMonths, getNutritionNeeds, drinkWaterCups } from '../lib/nutrition'
import { getTip } from '../lib/tips'
import { dayOfYear } from '../lib/dayOfYear'
import { addSampleChildren } from '../lib/sampleData'
import { getSettings, updateSettings, SortBy, WeightUnit } from '../lib/settings'
import {
  buildAlerts,
  buildGrowthHighlights,
  OverviewAlert,
  GrowthHighlight,
  TodayStatus,
} from '../lib/overview'
import { getSugarGrams } from '../lib/sugar'
import { Child } from '../types'
import { buildHero } from '../lib/growthHero'
import ChildCard from '../components/ChildCard'
import Fab from '../components/Fab'
import Segmented from '../components/Segmented'
import Display from '../components/Display'
import TickLabel from '../components/TickLabel'
import GrowthCurveHero from '../components/GrowthCurveHero'
import Skeleton from '../components/Skeleton'
import { LinearGradient } from 'expo-linear-gradient'
import { brandGradient, colors, fabShadow, radius, shadow, space } from '../lib/theme'

// Greeting + a time-of-day glyph and tint, so the banner reads warm at any hour.
function greetingInfo(): {
  text: string
  icon: keyof typeof Ionicons.glyphMap
  tint: string
} {
  const h = new Date().getHours()
  if (h < 12) return { text: 'Good morning', icon: 'sunny', tint: '#F0C04C' }
  if (h < 18) return { text: 'Good afternoon', icon: 'partly-sunny', tint: '#FF8A6B' }
  return { text: 'Good evening', icon: 'moon', tint: '#A98BFF' }
}

// Life stage for grouping the home list: kids → adults → seniors, so a parent
// also caring for elders sees everyone grouped. 0 kid (<18), 1 adult (18–64),
// 2 senior (65+).
const STAGE_LABELS = ['Kids', 'Adults', 'Seniors'] as const
function lifeStage(birthDate: string): 0 | 1 | 2 {
  const months = ageInMonths(birthDate)
  if (months < 216) return 0
  if (months < 780) return 1
  return 2
}

type HomeRow =
  | { kind: 'header'; key: string; label: string }
  | { kind: 'child'; key: string; child: Child }

// Today-at-a-glance numbers shown on each child card.
interface TodayGlance {
  calories: number
  target: number
  protein: number
  proteinTarget: number
  water: number
  waterTarget: number
}

// "Tue, Jun 16" — the day, for the banner's daily-check-in feel.
function todayLabel(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

// Send each attention item straight to the screen that resolves it, rather than
// the generic child hub — "no food logged" → log food, "time to weigh in" → log
// a measurement. Alert ids are prefixed by type in buildAlerts.
function alertDestination(a: OverviewAlert): string {
  if (a.id.startsWith('log-')) return `/log-food/${a.childId}`
  if (a.id.startsWith('weigh-')) return `/log-measurement/${a.childId}`
  return `/nutrition/${a.childId}`
}

export default function HomeScreen() {
  const [children, setChildren] = useState<Child[]>([])
  const [alerts, setAlerts] = useState<OverviewAlert[]>([])
  const [highlights, setHighlights] = useState<GrowthHighlight[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showWelcome, setShowWelcome] = useState(false)
  const [showReminders, setShowReminders] = useState(true)
  const [sortBy, setSortBy] = useState<SortBy>('recent')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg')
  const [heroWidth, setHeroWidth] = useState(0)
  const [today, setToday] = useState<Map<string, TodayGlance>>(new Map())
  const [lastBackup, setLastBackup] = useState<string | null>(null)
  const [backupDismissed, setBackupDismissed] = useState(false)
  const router = useRouter()

  const load = useCallback(async () => {
    const data = await getChildren()
    setChildren(data)
    setHighlights(buildGrowthHighlights(data))
    const customFoods = await getCustomFoods()
    const allFoods = [...FOODS, ...customFoods]
    // Which children have nothing logged today → feeds the attention list;
    // and each child's calories-logged-vs-target for the home card's today row.
    const unlogged = new Set<string>()
    const todayMap = new Map<string, TodayGlance>()
    const statusMap = new Map<string, TodayStatus>()
    await Promise.all(
      data.map(async (c) => {
        const [entries, water, waterOverride, sugarGrams] = await Promise.all([
          getIntake(c.id),
          getWaterCups(c.id),
          getWaterTarget(c.id),
          getSugarGrams(c.id),
        ])
        if (entries.length === 0) unlogged.add(c.id)
        const totals = sumIntake(entries, allFoods)
        const needs = getNutritionNeeds(c.birth_date, c.weight_kg, c.sex, c.activity_level)
        const waterTarget = waterOverride ?? drinkWaterCups(needs.water)
        todayMap.set(c.id, {
          calories: Math.round(totals.calories),
          target: needs.calories,
          protein: Math.round(totals.protein),
          proteinTarget: needs.protein,
          water,
          waterTarget,
        })
        statusMap.set(c.id, {
          logged: entries.length > 0,
          water,
          waterTarget,
          sugarGrams,
          sugarLimit: needs.addedSugarMax,
        })
      })
    )
    setAlerts(buildAlerts(data, unlogged, new Date(), statusMap))
    setToday(todayMap)
    setLastBackup(await getLastBackupAt())
  }, [])

  useFocusEffect(
    useCallback(() => {
      load().then(() => setLoading(false))
      getSettings().then((s) => {
        setShowWelcome(!s.seenWelcome)
        setShowReminders(s.showHomeReminders)
        setSortBy(s.sortBy)
        setWeightUnit(s.weightUnit)
      })
    }, [load])
  )

  // Gentle one-time entrance for the banner text: fade + slight rise on mount.
  const intro = useRef(new Animated.Value(0)).current
  useEffect(() => {
    let active = true
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!active) return
      if (reduce) {
        intro.setValue(1)
      } else {
        Animated.timing(intro, { toValue: 1, duration: 480, useNativeDriver: true }).start()
      }
    })
    return () => {
      active = false
    }
  }, [intro])
  const introStyle = {
    opacity: intro,
    transform: [{ translateY: intro.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
  }

  // Within a life stage, honour the chosen sort.
  const byChosenSort = (a: Child, b: Child) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name)
    if (sortBy === 'age') return b.birth_date.localeCompare(a.birth_date) // youngest first
    return b.created_at.localeCompare(a.created_at) // most recent first
  }
  // Order by life stage first (kids → adults → seniors), then by the chosen sort.
  const staged = [...children].sort((a, b) => {
    const d = lifeStage(a.birth_date) - lifeStage(b.birth_date)
    return d !== 0 ? d : byChosenSort(a, b)
  })
  const allKids = staged.every((c) => lifeStage(c.birth_date) === 0)
  // Only label the groups when more than one stage is on screen.
  const showStageHeaders = new Set(staged.map((c) => lifeStage(c.birth_date))).size >= 2
  const listData: HomeRow[] = []
  let lastStage = -1
  for (const c of staged) {
    const s = lifeStage(c.birth_date)
    if (showStageHeaders && s !== lastStage) {
      listData.push({ kind: 'header', key: `stage-${s}`, label: STAGE_LABELS[s] })
      lastStage = s
    }
    listData.push({ kind: 'child', key: c.id, child: c })
  }

  async function dismissWelcome() {
    setShowWelcome(false)
    await updateSettings({ seenWelcome: true })
  }

  async function onRefresh() {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  // Guard against double-taps: seeding is async (many writes), so without this a
  // second tap before it finishes would add a second set of example children.
  const seedingRef = useRef(false)
  const [seeding, setSeeding] = useState(false)
  async function loadSamples() {
    if (seedingRef.current) return
    seedingRef.current = true
    setSeeding(true)
    try {
      await addSampleChildren()
      await load()
    } catch (e) {
      // Surface the failure instead of letting it bubble to the router error
      // screen, and still refresh so any profiles that did seed appear.
      await load().catch(() => {})
      Alert.alert('Could not add example profiles', e instanceof Error ? e.message : String(e))
    } finally {
      seedingRef.current = false
      setSeeding(false)
    }
  }

  async function changeSort(value: SortBy) {
    setSortBy(value)
    await updateSettings({ sortBy: value })
  }

  // Log a cup of water straight from the home card — optimistic bump, then persist.
  async function addWater(childId: string) {
    const prev = today.get(childId)
    if (!prev) return
    const next = prev.water + 1
    setToday((m) => new Map(m).set(childId, { ...prev, water: next }))
    await setWaterCups(childId, next)
  }

  function onCardLongPress(child: Child) {
    Alert.alert(child.name, 'What would you like to do?', [
      { text: 'Edit profile', onPress: () => router.push(`/edit-child/${child.id}`) },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Remove child', `Remove ${child.name}?`, [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Remove',
              style: 'destructive',
              onPress: async () => {
                await deleteChild(child.id)
                await load()
              },
            },
          ]),
      },
      { text: 'Cancel', style: 'cancel' },
    ])
  }

  if (loading) {
    return (
      <View style={styles.skeletonWrap}>
        <Skeleton height={150} radius={radius.xl} style={{ marginBottom: space.lg }} />
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} height={132} radius={radius.xl} style={{ marginBottom: space.md }} />
        ))}
      </View>
    )
  }

  const hasChildren = children.length > 0
  const highlightById = new Map(highlights.map((h) => [h.childId, h]))
  const hero = buildHero(children, highlightById)
  const showHero = hasChildren && hero.nodes.length > 0
  // Tip of the day, anchored to the youngest profile (tips skew younger), so the
  // home screen carries a little guidance even before opening a profile.
  const tipChild = hasChildren
    ? staged.reduce((a, b) => (ageInMonths(a.birth_date) <= ageInMonths(b.birth_date) ? a : b))
    : null
  const homeTip = tipChild ? getTip(tipChild.birth_date, dayOfYear()) : ''
  const onHeroLayout = (e: LayoutChangeEvent) => setHeroWidth(e.nativeEvent.layout.width)

  return (
    <View style={styles.container}>
      <FlatList
        data={listData}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) =>
          item.kind === 'header' ? (
            <View style={styles.stageHeader}>
              <TickLabel>{item.label}</TickLabel>
            </View>
          ) : (
            <ChildCard
              child={item.child}
              weightUnit={weightUnit}
              highlight={highlightById.get(item.child.id)}
              today={today.get(item.child.id)}
              onPress={() => router.push(`/nutrition/${item.child.id}`)}
              onLongPress={() => onCardLongPress(item.child)}
              onMenu={() => onCardLongPress(item.child)}
              onLog={() => router.push(`/log-food/${item.child.id}`)}
              onWater={() => addWater(item.child.id)}
            />
          )
        }
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListHeaderComponent={
          <View>
            {showWelcome && hasChildren && (
              <View style={styles.welcome}>
                <Text style={styles.welcomeTitle}>👋 Welcome to GrowWell</Text>
                <Text style={styles.welcomeText}>
                  Add your child's details to get daily nutrition targets and
                  food ideas based on official guidance. These are general
                  estimates — always consult your paediatrician for advice.
                </Text>
                <Pressable
                  style={styles.welcomeBtn}
                  onPress={dismissWelcome}
                  accessibilityRole="button"
                  accessibilityLabel="Dismiss welcome message"
                >
                  <Text style={styles.welcomeBtnText}>Got it</Text>
                </Pressable>
              </View>
            )}

            {/* Signature hero — the Growth Line, on a soft verdant glow */}
            {showHero && (() => {
              const greet = greetingInfo()
              return (
              <LinearGradient
                colors={[...brandGradient]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.hero}
              >
                {/* Ambient time-of-day glow (gold at dawn, violet at night). */}
                <View pointerEvents="none" style={[styles.heroGlow, { backgroundColor: greet.tint }]} />
                <Animated.View style={introStyle}>
                  <View style={styles.heroGreetRow}>
                    <Ionicons name={greet.icon} size={15} color={greet.tint} />
                    <Text style={styles.heroGreeting}>{greet.text}</Text>
                    <Text style={styles.heroDate}>· {todayLabel()}</Text>
                  </View>
                  {/* The headline opens a full growth overview; the curve's dots
                      still deep-link into each child's own chart. */}
                  <Pressable
                    style={styles.heroHeadlineRow}
                    onPress={() => router.push('/growth-overview')}
                    accessibilityRole="button"
                    accessibilityLabel="Open growth overview"
                  >
                    <Display variant="l" weight="bold" color={colors.onInk} style={styles.heroHeadline}>
                      {children.length === 1 ? `${children[0].name} is growing well` : 'Growing well'}
                    </Display>
                    <Ionicons name="chevron-forward" size={20} color={colors.onInkMuted} />
                  </Pressable>
                </Animated.View>
                <View style={styles.heroCurve} onLayout={onHeroLayout}>
                  {heroWidth > 0 && (
                    <GrowthCurveHero
                      nodes={hero.nodes}
                      connect={hero.connect}
                      referenceY={hero.referenceY}
                      referenceLabel={hero.referenceLabel}
                      onLayoutWidth={heroWidth}
                      interactive
                      glow
                      onNodePress={(node) =>
                        node.childId && router.push(`/growth/${node.childId}`)
                      }
                    />
                  )}
                </View>
                <Pressable
                  style={styles.heroCaptionRow}
                  onPress={() => router.push('/growth-overview')}
                  accessibilityRole="button"
                  accessibilityLabel="Open growth overview"
                >
                  <Text style={styles.heroCaption}>{hero.caption}</Text>
                  <Text style={styles.heroOverviewLink}>Overview</Text>
                </Pressable>
              </LinearGradient>
              )
            })()}

            {hasChildren && showReminders && alerts.length > 0 && (
              <View style={styles.attnCard}>
                <TickLabel>A couple of things</TickLabel>
                {alerts.map((a) => (
                  <Pressable
                    key={a.id}
                    style={styles.attnRow}
                    onPress={() => router.push(alertDestination(a))}
                    accessibilityRole="button"
                    accessibilityLabel={a.message}
                  >
                    <View style={styles.attnDot} />
                    <Text style={styles.attnText}>{a.message}</Text>
                    <Ionicons name="chevron-forward" size={16} color={colors.textFaint} />
                  </Pressable>
                ))}
              </View>
            )}

            {hasChildren && !backupDismissed && backupDue(lastBackup, true) && (
              <View style={styles.backupBanner}>
                <Ionicons name="cloud-upload-outline" size={18} color={colors.warn} />
                <Pressable
                  style={styles.backupBannerBody}
                  onPress={() => router.push('/settings')}
                  accessibilityRole="button"
                  accessibilityLabel="Back up your data in Settings"
                >
                  <Text style={styles.backupBannerText}>
                    {lastBackup ? 'Time to back up your data' : 'Back up your data so you never lose it'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setBackupDismissed(true)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel="Dismiss backup reminder"
                >
                  <Ionicons name="close" size={18} color={colors.warn} />
                </Pressable>
              </View>
            )}

            {hasChildren && !!homeTip && tipChild && (
              <Pressable
                style={styles.tipCard}
                onPress={() => router.push(`/nutrition/${tipChild.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`Tip of the day: ${homeTip}`}
              >
                <Text style={styles.tipEmoji}>💡</Text>
                <View style={styles.tipBody}>
                  <Text style={styles.tipKicker}>Tip of the day</Text>
                  <Text style={styles.tipText}>{homeTip}</Text>
                </View>
              </Pressable>
            )}

            {hasChildren && (
              <View style={styles.controls}>
                <TickLabel>
                  {allKids ? (children.length === 1 ? 'Your child' : 'Your children') : 'Your profiles'}
                </TickLabel>
                {children.length >= 2 && (
                  <Segmented<SortBy>
                    value={sortBy}
                    onChange={changeSort}
                    options={[
                      { label: 'Recent', value: 'recent' },
                      { label: 'Name', value: 'name' },
                      { label: 'Age', value: 'age' },
                    ]}
                  />
                )}
              </View>
            )}
          </View>
        }
        ListFooterComponent={
          hasChildren ? (
            <View style={styles.explore}>
              <TickLabel>Explore</TickLabel>
              <View style={styles.exploreRow}>
                {children.length >= 2 && (
                  <Pressable
                    style={({ pressed }) => [styles.exploreTile, pressed && styles.tilePressed]}
                    onPress={() => router.push('/compare')}
                    accessibilityRole="button"
                    accessibilityLabel="Compare profiles"
                  >
                    <View style={[styles.exploreChip, { backgroundColor: colors.successSoft }]}>
                      <Ionicons name="swap-horizontal" size={20} color={colors.accent} />
                    </View>
                    <Text style={styles.exploreTitle}>Compare</Text>
                    <Text style={styles.exploreSub}>Side by side</Text>
                  </Pressable>
                )}
                <Pressable
                  style={({ pressed }) => [styles.exploreTile, pressed && styles.tilePressed]}
                  onPress={() => router.push('/learn')}
                  accessibilityRole="button"
                  accessibilityLabel="Learn, trusted reading"
                >
                  <View style={[styles.exploreChip, { backgroundColor: colors.popSoft }]}>
                    <Ionicons name="newspaper-outline" size={20} color={colors.pop} />
                  </View>
                  <Text style={styles.exploreTitle}>Learn</Text>
                  <Text style={styles.exploreSub}>Trusted reading</Text>
                </Pressable>
              </View>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <LinearGradient
              colors={[...brandGradient]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.emptyHero}
            >
              <Text style={styles.emptyKicker}>Welcome to GrowWell</Text>
              <Display variant="l" weight="bold" color={colors.onInk} style={styles.emptyTitle}>
                Let's get started
              </Display>
              <Text style={styles.emptyHeroText}>
                Add a profile — child or adult — to get daily nutrition targets, growth tracking,
                and food ideas from official guidance.
              </Text>
              <Pressable
                style={styles.emptyCta}
                onPress={() => router.push('/add-child')}
                accessibilityRole="button"
                accessibilityLabel="Add your first profile"
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
                <Text style={styles.emptyCtaText}>Add your first profile</Text>
              </Pressable>
            </LinearGradient>

            <Pressable
              style={[styles.sampleBtn, seeding && styles.sampleBtnDisabled]}
              onPress={loadSamples}
              disabled={seeding}
              accessibilityRole="button"
              accessibilityState={{ disabled: seeding, busy: seeding }}
              accessibilityLabel="Explore with example profiles"
            >
              {seeding ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Ionicons name="people-outline" size={18} color={colors.primary} />
              )}
              <Text style={styles.sampleBtnText}>
                {seeding ? 'Adding…' : 'Or explore with example profiles'}
              </Text>
            </Pressable>

            <View style={styles.steps}>
              {[
                { title: 'Add your child', sub: 'Name, birthday, and weight — takes a few seconds.' },
                { title: 'Log meals & weigh-ins', sub: 'Tap foods and measurements as the day goes.' },
                { title: 'See targets & growth', sub: 'Personalized from CDC & WHO guidance.' },
              ].map((s, i) => (
                <View key={s.title} style={styles.step}>
                  <View style={styles.stepNum}>
                    <Text style={styles.stepNumText}>{i + 1}</Text>
                  </View>
                  <View style={styles.stepText}>
                    <Text style={styles.stepTitle}>{s.title}</Text>
                    <Text style={styles.stepSub}>{s.sub}</Text>
                  </View>
                </View>
              ))}
            </View>

            <Text style={styles.emptyFootnote}>
              These are general estimates — always consult your paediatrician for advice.
            </Text>
          </View>
        }
      />
      <Fab label={allKids ? 'Add child' : 'Add profile'} onPress={() => router.push('/add-child')} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  skeletonWrap: { flex: 1, backgroundColor: colors.bg, padding: space.xl, paddingTop: space.xxxl },
  list: {
    padding: space.xl,
    paddingBottom: 110,
    flexGrow: 1,
  },
  welcome: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 18,
    marginBottom: space.lg,
    ...shadow,
  },
  welcomeTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    marginBottom: space.xs + 2,
  },
  welcomeText: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 20,
    marginBottom: space.md + 2,
  },
  welcomeBtn: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    paddingVertical: 9,
    paddingHorizontal: 18,
  },
  welcomeBtnText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  hero: {
    backgroundColor: colors.inkVerdant,
    borderRadius: radius.xl,
    paddingTop: space.xl,
    paddingHorizontal: space.xl,
    paddingBottom: space.lg,
    marginBottom: space.lg,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    top: -55,
    right: -45,
    width: 180,
    height: 180,
    borderRadius: 90,
    opacity: 0.14,
  },
  heroGreetRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroGreeting: {
    color: colors.onInkMuted,
    fontSize: 14,
    fontWeight: '600',
  },
  heroDate: {
    color: colors.onInkMuted,
    fontSize: 14,
    fontWeight: '500',
    opacity: 0.65,
  },
  heroHeadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  heroHeadline: {
    marginTop: 2,
    flexShrink: 1,
  },
  heroCurve: {
    marginTop: space.sm,
  },
  heroCaptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    marginTop: space.sm,
  },
  heroCaption: {
    flex: 1,
    color: colors.onInkMuted,
    fontSize: 12,
    lineHeight: 16,
  },
  heroOverviewLink: {
    color: colors.onInk,
    fontSize: 12,
    fontWeight: '800',
  },
  controls: {
    marginBottom: space.xs,
  },
  stageHeader: {
    marginTop: space.sm,
    marginBottom: 2,
  },
  explore: {
    marginTop: space.sm,
  },
  exploreRow: {
    flexDirection: 'row',
    gap: space.md,
  },
  exploreTile: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingVertical: space.lg,
    paddingHorizontal: space.lg,
    gap: 6,
  },
  // Tactile press feedback so the cards feel responsive, not static.
  tilePressed: { opacity: 0.6, borderColor: colors.primary },
  exploreChip: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  exploreTitle: { color: colors.text, fontSize: 16, fontWeight: '800', marginTop: 4 },
  exploreSub: { color: colors.textMuted, fontSize: 12 },
  attnCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: space.lg,
    marginBottom: space.lg,
    ...shadow,
  },
  attnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md - 2,
    paddingVertical: 9,
  },
  attnDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.primarySoft, borderWidth: 1.5, borderColor: colors.primary },
  attnText: { flex: 1, fontSize: 14, color: colors.text, fontWeight: '600' },
  tipCard: {
    flexDirection: 'row',
    gap: space.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: space.lg,
    marginBottom: space.lg,
    ...shadow,
  },
  backupBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.warnSoft,
    borderRadius: radius.lg,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    marginBottom: space.lg,
  },
  backupBannerBody: { flex: 1 },
  backupBannerText: { fontSize: 14, color: colors.warn, fontWeight: '700' },
  tipEmoji: { fontSize: 22 },
  tipBody: { flex: 1 },
  tipKicker: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textFaint,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  tipText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: space.xxl,
    paddingBottom: 80,
  },
  emptyHero: {
    backgroundColor: colors.inkVerdant,
    borderRadius: radius.xl,
    padding: space.xxl,
    overflow: 'hidden',
  },
  emptyKicker: {
    color: colors.onInkMuted,
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  emptyTitle: {
    marginTop: space.xs,
  },
  emptyHeroText: {
    fontSize: 15,
    color: colors.onInkMuted,
    lineHeight: 22,
    marginTop: space.md,
    marginBottom: space.xl,
  },
  emptyCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: colors.pop,
    borderRadius: radius.pill,
    paddingVertical: space.md,
    paddingHorizontal: space.xl,
    ...fabShadow,
  },
  emptyCtaText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  sampleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: space.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: space.md,
    paddingHorizontal: space.xl,
  },
  sampleBtnDisabled: { opacity: 0.6 },
  sampleBtnText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  steps: { alignSelf: 'stretch', marginTop: space.xl, gap: 14, paddingHorizontal: space.xs },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: { color: colors.accent, fontSize: 14, fontWeight: '800' },
  stepText: { flex: 1 },
  stepTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  stepSub: { fontSize: 13, color: colors.textMuted, marginTop: 1, lineHeight: 18 },
  emptyFootnote: {
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: space.lg,
    paddingHorizontal: space.md,
  },
})
