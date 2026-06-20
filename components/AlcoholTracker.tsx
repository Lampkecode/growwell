import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import {
  getDrinks,
  addDrink,
  removeDrink,
  totalDrinks,
  moderateWeekly,
  DrinkCounts,
  DrinkType,
} from '../lib/alcohol'
import { Sex } from '../types'
import { colors, radius, shadow } from '../lib/theme'

interface Props {
  childId: string
  sex: Sex
}

const ROWS: { type: DrinkType; emoji: string; label: string; serving: string }[] = [
  { type: 'beer', emoji: '🍺', label: 'Beer', serving: '12 oz' },
  { type: 'wine', emoji: '🍷', label: 'Wine', serving: '5 oz' },
  { type: 'liquor', emoji: '🥃', label: 'Liquor', serving: '1.5 oz' },
]

// A weekly standard-drink counter for adult profiles. Awareness, not advice — the
// reference shown is the Dietary Guidelines' *moderate* range, and the card says
// plainly that less is better and none is safest.
export default function AlcoholTracker({ childId, sex }: Props) {
  const [counts, setCounts] = useState<DrinkCounts>({ beer: 0, wine: 0, liquor: 0 })

  useEffect(() => {
    getDrinks(childId).then(setCounts)
  }, [childId])

  const total = totalDrinks(counts)
  const limit = moderateWeekly(sex)
  const over = total > limit
  const pct = limit > 0 ? Math.min(100, Math.round((total / limit) * 100)) : 0

  function onAdd(type: DrinkType) {
    addDrink(childId, type).then(setCounts)
  }
  function onRemove(type: DrinkType) {
    removeDrink(childId, type).then(setCounts)
  }

  return (
    <View style={styles.card}>
      <View style={styles.headRow}>
        <Text style={styles.title}>🍷 Drinks this week</Text>
        <Text style={[styles.count, over && styles.countOver]}>
          {total}
          <Text style={styles.countMuted}> / {limit}</Text>
        </Text>
      </View>

      <View style={[styles.track, over && styles.trackOver]}>
        <View style={[styles.fill, { width: `${pct}%` }, over && styles.fillOver]} />
      </View>

      <Text style={styles.sub}>
        A standard drink ≈ 12 oz beer, 5 oz wine, or 1.5 oz spirits. Resets every Monday.
      </Text>

      <View style={styles.rows}>
        {ROWS.map((r) => (
          <View key={r.type} style={styles.row}>
            <Text style={styles.rowEmoji}>{r.emoji}</Text>
            <View style={styles.rowLabelWrap}>
              <Text style={styles.rowLabel}>{r.label}</Text>
              <Text style={styles.rowServing}>{r.serving}</Text>
            </View>
            <Pressable
              style={styles.stepBtn}
              onPress={() => onRemove(r.type)}
              accessibilityRole="button"
              accessibilityLabel={`Remove a ${r.label.toLowerCase()}`}
            >
              <Text style={styles.stepText}>−</Text>
            </Pressable>
            <Text style={styles.rowCount}>{counts[r.type]}</Text>
            <Pressable
              style={[styles.stepBtn, styles.stepAdd]}
              onPress={() => onAdd(r.type)}
              accessibilityRole="button"
              accessibilityLabel={`Add a ${r.label.toLowerCase()}`}
            >
              <Text style={[styles.stepText, styles.stepAddText]}>＋</Text>
            </Pressable>
          </View>
        ))}
      </View>

      {over ? (
        <View style={styles.overBadge}>
          <Ionicons name="information-circle-outline" size={14} color={colors.pop} />
          <Text style={styles.overText}>Above the moderate range this week</Text>
        </View>
      ) : null}

      <Text style={styles.note}>
        Guidelines call moderate up to {sex === 'male' ? '2' : '1'} a day — less is better, and not
        drinking is the safest choice. Not medical advice.
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    marginBottom: 24,
    ...shadow,
  },
  headRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 15, fontWeight: '700', color: colors.text },
  count: { fontSize: 17, fontWeight: '800', color: colors.text },
  countMuted: { fontSize: 15, fontWeight: '700', color: colors.textMuted },
  countOver: { color: colors.pop },
  track: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.warnSoft,
    overflow: 'hidden',
  },
  trackOver: { backgroundColor: colors.popSoft },
  fill: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.warn,
    shadowColor: colors.warn,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 3,
  },
  fillOver: { backgroundColor: colors.pop, shadowColor: colors.pop },
  sub: { fontSize: 12, color: colors.textMuted, marginTop: 8, marginBottom: 12 },
  rows: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowEmoji: { fontSize: 20 },
  rowLabelWrap: { flex: 1 },
  rowLabel: { fontSize: 15, fontWeight: '600', color: colors.text },
  rowServing: { fontSize: 11, color: colors.textFaint, marginTop: 1 },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepAdd: { backgroundColor: colors.primary, borderColor: colors.primary },
  stepText: { fontSize: 18, fontWeight: '800', color: colors.textMuted },
  stepAddText: { color: '#FFFFFF' },
  rowCount: { minWidth: 24, textAlign: 'center', fontSize: 16, fontWeight: '800', color: colors.text },
  overBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginTop: 14,
    backgroundColor: colors.popSoft,
    borderRadius: radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  overText: { fontSize: 13, fontWeight: '700', color: colors.pop },
  note: { fontSize: 11, color: colors.textFaint, lineHeight: 16, marginTop: 14 },
})
