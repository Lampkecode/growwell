import { StyleSheet, Text, View } from 'react-native'
import { NutritionNeeds } from '../types'

interface Row {
  label: string
  value: string
  unit: string
  note?: string
}

function buildRows(n: NutritionNeeds): Row[] {
  return [
    { label: 'Calories', value: String(n.calories), unit: 'kcal/day' },
    { label: 'Protein', value: String(n.protein), unit: 'g/day' },
    {
      label: 'Fat',
      value: n.fatMin === n.fatMax ? String(n.fatMin) : `${n.fatMin}–${n.fatMax}`,
      unit: 'g/day',
      note: n.fatMin === n.fatMax ? undefined : 'healthy range',
    },
    { label: 'Carbohydrates', value: String(n.carbs), unit: 'g/day' },
    { label: 'Calcium', value: String(n.calcium), unit: 'mg/day' },
    { label: 'Iron', value: String(n.iron), unit: 'mg/day' },
    { label: 'Vitamin D', value: String(n.vitaminD), unit: 'IU/day' },
    ...(n.fiber != null
      ? [{ label: 'Fiber', value: String(n.fiber), unit: 'g/day' }]
      : []),
  ]
}

interface Props {
  needs: NutritionNeeds
}

export default function NutritionPanel({ needs }: Props) {
  const rows = buildRows(needs)

  return (
    <View style={styles.container}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>Age group: {needs.ageGroup}</Text>
      </View>
      {rows.map((row) => (
        <View key={row.label} style={styles.row}>
          <View style={styles.rowLeft}>
            <Text style={styles.label}>{row.label}</Text>
            {row.note && <Text style={styles.note}>{row.note}</Text>}
          </View>
          <View style={styles.rowRight}>
            <Text style={styles.value}>{row.value}</Text>
            <Text style={styles.unit}>{row.unit}</Text>
          </View>
        </View>
      ))}
      <Text style={styles.disclaimer}>
        Based on the National Academies Dietary Reference Intakes and the
        Dietary Guidelines for Americans. Estimates — consult a paediatrician
        for personalised advice.
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  badge: {
    backgroundColor: '#D8F3DC',
    borderRadius: 20,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 16,
  },
  badgeText: {
    color: '#2D6A4F',
    fontSize: 13,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4F2',
  },
  rowLeft: {
    flex: 1,
  },
  label: {
    fontSize: 15,
    color: '#1B2A24',
    fontWeight: '500',
  },
  note: {
    fontSize: 12,
    color: '#5A7368',
    marginTop: 1,
  },
  rowRight: {
    alignItems: 'flex-end',
  },
  value: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D6A4F',
  },
  unit: {
    fontSize: 12,
    color: '#5A7368',
    marginTop: 1,
  },
  disclaimer: {
    marginTop: 14,
    fontSize: 12,
    color: '#8AA89E',
    lineHeight: 17,
    fontStyle: 'italic',
  },
})
