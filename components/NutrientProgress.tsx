import { StyleSheet, Text, View } from 'react-native'
import { ProgressRow } from '../lib/intakeTotals'
import { colors, radius } from '../lib/theme'

interface Props {
  rows: ProgressRow[]
}

export default function NutrientProgress({ rows }: Props) {
  return (
    <View>
      {rows.map((r) => {
        const over = r.pct >= 100
        return (
          <View
            key={r.label}
            style={styles.row}
            accessible
            accessibilityLabel={`${r.label}: ${r.total} of ${r.target} ${r.unit}${over ? ', over target' : ''}`}
          >
            <View style={styles.head}>
              <Text style={styles.label}>{r.label}</Text>
              <Text style={[styles.amount, over && styles.amountOver]}>
                {r.total} / {r.target} {r.unit}
              </Text>
            </View>
            <View style={[styles.track, over && styles.trackOver]}>
              <View
                style={[
                  styles.fill,
                  { width: `${Math.max(2, Math.min(r.pct, 100))}%` },
                  over && styles.fillOver,
                ]}
              />
            </View>
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { marginBottom: 12 },
  head: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  label: { fontSize: 14, fontWeight: '600', color: colors.text },
  amount: { fontSize: 12, color: colors.textMuted },
  amountOver: { color: colors.pop, fontWeight: '700' },
  track: {
    height: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  trackOver: { backgroundColor: colors.popSoft },
  // Pill fill with a soft same-hue glow at its head — matches the WaterTracker.
  fill: {
    height: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 5,
    elevation: 3,
  },
  fillOver: { backgroundColor: colors.pop, shadowColor: colors.pop },
})
