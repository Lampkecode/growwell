import { useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { getChildren } from '../lib/storage'
import { getIntake } from '../lib/intake'
import { getCustomFoods } from '../lib/customFoods'
import { sumIntake } from '../lib/intakeTotals'
import { getWaterCups } from '../lib/water'
import { FOODS } from '../data/foodNutrition'
import { getNutritionNeeds, ageInMonths } from '../lib/nutrition'
import { getSettings, WeightUnit, HeightUnit } from '../lib/settings'
import { formatWeight, formatHeight, bmi } from '../lib/utils'
import { weightForAgePercentile, ordinal } from '../lib/growthStandards'
import { rowStats } from '../lib/compareRows'
import { Child, NutritionNeeds } from '../types'
import { avatarColors, colors, radius, shadow } from '../lib/theme'

type IconName = keyof typeof Ionicons.glyphMap

// A target row, valued per child from their computed needs.
interface MetricRow {
  label: string
  icon: IconName
  get: (n: NutritionNeeds) => string
  strong?: boolean // emphasise the value (calories — the headline number)
}

const NUTRITION_ROWS: MetricRow[] = [
  { label: 'Calories', icon: 'flame-outline', get: (n) => `${n.calories}`, strong: true },
  { label: 'Protein', icon: 'barbell-outline', get: (n) => `${n.protein} g` },
  { label: 'Fiber', icon: 'leaf-outline', get: (n) => (n.fiber != null ? `${n.fiber} g` : '—') },
  { label: 'Calcium', icon: 'nutrition-outline', get: (n) => `${n.calcium} mg` },
  { label: 'Iron', icon: 'magnet-outline', get: (n) => `${n.iron} mg` },
  { label: 'Vitamin D', icon: 'sunny-outline', get: (n) => `${n.vitaminD} IU` },
  { label: 'Water', icon: 'water-outline', get: (n) => `${n.water.toFixed(1)} L` },
]

// Upper-guidance daily limits. Null under the age cutoffs (no added sugar advice
// under 2; no sodium limit under 1) → shown as "—".
const LIMIT_ROWS: MetricRow[] = [
  { label: 'Sat. fat', icon: 'alert-circle-outline', get: (n) => (n.saturatedFatMax != null ? `${n.saturatedFatMax} g` : '—') },
  { label: 'Added sugar', icon: 'cube-outline', get: (n) => (n.addedSugarMax != null ? `${n.addedSugarMax} g` : '—') },
  { label: 'Sodium', icon: 'flask-outline', get: (n) => (n.sodiumLimit != null ? `${n.sodiumLimit} mg` : '—') },
]

// Fixed heights so the pinned label column lines up cell-for-cell with the
// values beside it. Up to 3 children the value columns flex to fill the width
// (no awkward sideways scroll); beyond that they take a fixed width and scroll.
const HEAD_H = 84
const SEC_H = 36
const ROW_H = 48
const LABEL_W = 112
const CELL_W = 96
const FIT_CHILDREN = 3

interface RenderRow {
  label: string
  icon: IconName
  values: string[] // one per child, in display order
  strong?: boolean
  muted?: boolean // growth facts read quieter than the nutrition targets
  alt: boolean // zebra striping
}

type RenderItem =
  | { kind: 'section'; title: string; icon: IconName }
  | ({ kind: 'row' } & RenderRow)

function shortAge(birthDate: string): string {
  const m = ageInMonths(birthDate)
  if (m < 12) return `${m}mo`
  return `${Math.floor(m / 12)}y`
}

export default function CompareScreen() {
  const router = useRouter()
  const [children, setChildren] = useState<Child[]>([])
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg')
  const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm')
  const [todayById, setTodayById] = useState<Map<string, { calories: number; water: number }>>(new Map())
  const [excluded, setExcluded] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getSettings().then((s) => {
      setWeightUnit(s.weightUnit)
      setHeightUnit(s.heightUnit)
    })
    ;(async () => {
      const data = await getChildren()
      // Order kids → adults → seniors (like the home screen), then by age.
      const stage = (bd: string) => {
        const m = ageInMonths(bd)
        return m < 216 ? 0 : m < 780 ? 1 : 2
      }
      const sorted = [...data].sort(
        (a, b) => stage(a.birth_date) - stage(b.birth_date) || a.birth_date.localeCompare(b.birth_date)
      )
      setChildren(sorted)
      setLoading(false)
      // Today's logged actuals (calories + water) per child.
      const allFoods = [...FOODS, ...(await getCustomFoods())]
      const m = new Map<string, { calories: number; water: number }>()
      await Promise.all(
        sorted.map(async (c) => {
          const [entries, water] = await Promise.all([getIntake(c.id), getWaterCups(c.id)])
          m.set(c.id, { calories: Math.round(sumIntake(entries, allFoods).calories), water })
        })
      )
      setTodayById(m)
    })()
  }, [])

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  if (children.length === 0) {
    return (
      <View style={styles.center}>
        <View style={styles.emptyDisc}>
          <Ionicons name="people-outline" size={26} color={colors.accent} />
        </View>
        <Text style={styles.emptyTitle}>Nothing to compare yet</Text>
        <Pressable
          style={styles.emptyCta}
          onPress={() => router.push('/add-child')}
          accessibilityRole="button"
          accessibilityLabel="Add a profile"
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.emptyCtaText}>Add a profile</Text>
        </Pressable>
      </View>
    )
  }

  // The profiles actually in the comparison (the selector can exclude some).
  // Never let it fall to empty.
  const picked = children.filter((c) => !excluded.has(c.id))
  const shown = picked.length > 0 ? picked : children

  const needs = shown.map((c) =>
    getNutritionNeeds(c.birth_date, c.weight_kg, c.sex, c.activity_level)
  )
  const allKids = shown.every((c) => ageInMonths(c.birth_date) < 216)

  // A few children fill the width; many scroll sideways at a fixed width.
  const scroll = shown.length > FIT_CHILDREN
  const cellStyle = scroll ? { width: CELL_W } : styles.cellFlex

  // Build the flat render list (section headers + zebra-striped data rows) once,
  // so the pinned labels and the values iterate it identically.
  const growthRows: Omit<RenderRow, 'alt'>[] = [
    {
      label: 'Weight',
      icon: 'speedometer-outline',
      values: shown.map((c) => formatWeight(c.weight_kg, weightUnit)),
      muted: true,
    },
    {
      label: 'Height',
      icon: 'resize-outline',
      values: shown.map((c) => (c.height_cm ? formatHeight(c.height_cm, heightUnit) : '—')),
      muted: true,
    },
    {
      label: 'BMI',
      icon: 'body-outline',
      values: shown.map((c) => (c.height_cm ? bmi(c.weight_kg, c.height_cm).toFixed(1) : '—')),
      muted: true,
    },
    {
      label: 'Weight %ile',
      icon: 'stats-chart-outline',
      values: shown.map((c) => {
        const p = weightForAgePercentile(ageInMonths(c.birth_date), c.sex, c.weight_kg)
        return p != null ? `${ordinal(p)} pct` : '—'
      }),
      muted: true,
    },
  ]
  const toRows = (defs: MetricRow[]): Omit<RenderRow, 'alt'>[] =>
    defs.map((r) => ({ label: r.label, icon: r.icon, values: needs.map(r.get), strong: r.strong }))

  // Today's logged actuals (live data, not targets).
  const todayRows: Omit<RenderRow, 'alt'>[] = [
    {
      label: 'Calories',
      icon: 'flame-outline',
      values: shown.map((c) => `${todayById.get(c.id)?.calories ?? 0}`),
      muted: true,
    },
    {
      label: 'Water',
      icon: 'water-outline',
      values: shown.map((c) => `${todayById.get(c.id)?.water ?? 0} cups`),
      muted: true,
    },
  ]

  const sections: { title: string; icon: IconName; rows: Omit<RenderRow, 'alt'>[] }[] = [
    { title: 'Logged today', icon: 'today-outline', rows: todayRows },
    { title: 'Growth', icon: 'trending-up-outline', rows: growthRows },
    { title: 'Daily targets', icon: 'restaurant-outline', rows: toRows(NUTRITION_ROWS) },
    { title: 'Daily limits', icon: 'shield-checkmark-outline', rows: toRows(LIMIT_ROWS) },
  ]

  // At-a-glance: who leads on a few key rows (only with ≥2 shown).
  const lead = (values: string[]) => {
    const { high } = rowStats(values, true)
    return high >= 0 ? shown[high].name : null
  }
  const summary: { label: string; name: string }[] = []
  if (shown.length >= 2) {
    const cals = lead(needs.map((n) => `${n.calories}`))
    if (cals) summary.push({ label: 'most calories', name: cals })
    const tall = lead(shown.map((c) => (c.height_cm ? `${c.height_cm}` : '—')))
    if (tall) summary.push({ label: 'tallest', name: tall })
    const prot = lead(needs.map((n) => `${n.protein}`))
    if (prot) summary.push({ label: 'most protein', name: prot })
  }

  // Toggle a profile in/out of the comparison, but never remove the last one.
  function toggleProfile(id: string) {
    setExcluded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        if (children.filter((c) => !next.has(c.id) && c.id !== id).length === 0) return prev
        next.add(id)
      }
      return next
    })
  }

  // A plain-text version of the table for the share sheet.
  async function shareComparison() {
    const lines = [`GrowWell — ${shown.map((c) => c.name).join(' · ')}`, '']
    for (const s of sections) {
      lines.push(s.title.toUpperCase())
      for (const r of s.rows) lines.push(`  ${r.label}: ${r.values.join('  |  ')}`)
      lines.push('')
    }
    try {
      await Share.share({ message: lines.join('\n').trim() })
    } catch {
      // dismissed — no-op
    }
  }

  const items: RenderItem[] = []
  let dataIdx = 0
  for (const s of sections) {
    items.push({ kind: 'section', title: s.title, icon: s.icon })
    for (const r of s.rows) {
      items.push({ kind: 'row', ...r, alt: dataIdx % 2 === 1 })
      dataIdx++
    }
  }

  const valuesContent = (
    <View style={scroll ? undefined : styles.valuesFill}>
      {/* Header — each child as a coloured identity */}
      <View style={[styles.headRow, { height: HEAD_H }]}>
        {shown.map((c) => {
          const av = avatarColors(c.name)
          return (
            <Pressable
              key={c.id}
              style={[styles.headCell, cellStyle]}
              onPress={() => router.push(`/nutrition/${c.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`Open ${c.name}'s nutrition targets`}
            >
              <View style={[styles.headAvatar, { backgroundColor: av.bg, borderColor: av.fg }]}>
                <Text style={[styles.headAvatarText, { color: av.fg }]}>
                  {c.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.headName} numberOfLines={1}>
                {c.name}
              </Text>
              <Text style={styles.headAge}>{shortAge(c.birth_date)}</Text>
            </Pressable>
          )
        })}
      </View>

      {items.map((it, i) =>
        it.kind === 'section' ? (
          <View key={`ss-${i}`} style={[styles.secSpacer, { height: SEC_H }]} />
        ) : (
          (() => {
            const rs = rowStats(it.values, shown.length >= 2)
            return (
              <View key={`v-${i}`} style={[styles.valueRow, { height: ROW_H }, it.alt && styles.rowAlt]}>
                {it.values.map((v, ci) => {
                  const high = ci === rs.high
                  const low = ci === rs.low
                  const frac = rs.fractions[ci]
                  return (
                    <View key={ci} style={[styles.valueCell, cellStyle]}>
                      <Text
                        style={[
                          styles.valueText,
                          it.strong && styles.valueStrong,
                          it.muted && styles.valueMuted,
                          high && styles.valueHigh,
                          low && styles.valueLow,
                        ]}
                      >
                        {v}
                      </Text>
                      {shown.length >= 2 && frac > 0 && (
                        <View style={styles.cellTrack}>
                          <View
                            style={[
                              styles.cellFill,
                              { width: `${Math.round(frac * 100)}%` },
                              high && styles.cellFillHigh,
                              low && styles.cellFillLow,
                            ]}
                          />
                        </View>
                      )}
                    </View>
                  )
                })}
              </View>
            )
          })()
        )
      )}
    </View>
  )

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.intro}>
        {children.length === 1
          ? `${children[0].name}'s daily targets.`
          : `Daily targets for ${shown.length} ${allKids ? 'children' : 'profiles'}, side by side.`}
      </Text>

      {children.length === 1 && (
        <Pressable
          style={styles.addHint}
          onPress={() => router.push('/add-child')}
          accessibilityRole="button"
          accessibilityLabel="Add another profile to compare"
        >
          <View style={styles.addHintIcon}>
            <Ionicons name="people-outline" size={16} color={colors.accent} />
          </View>
          <Text style={styles.addHintText}>Add another profile to compare them side by side.</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.primary} />
        </Pressable>
      )}

      {children.length >= 2 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.selectorRow}
          style={styles.selectorScroll}
        >
          {children.map((c) => {
            const on = !excluded.has(c.id)
            const av = avatarColors(c.name)
            return (
              <Pressable
                key={c.id}
                style={[styles.selChip, on && { borderColor: av.fg }, !on && styles.selChipOff]}
                onPress={() => toggleProfile(c.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${on ? 'Hide' : 'Show'} ${c.name} in the comparison`}
              >
                <View style={[styles.selDot, { backgroundColor: on ? av.fg : colors.textFaint }]} />
                <Text style={[styles.selName, !on && styles.selNameOff]}>{c.name}</Text>
              </Pressable>
            )
          })}
        </ScrollView>
      )}

      {summary.length > 0 && (
        <View style={styles.summary}>
          {summary.map((s) => (
            <Text key={s.label} style={styles.summaryItem}>
              <Text style={styles.summaryName}>{s.name}</Text> {s.label}
            </Text>
          ))}
        </View>
      )}

      <View style={styles.card}>
        <View style={styles.grid}>
          {/* Pinned label column */}
          <View style={styles.labelCol}>
            <View style={[styles.corner, { height: HEAD_H }]} />
            {items.map((it, i) =>
              it.kind === 'section' ? (
                <View key={`s-${i}`} style={[styles.secCell, { height: SEC_H }]}>
                  <Ionicons name={it.icon} size={13} color={colors.accent} />
                  <Text style={styles.secText}>{it.title}</Text>
                </View>
              ) : (
                <View
                  key={`l-${i}`}
                  style={[styles.labelCell, { height: ROW_H }, it.alt && styles.rowAlt]}
                >
                  <Ionicons name={it.icon} size={15} color={colors.textMuted} />
                  <Text style={styles.labelText} numberOfLines={1}>
                    {it.label}
                  </Text>
                </View>
              )
            )}
          </View>

          {/* Values — flex to fill for a few children, scroll for many */}
          {scroll ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {valuesContent}
            </ScrollView>
          ) : (
            <View style={styles.valuesFill}>{valuesContent}</View>
          )}
        </View>
      </View>

      {shown.length >= 2 && (
        <Pressable
          style={styles.shareBtn}
          onPress={shareComparison}
          accessibilityRole="button"
          accessibilityLabel="Share this comparison"
        >
          <Ionicons name="share-outline" size={16} color={colors.primary} />
          <Text style={styles.shareBtnText}>Share comparison</Text>
        </Pressable>
      )}

      {shown.length >= 2 && (
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.accent }]} />
            <Text style={styles.legendText}>highest in row</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.pop }]} />
            <Text style={styles.legendText}>lowest in row</Text>
          </View>
        </View>
      )}

      <Text style={styles.disclaimer}>
        Differences reflect each {allKids ? "child's" : "profile's"} age, sex, weight, and activity
        level. These are population estimates for general guidance — always consult a paediatrician
        for personalised advice.
      </Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 48 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  intro: { fontSize: 15, color: colors.textMuted, marginBottom: 16 },
  emptyDisc: {
    width: 88,
    height: 88,
    borderRadius: radius.pill,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 18 },
  emptyCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.pop,
    borderRadius: radius.pill,
    paddingVertical: 13,
    paddingHorizontal: 22,
  },
  emptyCtaText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  addHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primarySofter,
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  addHintIcon: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addHintText: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 19 },
  selectorScroll: { marginHorizontal: -20, marginBottom: 14 },
  selectorRow: { paddingHorizontal: 20, gap: 8 },
  selChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  selChipOff: { opacity: 0.5 },
  selDot: { width: 9, height: 9, borderRadius: radius.pill },
  selName: { fontSize: 13, fontWeight: '700', color: colors.text },
  selNameOff: { color: colors.textMuted },
  summary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    backgroundColor: colors.primarySofter,
    borderRadius: radius.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  summaryItem: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  summaryName: { color: colors.text, fontWeight: '800' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 10,
    ...shadow,
  },
  grid: { flexDirection: 'row' },
  labelCol: {
    width: LABEL_W,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  valuesFill: { flex: 1 },
  cellFlex: { flex: 1 },
  corner: { justifyContent: 'flex-end' },
  secCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 6,
    paddingTop: 10,
  },
  secText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  secSpacer: {},
  labelCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 6,
    borderTopLeftRadius: radius.sm,
    borderBottomLeftRadius: radius.sm,
  },
  labelText: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.text },
  rowAlt: { backgroundColor: colors.primarySofter },
  headRow: { flexDirection: 'row', alignItems: 'flex-end' },
  headCell: { alignItems: 'center', gap: 3, paddingBottom: 4 },
  headAvatar: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headAvatarText: { fontSize: 17, fontWeight: '800' },
  headName: { fontSize: 14, fontWeight: '700', color: colors.text },
  headAge: { fontSize: 12, color: colors.textMuted, marginTop: -2 },
  valueRow: { flexDirection: 'row', alignItems: 'center' },
  valueCell: { alignItems: 'center', justifyContent: 'center' },
  // A thin bar under each value sized to its share of the row's max, so magnitude
  // reads visually. Colour is neutral except the row's high/low.
  cellTrack: {
    width: '60%',
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginTop: 5,
    overflow: 'hidden',
  },
  cellFill: { height: 3, borderRadius: 2, backgroundColor: colors.textFaint },
  cellFillHigh: { backgroundColor: colors.accent },
  cellFillLow: { backgroundColor: colors.pop },
  valueText: { fontSize: 15, fontWeight: '700', color: colors.primary, fontVariant: ['tabular-nums'] },
  valueStrong: { fontSize: 17, fontWeight: '900' },
  valueMuted: { fontSize: 14, fontWeight: '600', color: colors.textMuted },
  // The highest / lowest cell in a row get a soft tinted chip so the standout
  // reads instantly. Colour marks position only — not "good" or "bad".
  valueHigh: {
    color: colors.accent,
    backgroundColor: colors.successSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  valueLow: {
    color: colors.pop,
    backgroundColor: colors.popSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
    paddingVertical: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  shareBtnText: { fontSize: 14, fontWeight: '700', color: colors.primary },
  legend: { flexDirection: 'row', gap: 16, marginTop: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 9, height: 9, borderRadius: radius.pill },
  legendText: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  disclaimer: {
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    fontStyle: 'italic',
    marginTop: 14,
  },
})
