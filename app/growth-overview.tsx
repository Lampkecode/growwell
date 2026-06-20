import { useCallback, useState } from 'react'
import {
  ActivityIndicator,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useFocusEffect, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { getChildren } from '../lib/storage'
import { ageInMonths } from '../lib/nutrition'
import { bmi } from '../lib/utils'
import {
  weightForAgePercentile,
  bmiForAgePercentile,
  classifyBmiPercentile,
  ordinal,
} from '../lib/growthStandards'
import {
  buildAlerts,
  buildGrowthHighlights,
  GrowthHighlight,
  OverviewAlert,
  WEIGH_IN_STALE_DAYS,
} from '../lib/overview'
import { buildHero } from '../lib/growthHero'
import { Child } from '../types'
import Display from '../components/Display'
import TickLabel from '../components/TickLabel'
import EmptyState from '../components/EmptyState'
import GrowthCurveHero from '../components/GrowthCurveHero'
import { avatarColors, brandGradient, colors, radius, shadow, space } from '../lib/theme'

const TREND: Record<NonNullable<GrowthHighlight['trend']>, { icon: keyof typeof Ionicons.glyphMap; label: string; color: string }> = {
  up: { icon: 'trending-up', label: 'rising', color: colors.accent },
  down: { icon: 'trending-down', label: 'easing', color: colors.warn },
  flat: { icon: 'remove', label: 'steady', color: colors.textMuted },
}

function shortAge(birthDate: string): string {
  const m = ageInMonths(birthDate)
  if (m < 12) return `${m} mo`
  const y = Math.floor(m / 12)
  const rem = m % 12
  return rem ? `${y}y ${rem}m` : `${y}y`
}

function lastWeighIn(c: Child): { label: string; stale: boolean } | null {
  if (c.measurements.length === 0) return null
  const last = c.measurements.reduce((a, b) => (a.date >= b.date ? a : b))
  const days = Math.floor((Date.now() - new Date(`${last.date}T00:00:00`).getTime()) / 86_400_000)
  if (days <= 0) return { label: 'Weighed today', stale: false }
  if (days === 1) return { label: 'Weighed yesterday', stale: false }
  return { label: `Weighed ${days}d ago`, stale: days > WEIGH_IN_STALE_DAYS }
}

export default function GrowthOverviewScreen() {
  const router = useRouter()
  const [children, setChildren] = useState<Child[]>([])
  const [highlights, setHighlights] = useState<GrowthHighlight[]>([])
  const [alerts, setAlerts] = useState<OverviewAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [heroWidth, setHeroWidth] = useState(0)

  useFocusEffect(
    useCallback(() => {
      getChildren().then((data) => {
        setChildren(data)
        setHighlights(buildGrowthHighlights(data))
        // Only the growth-related nudges belong here (weigh-ins, BMI flags).
        setAlerts(buildAlerts(data, new Set()).filter((a) => !a.id.startsWith('log-')))
        setLoading(false)
      })
    }, [])
  )

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  const highlightById = new Map(highlights.map((h) => [h.childId, h]))
  const hero = buildHero(children, highlightById)
  const showHero = children.length > 0 && hero.nodes.length > 0
  const onHeroLayout = (e: LayoutChangeEvent) => setHeroWidth(e.nativeEvent.layout.width)

  // Age-ordered, like the curve, so rows and dots read in the same order.
  const ordered = [...children].sort(
    (a, b) => ageInMonths(a.birth_date) - ageInMonths(b.birth_date)
  )
  const allKids = children.every((c) => ageInMonths(c.birth_date) < 216)
  const sectionLabel =
    ordered.length === 1
      ? allKids
        ? 'Your child'
        : 'Your profile'
      : allKids
        ? 'Every child'
        : 'Everyone'

  // A glanceable cross-profile summary: how many tracked, how many have a recent
  // weigh-in, and how many are due for one.
  const needWeigh = ordered.filter((c) => {
    const w = lastWeighIn(c)
    return !w || w.stale
  }).length
  const summary = [
    { value: ordered.length, label: ordered.length === 1 ? 'profile' : 'profiles' },
    { value: ordered.length - needWeigh, label: 'up to date' },
    { value: needWeigh, label: 'need a weigh-in' },
  ]

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {showHero && (
        <LinearGradient
          colors={[...brandGradient]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <Text style={styles.heroKicker}>Weight-for-age</Text>
          <Display variant="l" weight="bold" color={colors.onInk} style={styles.heroTitle}>
            Growing well
          </Display>
          <View style={styles.heroCurve} onLayout={onHeroLayout}>
            {heroWidth > 0 && (
              <GrowthCurveHero
                nodes={hero.nodes}
                connect={hero.connect}
                referenceY={hero.referenceY}
                referenceLabel={hero.referenceLabel}
                onLayoutWidth={heroWidth}
                height={132}
                interactive
                onNodePress={(node) => node.childId && router.push(`/growth/${node.childId}`)}
              />
            )}
          </View>
          <Text style={styles.heroCaption}>{hero.caption}</Text>
        </LinearGradient>
      )}

      {alerts.length > 0 && (
        <View style={styles.attnCard}>
          <TickLabel>Worth a look</TickLabel>
          {alerts.map((a) => (
            <Pressable
              key={a.id}
              style={styles.attnRow}
              onPress={() => router.push(`/growth/${a.childId}`)}
              accessibilityRole="button"
              accessibilityLabel={a.message}
            >
              <View style={[styles.attnDot, a.severity === 'warn' && styles.attnDotWarn]} />
              <Text style={styles.attnText}>{a.message}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textFaint} />
            </Pressable>
          ))}
        </View>
      )}

      {ordered.length >= 2 && (
        <View style={styles.summaryCard}>
          {summary.map((s, i) => (
            <View key={s.label} style={[styles.summaryItem, i > 0 && styles.summaryDivider]}>
              <Text
                style={[
                  styles.summaryValue,
                  s.label === 'need a weigh-in' && s.value > 0 && styles.summaryValueWarn,
                ]}
              >
                {s.value}
              </Text>
              <Text style={styles.summaryLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      )}

      {ordered.length > 0 ? (
        <View style={styles.section}>
          <TickLabel>{sectionLabel}</TickLabel>
          {ordered.map((c) => {
            const months = ageInMonths(c.birth_date)
            const wPct = weightForAgePercentile(months, c.sex, c.weight_kg)
            const bmiPct =
              c.height_cm != null && months >= 24
                ? bmiForAgePercentile(months, c.sex, bmi(c.weight_kg, c.height_cm))
                : null
            const trend = highlightById.get(c.id)?.trend
            const tInfo = trend ? TREND[trend] : null
            const weigh = lastWeighIn(c)
            const av = avatarColors(c.name)
            return (
              <Pressable
                key={c.id}
                style={styles.childCard}
                onPress={() => router.push(`/growth/${c.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`Open ${c.name}'s growth chart`}
              >
                <View style={styles.childTop}>
                  <View style={[styles.avatar, { backgroundColor: av.bg, borderColor: av.fg }]}>
                    <Text style={[styles.avatarText, { color: av.fg }]}>
                      {c.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.childIdentity}>
                    <Text style={styles.childName} numberOfLines={1}>
                      {c.name}
                    </Text>
                    <Text style={styles.childAge}>{shortAge(c.birth_date)}</Text>
                  </View>
                  {wPct != null && (
                    <View style={styles.pctlWrap}>
                      <Text style={styles.pctlValue}>{ordinal(wPct)}</Text>
                      <Text style={styles.pctlLabel}>weight pctl</Text>
                    </View>
                  )}
                  <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
                </View>

                <View style={styles.chipRow}>
                  {tInfo && (
                    <View style={[styles.chip, { backgroundColor: tInfo.color + '22' }]}>
                      <Ionicons name={tInfo.icon} size={13} color={tInfo.color} />
                      <Text style={[styles.chipText, { color: tInfo.color }]}>{tInfo.label}</Text>
                    </View>
                  )}
                  {bmiPct != null && (
                    <View style={[styles.chip, { backgroundColor: colors.infoSoft }]}>
                      <Text style={[styles.chipText, { color: colors.info }]}>
                        BMI {classifyBmiPercentile(bmiPct)}
                      </Text>
                    </View>
                  )}
                  {weigh && (
                    <View style={[styles.chip, weigh.stale && styles.chipStale]}>
                      <Ionicons
                        name="scale-outline"
                        size={13}
                        color={weigh.stale ? colors.warn : colors.textMuted}
                      />
                      <Text
                        style={[styles.chipText, { color: weigh.stale ? colors.warn : colors.textMuted }]}
                      >
                        {weigh.label}
                      </Text>
                    </View>
                  )}
                </View>
              </Pressable>
            )
          })}
        </View>
      ) : (
        <EmptyState
          icon="trending-up"
          title="No growth data yet"
          subtitle="Add a profile and log a measurement to see growth tracked here."
          cta={{ label: 'Add a profile', icon: 'add', onPress: () => router.push('/add-child') }}
        />
      )}

      <Text style={styles.disclaimer}>
        Percentiles compare with the WHO (under 2) and CDC growth charts — population estimates
        for general guidance.
        Your paediatrician interprets them alongside your child's own trend.
      </Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space.xl, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  hero: {
    backgroundColor: colors.inkVerdant,
    borderRadius: radius.xl,
    paddingTop: space.xl,
    paddingHorizontal: space.xl,
    paddingBottom: space.lg,
    marginBottom: space.lg,
    overflow: 'hidden',
  },
  heroKicker: {
    color: colors.onInkMuted,
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  heroTitle: { marginTop: 2 },
  heroCurve: { marginTop: space.sm },
  heroCaption: { color: colors.onInkMuted, fontSize: 12, lineHeight: 16, marginTop: space.sm },
  attnCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: space.lg,
    marginBottom: space.lg,
    ...shadow,
  },
  attnRow: { flexDirection: 'row', alignItems: 'center', gap: space.md - 2, paddingVertical: 9 },
  attnDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.primarySoft,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  attnDotWarn: { backgroundColor: colors.warnSoft, borderColor: colors.warn },
  attnText: { flex: 1, fontSize: 14, color: colors.text, fontWeight: '600' },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: space.lg,
    marginBottom: space.lg,
    ...shadow,
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryDivider: { borderLeftWidth: 1, borderLeftColor: colors.border },
  summaryValue: { fontSize: 24, fontWeight: '900', color: colors.primary },
  summaryValueWarn: { color: colors.warn },
  summaryLabel: { fontSize: 12, color: colors.textMuted, marginTop: 2, textAlign: 'center' },
  section: { marginBottom: space.sm },
  childCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 16,
    marginBottom: 12,
    ...shadow,
  },
  childTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 20, fontWeight: '800' },
  childIdentity: { flex: 1 },
  childName: { fontSize: 17, fontWeight: '800', color: colors.text },
  childAge: { fontSize: 13, color: colors.textMuted, marginTop: 1 },
  pctlWrap: { alignItems: 'flex-end' },
  pctlValue: { fontSize: 20, fontWeight: '900', color: colors.primary },
  pctlLabel: { fontSize: 11, color: colors.textMuted, marginTop: -1 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  chipStale: { backgroundColor: colors.warnSoft },
  chipText: { fontSize: 12, fontWeight: '700' },
  disclaimer: {
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    marginTop: space.sm,
    paddingHorizontal: space.xs,
  },
})
