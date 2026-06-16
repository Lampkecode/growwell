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
import { addSampleChildren } from '../lib/sampleData'
import { getSettings, updateSettings, SortBy, WeightUnit } from '../lib/settings'
import {
  buildAlerts,
  buildGrowthHighlights,
  OverviewAlert,
  GrowthHighlight,
} from '../lib/overview'
import { Child } from '../types'
import { weightForAgePercentile } from '../lib/growthStandards'
import { ageInMonths } from '../lib/nutrition'
import ChildCard from '../components/ChildCard'
import Fab from '../components/Fab'
import Segmented from '../components/Segmented'
import Display from '../components/Display'
import TickLabel from '../components/TickLabel'
import GrowthCurveHero, { CurveNode } from '../components/GrowthCurveHero'
import { LinearGradient } from 'expo-linear-gradient'
import { brandGradient, colors, fabShadow, radius, shadow, space } from '../lib/theme'

function ordinalLabel(p: number): string {
  const n = Math.round(p)
  const v = n % 100
  const s = ['th', 'st', 'nd', 'rd']
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`
}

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

// "Tue, Jun 16" — the day, for the banner's daily-check-in feel.
function todayLabel(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

// "Mar 2026" — the reading's month, for a trajectory point's callout.
function monthYear(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  })
}

const TREND_WORD: Record<NonNullable<GrowthHighlight['trend']>, string> = {
  up: 'rising',
  down: 'easing',
  flat: 'steady',
}

// Send each attention item straight to the screen that resolves it, rather than
// the generic child hub — "no food logged" → log food, "time to weigh in" → log
// a measurement. Alert ids are prefixed by type in buildAlerts.
function alertDestination(a: OverviewAlert): string {
  if (a.id.startsWith('log-')) return `/log-food/${a.childId}`
  if (a.id.startsWith('weigh-')) return `/log-measurement/${a.childId}`
  return `/nutrition/${a.childId}`
}

// Percentile 0–100 → a 0.12–0.88 vertical band so dots never sit flush to the
// hero edges. The 50th (typical) lands dead-centre at 0.50.
const band = (p: number) => 0.12 + (Math.min(99, Math.max(1, p)) / 100) * 0.76

function monthsAtDate(birth: string, dateStr: string): number {
  const b = new Date(`${birth}T00:00:00`)
  const d = new Date(`${dateStr}T00:00:00`)
  return Math.max(0, (d.getFullYear() - b.getFullYear()) * 12 + (d.getMonth() - b.getMonth()))
}

// One child's real weight-for-age percentile plotted over their own measurement
// history — a true series (needs ≥2 plottable points). This is what the curve
// belongs to: an actual trajectory, not a sorted gesture.
function trajectoryNodes(child: Child): CurveNode[] | null {
  const hist = [...child.measurements]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((m) => ({
      date: m.date,
      p: weightForAgePercentile(monthsAtDate(child.birth_date, m.date), child.sex, m.weight_kg),
    }))
    .filter((x): x is { date: string; p: number } => x.p != null)
  if (hist.length < 2) return null
  return hist.map((x, i) => ({
    x: i / (hist.length - 1),
    y: band(x.p),
    emphasis: i === hist.length - 1,
    topLabel: i === hist.length - 1 ? ordinalLabel(x.p) : undefined,
    calloutTitle: monthYear(x.date),
    calloutSubtitle: `${ordinalLabel(x.p)} percentile`,
    childId: child.id,
  }))
}

interface HeroData {
  nodes: CurveNode[]
  connect: boolean
  referenceY?: number
  referenceLabel?: string
  caption: string
}

// Honest hero: a single child shows their actual trajectory over time; with
// several (or a single child without enough history) each child is a standing
// dot ordered by age, read against the dashed 50th-percentile line. No more
// always-rising line connecting unrelated siblings.
function buildHero(children: Child[], highlightById: Map<string, GrowthHighlight>): HeroData {
  const ref = { referenceY: band(50), referenceLabel: '50th' }

  if (children.length === 1) {
    const traj = trajectoryNodes(children[0])
    if (traj) {
      return {
        nodes: traj,
        connect: true,
        ...ref,
        caption: `${children[0].name}'s weight-for-age percentile over time. Tap a point for details.`,
      }
    }
  }

  const standing = children
    .map((c) => ({ c, p: weightForAgePercentile(ageInMonths(c.birth_date), c.sex, c.weight_kg) }))
    .filter((x): x is { c: Child; p: number } => x.p != null)
    .sort((a, b) => ageInMonths(a.c.birth_date) - ageInMonths(b.c.birth_date))

  const nodes = standing.map((x, i) => {
    const trend = highlightById.get(x.c.id)?.trend
    const trendWord = trend ? TREND_WORD[trend] : null
    return {
      x: standing.length === 1 ? 0.5 : i / (standing.length - 1),
      y: band(x.p),
      topLabel: ordinalLabel(x.p),
      bottomLabel: x.c.name,
      calloutTitle: x.c.name,
      calloutSubtitle: `${ordinalLabel(x.p)} percentile${trendWord ? ` · ${trendWord}` : ''}`,
      childId: x.c.id,
    }
  })

  const caption =
    standing.length <= 1
      ? `Where ${standing[0]?.c.name ?? 'your child'} sits on the weight-for-age scale. Tap for details.`
      : 'Each child placed by age vs the 50th (typical). Tap a child for details.'

  return { nodes, connect: false, ...ref, caption }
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
  const router = useRouter()

  const load = useCallback(async () => {
    const data = await getChildren()
    setChildren(data)
    setHighlights(buildGrowthHighlights(data))
    // Which children have nothing logged today → feeds the attention list.
    const unlogged = new Set<string>()
    await Promise.all(
      data.map(async (c) => {
        const entries = await getIntake(c.id)
        if (entries.length === 0) unlogged.add(c.id)
      })
    )
    setAlerts(buildAlerts(data, unlogged))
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

  const sorted = [...children].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name)
    if (sortBy === 'age') return b.birth_date.localeCompare(a.birth_date) // youngest first
    return b.created_at.localeCompare(a.created_at) // most recent first
  })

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
    } finally {
      seedingRef.current = false
      setSeeding(false)
    }
  }

  async function changeSort(value: SortBy) {
    setSortBy(value)
    await updateSettings({ sortBy: value })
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
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  const hasChildren = children.length > 0
  const highlightById = new Map(highlights.map((h) => [h.childId, h]))
  const hero = buildHero(children, highlightById)
  const showHero = hasChildren && hero.nodes.length > 0
  const onHeroLayout = (e: LayoutChangeEvent) => setHeroWidth(e.nativeEvent.layout.width)

  return (
    <View style={styles.container}>
      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChildCard
            child={item}
            weightUnit={weightUnit}
            highlight={highlightById.get(item.id)}
            onPress={() => router.push(`/nutrition/${item.id}`)}
            onLongPress={() => onCardLongPress(item)}
            onMenu={() => onCardLongPress(item)}
          />
        )}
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
                  <Display variant="l" weight="bold" color={colors.onInk} style={styles.heroHeadline}>
                    {children.length === 1 ? `${children[0].name} is growing well` : 'Growing well'}
                  </Display>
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
                      onNodePress={(node) =>
                        node.childId && router.push(`/growth/${node.childId}`)
                      }
                    />
                  )}
                </View>
                <Text style={styles.heroCaption}>{hero.caption}</Text>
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

            {hasChildren && (
              <View style={styles.controls}>
                <TickLabel>{children.length === 1 ? 'Your child' : 'Your children'}</TickLabel>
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
                    style={styles.exploreTile}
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
                  style={styles.exploreTile}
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
                Add your child to get daily nutrition targets, growth percentiles, and food ideas
                from official guidance.
              </Text>
              <Pressable
                style={styles.emptyCta}
                onPress={() => router.push('/add-child')}
                accessibilityRole="button"
                accessibilityLabel="Add your first child"
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
                <Text style={styles.emptyCtaText}>Add your first child</Text>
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

            <Text style={styles.emptyFootnote}>
              These are general estimates — always consult your paediatrician for advice.
            </Text>
          </View>
        }
      />
      <Fab label="Add child" onPress={() => router.push('/add-child')} />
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
  heroHeadline: {
    marginTop: 2,
  },
  heroCurve: {
    marginTop: space.sm,
  },
  heroCaption: {
    color: colors.onInkMuted,
    fontSize: 12,
    lineHeight: 16,
    marginTop: space.sm,
  },
  controls: {
    marginBottom: space.xs,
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
  emptyFootnote: {
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: space.lg,
    paddingHorizontal: space.md,
  },
})
