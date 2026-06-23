import { Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import Svg, { Polyline } from 'react-native-svg'
import { Child } from '../types'
import { ageInMonths } from '../lib/nutrition'
import { buildGrowthSeries } from '../lib/growthSeries'
import { weightForAgePercentile, ordinal } from '../lib/growthStandards'
import { GrowthHighlight } from '../lib/overview'
import { avatarColors, colors, radius, shadow, space } from '../lib/theme'
import { formatWeight } from '../lib/utils'
import { WeightUnit } from '../lib/settings'
import Display from './Display'

function formatAge(birthDate: string): string {
  const months = ageInMonths(birthDate)
  if (months < 1) return 'Newborn'
  if (months < 12) return `${months} month${months !== 1 ? 's' : ''}`
  const years = Math.floor(months / 12)
  const rem = months % 12
  if (rem === 0) return `${years} year${years !== 1 ? 's' : ''}`
  return `${years}y ${rem}m`
}

const TREND = {
  up: { icon: 'arrow-up' as const, color: colors.accent, label: 'rising' },
  down: { icon: 'arrow-down' as const, color: colors.warn, label: 'easing' },
  flat: { icon: 'remove' as const, color: colors.textMuted, label: 'steady' },
}

// A tiny stretched-to-fit sparkline of the child's weight trajectory.
function Sparkline({ child, weightUnit }: { child: Child; weightUnit: WeightUnit }) {
  const series = buildGrowthSeries(child.measurements, 'weight', weightUnit, 'cm')
  if (series.length < 2) return null
  const vals = series.map((s) => s.value)
  const min = Math.min(...vals)
  const max = Math.max(...vals)
  const range = max - min || 1
  const pts = series
    .map((s, i) => {
      const x = (i / (series.length - 1)) * 100
      const y = 30 - ((s.value - min) / range) * 26 // pad: 4..30 within a 0..34 box
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <Svg width="100%" height={34} viewBox="0 0 100 34" preserveAspectRatio="none">
      <Polyline
        points={pts}
        fill="none"
        stroke={colors.accent}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </Svg>
  )
}

interface Props {
  child: Child
  onPress: () => void
  onLongPress?: () => void
  onMenu?: () => void
  onLog?: () => void
  onWater?: () => void
  weightUnit?: WeightUnit
  highlight?: GrowthHighlight
  today?: {
    calories: number
    target: number
    protein: number
    proteinTarget: number
    water: number
    waterTarget: number
  }
}

export default function ChildCard({
  child,
  onPress,
  onLongPress,
  onMenu,
  onLog,
  onWater,
  weightUnit = 'kg',
  highlight,
  today,
}: Props) {
  const sexLabel = child.sex === 'male' ? 'Boy' : 'Girl'
  const av = avatarColors(child.name)
  const months = ageInMonths(child.birth_date)
  const pct = highlight?.percentile ?? weightForAgePercentile(months, child.sex, child.weight_kg)
  const trend = highlight?.trend ? TREND[highlight.trend] : null

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={250}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={`${child.name}, ${formatAge(child.birth_date)}, ${formatWeight(child.weight_kg, weightUnit)}, ${sexLabel}${pct != null ? `, ${ordinal(pct)} percentile weight` : ''}`}
      accessibilityHint="Opens daily nutrition targets. Long-press for options."
    >
      <View style={styles.topRow}>
        {child.photoUri ? (
          <Image source={{ uri: child.photoUri }} style={[styles.avatarPhoto, { borderColor: av.fg }]} />
        ) : (
          <View style={[styles.avatar, { backgroundColor: av.bg, borderColor: av.fg, shadowColor: av.fg }]}>
            <Text style={[styles.avatarText, { color: av.fg }]}>
              {child.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <View style={styles.info}>
          <Text style={styles.name}>{child.name}</Text>
          <Text style={styles.sub}>
            {formatAge(child.birth_date)} · {formatWeight(child.weight_kg, weightUnit)}
          </Text>
        </View>
        {onMenu ? (
          <Pressable
            onPress={onMenu}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={`Options for ${child.name}`}
            style={styles.menuBtn}
          >
            <Ionicons name="ellipsis-vertical" size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.sparkWrap}>
        <Sparkline child={child} weightUnit={weightUnit} />
      </View>

      <View style={styles.bottomRow}>
        {pct != null ? (
          <View style={styles.statWrap}>
            <Display variant="l" weight="black" tabular color={colors.pop} style={styles.statValue}>
              {ordinal(pct)}
            </Display>
            <Text style={styles.statLabel}>weight pctl</Text>
          </View>
        ) : (
          <Text style={styles.statLabel}>Add a measurement to track growth</Text>
        )}
        {trend && (
          <View style={[styles.trendChip, { backgroundColor: trend.color + '1F' }]}>
            <Ionicons name={trend.icon} size={13} color={trend.color} />
            <Text style={[styles.trendText, { color: trend.color }]}>{trend.label}</Text>
          </View>
        )}
      </View>

      {today && (() => {
        const ratio = today.target > 0 ? today.calories / today.target : 0
        const over = ratio > 1.08
        const fill = over ? colors.warn : colors.accent
        return (
          <View style={styles.todayRow}>
            <View style={styles.todayInfo}>
              <View style={styles.todayLabelRow}>
                <Text style={styles.todayLabel}>Today</Text>
                <View style={styles.todayMetrics}>
                  <Text style={styles.todayCal}>
                    {today.calories} / {today.target} cal
                  </Text>
                  <Text style={styles.todayProtein}>
                    {today.protein}/{today.proteinTarget}g P
                  </Text>
                  <Pressable
                    onPress={onWater}
                    hitSlop={8}
                    disabled={!onWater}
                    accessibilityRole="button"
                    accessibilityLabel={`Add a cup of water for ${child.name}. ${today.water} of ${today.waterTarget} today.`}
                    style={styles.waterChip}
                  >
                    <Text style={[styles.todayWater, today.water >= today.waterTarget && styles.todayWaterDone]}>
                      💧 {today.water}/{today.waterTarget}
                    </Text>
                    {onWater && <Ionicons name="add" size={13} color={colors.info} />}
                  </Pressable>
                </View>
              </View>
              <View style={styles.todayTrack}>
                <View
                  style={[
                    styles.todayFill,
                    { width: `${Math.min(1, ratio) * 100}%`, backgroundColor: fill },
                  ]}
                />
              </View>
            </View>
            {onLog && (
              <Pressable
                onPress={onLog}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Log food for ${child.name}`}
                style={styles.logBtn}
              >
                <Ionicons name="add" size={16} color={colors.primary} />
                <Text style={styles.logBtnText}>Log</Text>
              </Pressable>
            )}
          </View>
        )
      })()}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    marginBottom: space.md,
  },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: space.md,
    borderWidth: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  avatarPhoto: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    marginRight: space.md,
    borderWidth: 2,
  },
  avatarText: { fontSize: 18, fontWeight: '800' },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  sub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  menuBtn: { marginLeft: space.sm, padding: 4 },
  sparkWrap: { marginTop: space.sm, marginBottom: space.sm, height: 28 },
  bottomRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  statWrap: { flexDirection: 'column' },
  statValue: { fontSize: 24, lineHeight: 26 },
  statLabel: {
    fontSize: 12,
    color: colors.textFaint,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 2,
  },
  trendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  trendText: { fontSize: 12, fontWeight: '700' },
  todayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginTop: space.sm,
    paddingTop: space.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  todayInfo: { flex: 1 },
  todayLabelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  todayLabel: {
    fontSize: 12,
    color: colors.textFaint,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  todayMetrics: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  todayCal: { fontSize: 11, color: colors.textMuted, fontWeight: '700', fontVariant: ['tabular-nums'] },
  todayProtein: { fontSize: 11, color: colors.textMuted, fontWeight: '700', fontVariant: ['tabular-nums'] },
  waterChip: { flexDirection: 'row', alignItems: 'center', gap: 1 },
  todayWater: { fontSize: 11, color: colors.textMuted, fontWeight: '700', fontVariant: ['tabular-nums'] },
  todayWaterDone: { color: colors.info },
  todayTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
    marginTop: 6,
    overflow: 'hidden',
  },
  todayFill: { height: 6, borderRadius: 3 },
  logBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingVertical: 7,
    paddingHorizontal: 13,
  },
  logBtnText: { fontSize: 13, fontWeight: '800', color: colors.primary },
})
