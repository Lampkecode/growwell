import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { Measurement } from '../types'
import { colors } from '../lib/theme'
import { kgToLbs } from '../lib/utils'
import { WeightUnit } from '../lib/settings'

interface Props {
  measurements: Measurement[] // assumed sorted ascending by date
  weightUnit?: WeightUnit
}

const MAX_BAR = 120
const MIN_BAR = 18

function shortDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function GrowthChart({ measurements, weightUnit = 'kg' }: Props) {
  if (measurements.length === 0) return null

  const display = (kg: number) => (weightUnit === 'lbs' ? kgToLbs(kg) : kg)

  const weights = measurements.map((m) => m.weight_kg)
  const min = Math.min(...weights)
  const max = Math.max(...weights)
  const range = max - min

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {measurements.map((m, i) => {
        const height = range > 0 ? MIN_BAR + ((m.weight_kg - min) / range) * (MAX_BAR - MIN_BAR) : MAX_BAR * 0.6
        return (
          <View key={`${m.date}-${i}`} style={styles.col}>
            <Text style={styles.value}>{display(m.weight_kg)}</Text>
            <View style={[styles.bar, { height }]} />
            <Text style={styles.date}>{shortDate(m.date)}</Text>
          </View>
        )
      })}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingVertical: 8,
    gap: 14,
  },
  col: {
    alignItems: 'center',
    width: 44,
  },
  value: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  bar: {
    width: 26,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    backgroundColor: colors.accent,
  },
  date: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 6,
  },
})
