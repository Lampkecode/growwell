import { StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { WeeklySummary } from '../lib/weeklyIntake'
import { colors, radius, shadow } from '../lib/theme'

// Height of the bar area in px.
const H = 60

interface Props {
  summary: WeeklySummary
  target: number
}

// A 7-bar week of calories with the daily average — so the parent reads the
// trend across days rather than judging any single day.
export default function WeeklyCalories({ summary, target }: Props) {
  const max = Math.max(target, ...summary.days.map((d) => d.calories), 1)

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={styles.iconChip}>
          <Ionicons name="stats-chart" size={15} color={colors.accent} />
        </View>
        <Text style={styles.title}>This week</Text>
        <Text style={styles.avg}>{summary.avgCalories.toLocaleString()} avg kcal/day</Text>
      </View>

      <View
        style={styles.chart}
        accessible
        accessibilityLabel={`Calories by day this week. ${summary.loggedDays} of 7 days logged, averaging ${summary.avgCalories.toLocaleString()} kilocalories per day.`}
      >
        {summary.days.map((d) => {
          const h = d.logged ? Math.max(6, Math.round((d.calories / max) * H)) : 3
          const over = target > 0 && d.calories > target
          return (
            <View key={d.date} style={styles.col}>
              <View style={styles.barArea}>
                <View
                  style={[
                    styles.bar,
                    { height: h },
                    !d.logged ? styles.barEmpty : over ? styles.barOver : styles.barOn,
                    d.isToday && d.logged && styles.barToday,
                  ]}
                />
              </View>
              <Text style={[styles.day, d.isToday && styles.dayToday]}>{d.weekday}</Text>
            </View>
          )
        })}
      </View>

      <Text style={styles.foot}>
        {summary.loggedDays}/7 days logged
        {target > 0 ? ` · aim ~${target.toLocaleString()} kcal/day` : ''}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  iconChip: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text },
  avg: { fontSize: 13, fontWeight: '700', color: colors.textMuted },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: H,
  },
  col: { flex: 1, alignItems: 'center', gap: 6 },
  barArea: { height: H, width: 16, justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: radius.pill },
  barOn: { backgroundColor: colors.accent },
  barOver: { backgroundColor: colors.pop },
  barEmpty: { backgroundColor: colors.surfaceAlt },
  barToday: {
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 6,
    elevation: 4,
  },
  day: { fontSize: 11, color: colors.textFaint, fontWeight: '600' },
  dayToday: { color: colors.accent, fontWeight: '800' },
  foot: { fontSize: 12, color: colors.textMuted, marginTop: 12 },
})
