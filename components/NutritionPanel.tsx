import { StyleSheet, Text, View } from 'react-native'
import { NutritionNeeds } from '../types'
import { colors, shadow } from '../lib/theme'

interface Row {
  icon: string
  label: string
  value: string
  unit: string
  note?: string
}

interface Section {
  title: string
  rows: Row[]
}

function buildSections(n: NutritionNeeds): Section[] {
  const energy: Row[] = [
    { icon: '🔥', label: 'Calories', value: String(n.calories), unit: 'kcal/day' },
    { icon: '🥩', label: 'Protein', value: String(n.protein), unit: 'g/day' },
    {
      icon: '🥑',
      label: 'Fat',
      value: n.fatMin === n.fatMax ? String(n.fatMin) : `${n.fatMin}–${n.fatMax}`,
      unit: 'g/day',
      note: n.fatMin === n.fatMax ? undefined : 'healthy range',
    },
    { icon: '🍞', label: 'Carbohydrates', value: String(n.carbs), unit: 'g/day' },
    ...(n.fiber != null
      ? [{ icon: '🌾', label: 'Fiber', value: String(n.fiber), unit: 'g/day' }]
      : []),
    {
      icon: '💧',
      label: 'Water',
      value: n.water.toFixed(1),
      unit: 'L/day',
      note: 'total, incl. from food',
    },
  ]

  const micros: Row[] = [
    { icon: '🦴', label: 'Calcium', value: String(n.calcium), unit: 'mg/day' },
    { icon: '🩸', label: 'Iron', value: String(n.iron), unit: 'mg/day' },
    { icon: '☀️', label: 'Vitamin D', value: String(n.vitaminD), unit: 'IU/day' },
  ]

  const limits: Row[] = [
    {
      icon: '🧈',
      label: 'Saturated fat',
      value: n.saturatedFatMax != null ? `< ${n.saturatedFatMax}` : 'minimise',
      unit: n.saturatedFatMax != null ? 'g/day' : '',
    },
    {
      icon: '🍬',
      label: 'Added sugars',
      value: n.addedSugarMax != null ? `< ${n.addedSugarMax}` : 'avoid',
      unit: n.addedSugarMax != null ? 'g/day' : 'under age 2',
    },
    ...(n.sodiumLimit != null
      ? [
          {
            icon: '🧂',
            label: 'Sodium',
            value: `< ${n.sodiumLimit}`,
            unit: 'mg/day',
          },
        ]
      : []),
  ]

  return [
    { title: 'Energy & macronutrients', rows: energy },
    { title: 'Key vitamins & minerals', rows: micros },
    { title: 'Daily limits', rows: limits },
  ]
}

interface Props {
  needs: NutritionNeeds
}

export default function NutritionPanel({ needs }: Props) {
  const sections = buildSections(needs)

  return (
    <View>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>Age group: {needs.ageGroup}</Text>
      </View>

      {sections.map((section) => (
        <View key={section.title} style={styles.card}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          {section.rows.map((row, i) => (
            <View
              key={row.label}
              style={[styles.row, i === section.rows.length - 1 && styles.rowLast]}
            >
              <Text style={styles.icon}>{row.icon}</Text>
              <View style={styles.rowLeft}>
                <Text style={styles.label}>{row.label}</Text>
                {row.note && <Text style={styles.note}>{row.note}</Text>}
              </View>
              <View style={styles.rowRight}>
                <Text style={styles.value}>{row.value}</Text>
                {!!row.unit && <Text style={styles.unit}>{row.unit}</Text>}
              </View>
            </View>
          ))}
        </View>
      ))}

      <Text style={styles.disclaimer}>
        Based on the National Academies Dietary Reference Intakes and the
        Dietary Guidelines for Americans. These are general estimates — always
        consult a paediatrician for personalised advice.
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: colors.primarySoft,
    borderRadius: 20,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 14,
  },
  badgeText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    ...shadow,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4F2',
  },
  rowLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  icon: {
    fontSize: 20,
    width: 30,
  },
  rowLeft: {
    flex: 1,
  },
  label: {
    fontSize: 15,
    color: colors.text,
    fontWeight: '500',
  },
  note: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 1,
  },
  rowRight: {
    alignItems: 'flex-end',
  },
  value: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  unit: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 1,
  },
  disclaimer: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    fontStyle: 'italic',
  },
})
