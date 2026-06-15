import { StyleSheet, Text, View } from 'react-native'
import { ProgressRow } from '../lib/intakeTotals'
import { colors } from '../lib/theme'

interface Props {
  rows: ProgressRow[]
}

export default function NutrientProgress({ rows }: Props) {
  return (
    <View>
      {rows.map((r) => {
        const over = r.pct >= 100
        return (
          <View key={r.label} style={styles.row}>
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
                  { width: `${Math.min(r.pct, 100)}%` },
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
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primarySoft,
    overflow: 'hidden',
  },
  trackOver: { backgroundColor: colors.popSoft },
  fill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  fillOver: { backgroundColor: colors.pop },
})
