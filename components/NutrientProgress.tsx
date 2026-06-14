import { StyleSheet, Text, View } from 'react-native'
import { ProgressRow } from '../lib/intakeTotals'
import { colors } from '../lib/theme'

interface Props {
  rows: ProgressRow[]
}

export default function NutrientProgress({ rows }: Props) {
  return (
    <View>
      {rows.map((r) => (
        <View key={r.label} style={styles.row}>
          <View style={styles.head}>
            <Text style={styles.label}>{r.label}</Text>
            <Text style={styles.amount}>
              {r.total} / {r.target} {r.unit}
            </Text>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${r.pct}%` },
                r.pct >= 100 && styles.fillFull,
              ]}
            />
          </View>
        </View>
      ))}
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
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primarySofter,
    overflow: 'hidden',
  },
  fill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  fillFull: { backgroundColor: colors.primary },
})
