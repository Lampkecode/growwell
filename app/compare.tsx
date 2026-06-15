import { useEffect, useState } from 'react'
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native'
import { getChildren } from '../lib/storage'
import { getNutritionNeeds, ageInMonths } from '../lib/nutrition'
import { getSettings, WeightUnit } from '../lib/settings'
import { formatWeight } from '../lib/utils'
import { weightForAgePercentile, ordinal } from '../lib/growthStandards'
import { Child, NutritionNeeds } from '../types'
import { colors, shadow, chartPalette } from '../lib/theme'

interface Row {
  label: string
  get: (n: NutritionNeeds) => string
}

const ROWS: Row[] = [
  { label: 'Calories', get: (n) => `${n.calories}` },
  { label: 'Protein', get: (n) => `${n.protein} g` },
  { label: 'Iron', get: (n) => `${n.iron} mg` },
  { label: 'Calcium', get: (n) => `${n.calcium} mg` },
  { label: 'Vitamin D', get: (n) => `${n.vitaminD} IU` },
  { label: 'Fiber', get: (n) => (n.fiber != null ? `${n.fiber} g` : '—') },
  { label: 'Water', get: (n) => `${n.water.toFixed(1)} L` },
]

function shortAge(birthDate: string): string {
  const m = ageInMonths(birthDate)
  if (m < 12) return `${m}mo`
  return `${Math.floor(m / 12)}y`
}

export default function CompareScreen() {
  const [children, setChildren] = useState<Child[]>([])
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getSettings().then((s) => setWeightUnit(s.weightUnit))
    getChildren().then((data) => {
      setChildren(
        [...data].sort((a, b) => a.birth_date.localeCompare(b.birth_date))
      )
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  const needs = children.map((c) =>
    getNutritionNeeds(c.birth_date, c.weight_kg, c.sex, c.activity_level)
  )

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.intro}>Daily targets side by side.</Text>

      <View style={styles.card}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View>
            {/* Header row */}
            <View style={styles.row}>
              <View style={styles.labelCell} />
              {children.map((c, i) => (
                <View key={c.id} style={styles.headCell}>
                  <Text style={styles.headName} numberOfLines={1}>
                    {c.name}
                  </Text>
                  <Text style={styles.headAge}>{shortAge(c.birth_date)}</Text>
                  <View
                    style={[
                      styles.headAccent,
                      { backgroundColor: chartPalette[i % chartPalette.length] },
                    ]}
                  />
                </View>
              ))}
            </View>

            {/* Weight row (from the profile, in the preferred unit) */}
            <View style={styles.row}>
              <View style={styles.labelCell}>
                <Text style={styles.labelText}>Weight</Text>
              </View>
              {children.map((c) => (
                <View key={c.id} style={styles.valueCell}>
                  <Text style={styles.valueMuted}>
                    {formatWeight(c.weight_kg, weightUnit)}
                  </Text>
                </View>
              ))}
            </View>

            {/* Weight-for-age percentile, for growth context across siblings */}
            <View style={styles.row}>
              <View style={styles.labelCell}>
                <Text style={styles.labelText}>Weight %ile</Text>
              </View>
              {children.map((c) => {
                const p = weightForAgePercentile(ageInMonths(c.birth_date), c.sex, c.weight_kg)
                return (
                  <View key={c.id} style={styles.valueCell}>
                    <Text style={styles.valueMuted}>{p != null ? `${ordinal(p)} pct` : '—'}</Text>
                  </View>
                )
              })}
            </View>

            {ROWS.map((r, ri) => (
              <View
                key={r.label}
                style={[styles.row, ri === ROWS.length - 1 && styles.rowLast]}
              >
                <View style={styles.labelCell}>
                  <Text style={styles.labelText}>{r.label}</Text>
                </View>
                {needs.map((n, i) => (
                  <View key={children[i].id} style={styles.valueCell}>
                    <Text style={styles.valueText}>{r.get(n)}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      <Text style={styles.disclaimer}>
        Differences reflect each child's age, sex, weight, and activity level.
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 12,
    ...shadow,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0 },
  labelCell: { width: 96, paddingVertical: 12, justifyContent: 'center' },
  labelText: { fontSize: 14, fontWeight: '600', color: colors.textMuted },
  headCell: { width: 90, paddingVertical: 12, alignItems: 'center' },
  headName: { fontSize: 14, fontWeight: '700', color: colors.text },
  headAge: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  headAccent: { height: 3, width: 22, borderRadius: 2, marginTop: 6 },
  valueCell: { width: 90, paddingVertical: 12, alignItems: 'center' },
  valueText: { fontSize: 15, fontWeight: '700', color: colors.primary },
  valueMuted: { fontSize: 14, fontWeight: '600', color: colors.textMuted },
  disclaimer: {
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    fontStyle: 'italic',
    marginTop: 14,
  },
})
