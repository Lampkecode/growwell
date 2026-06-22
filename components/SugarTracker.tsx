import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { getSugarGrams, setSugarGrams, getWeeklySugar, SugarDay, TSP_GRAMS } from '../lib/sugar'
import { colors, radius, shadow } from '../lib/theme'

interface Props {
  childId: string
  // Daily added-sugar limit in grams, or null for under-2s (avoid entirely).
  addedSugarMax: number | null
  // Added sugar (g) auto-counted from today's logged foods. The parent's manual
  // taps add on top of this, so the meter reflects food log + extras.
  loggedAddedSugar?: number
}

// For under-2s the guidance isn't "stay under a number" — it's none at all. A
// firm warning card replaces the tracker so the message can't be misread.
function UnderTwoWarning() {
  return (
    <View style={styles.warnCard}>
      <View style={styles.warnDisc}>
        <Ionicons name="alert" size={20} color={colors.danger} />
      </View>
      <View style={styles.warnTextWrap}>
        <Text style={styles.warnTitle}>No added sugar before age 2</Text>
        <Text style={styles.warnBody}>
          The Dietary Guidelines and the AAP advise avoiding added sugars entirely for the first
          two years — naturally occurring sugars in fruit, milk, and plain yogurt are fine.
        </Text>
      </View>
    </View>
  )
}

export default function SugarTracker({ childId, addedSugarMax, loggedAddedSugar = 0 }: Props) {
  const [grams, setGrams] = useState(0) // manual "added by you" grams
  const [text, setText] = useState('0') // editable mirror, so the field can be typed
  const [week, setWeek] = useState<SugarDay[]>([])

  useEffect(() => {
    getSugarGrams(childId).then((g) => {
      setGrams(g)
      setText(String(g))
    })
  }, [childId])

  // Refresh the 7-day strip whenever today's amount or the limit changes.
  useEffect(() => {
    if (addedSugarMax == null) return
    getWeeklySugar(childId, addedSugarMax).then((w) => setWeek(w.days))
  }, [childId, grams, addedSugarMax])

  if (addedSugarMax == null) return <UnderTwoWarning />

  function update(next: number) {
    const clamped = Math.max(0, next)
    setGrams(clamped)
    setText(String(clamped))
    setSugarGrams(childId, clamped)
  }

  // Let a parent type the grams straight in (a 30 g dessert shouldn't be eight
  // taps). Digits only; empty reads as zero.
  function onType(t: string) {
    const digits = t.replace(/[^0-9]/g, '').slice(0, 3)
    setText(digits)
    const n = digits === '' ? 0 : parseInt(digits, 10)
    setGrams(n)
    setSugarGrams(childId, n)
  }

  const limit = addedSugarMax
  const total = grams + loggedAddedSugar // food log + manual
  const over = total > limit
  const pct = limit > 0 ? Math.min(100, Math.round((total / limit) * 100)) : 0
  const teaspoons = Math.round((total / TSP_GRAMS) * 10) / 10

  return (
    <View style={styles.card}>
      <View style={styles.headRow}>
        <Text style={styles.title}>🍬 Added sugar today</Text>
        <Text style={[styles.count, over && styles.countOver]}>
          {total} / {limit} g
        </Text>
      </View>

      <View style={[styles.track, over && styles.trackOver]}>
        <View style={[styles.fill, { width: `${pct}%` }, over && styles.fillOver]} />
      </View>

      <Text style={styles.sub}>
        ≈ {teaspoons} tsp · keep under ~{limit} g/day (under 10% of calories)
      </Text>

      {loggedAddedSugar > 0 && (
        <Text style={styles.breakdown}>
          🍴 {loggedAddedSugar} g from logged foods
          {grams > 0 ? ` · ${grams} g added by you` : ''}
        </Text>
      )}

      <View style={styles.manualRow}>
        <Text style={styles.manualLabel}>Added by you</Text>
        <TextInput
          style={styles.countInput}
          value={text}
          onChangeText={onType}
          keyboardType="number-pad"
          selectTextOnFocus
          maxLength={3}
          accessibilityLabel="Grams of added sugar you logged manually"
        />
        <Text style={styles.manualUnit}>g</Text>
      </View>

      <View style={styles.controls}>
        <Pressable
          style={styles.btn}
          onPress={() => update(grams - TSP_GRAMS)}
          accessibilityRole="button"
          accessibilityLabel="Remove a teaspoon of added sugar"
        >
          <Text style={styles.btnText}>−</Text>
        </Pressable>
        <Pressable
          style={[styles.btn, styles.btnPrimary]}
          onPress={() => update(grams + TSP_GRAMS)}
          accessibilityRole="button"
          accessibilityLabel="Add a teaspoon of added sugar"
        >
          <Text style={[styles.btnText, styles.btnTextPrimary]}>＋ tsp</Text>
        </Pressable>
      </View>

      {over && (
        <View style={styles.overBadge}>
          <Ionicons name="warning-outline" size={14} color={colors.pop} />
          <Text style={styles.overText}>Over today's added-sugar limit</Text>
        </View>
      )}

      {week.length > 0 && (
        <View style={styles.week}>
          <View style={styles.weekHead}>
            <Text style={styles.weekTitle}>This week</Text>
            <Text style={styles.weekMet}>{week.filter((d) => d.under).length}/7 under the limit</Text>
          </View>
          <View style={styles.weekBars}>
            {week.map((d) => {
              const ratio = limit > 0 ? Math.min(1, d.grams / limit) : 0
              return (
                <View key={d.date} style={styles.weekCol}>
                  <View style={styles.weekTrack}>
                    <View
                      style={[
                        styles.weekFill,
                        { height: `${Math.max(ratio * 100, d.grams > 0 ? 8 : 0)}%` },
                        !d.under && styles.weekFillOver,
                      ]}
                    />
                  </View>
                  <Text style={[styles.weekDay, d.isToday && styles.weekDayToday]}>{d.weekday}</Text>
                </View>
              )
            })}
          </View>
        </View>
      )}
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
  countInput: {
    minWidth: 44,
    textAlign: 'right',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
  count: { fontSize: 15, fontWeight: '800', color: colors.text },
  countOver: { color: colors.pop },
  breakdown: { fontSize: 12, color: colors.textMuted, marginBottom: 12 },
  manualRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  manualLabel: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.textMuted },
  manualUnit: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  track: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.infoSoft,
    overflow: 'hidden',
  },
  trackOver: { backgroundColor: colors.popSoft },
  fill: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.info,
    shadowColor: colors.info,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 3,
  },
  fillOver: { backgroundColor: colors.pop, shadowColor: colors.pop },
  sub: { fontSize: 12, color: colors.textMuted, marginTop: 8, marginBottom: 14 },
  controls: { flexDirection: 'row', gap: 12 },
  btn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  btnPrimary: { backgroundColor: colors.primary, borderColor: colors.primary },
  btnText: { fontSize: 16, fontWeight: '700', color: colors.textMuted },
  btnTextPrimary: { color: '#FFFFFF' },
  overBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginTop: 12,
    backgroundColor: colors.popSoft,
    borderRadius: radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  overText: { fontSize: 13, fontWeight: '700', color: colors.pop },
  week: { marginTop: 16, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 14 },
  weekHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  weekTitle: { fontSize: 12, fontWeight: '800', color: colors.textFaint, textTransform: 'uppercase', letterSpacing: 0.4 },
  weekMet: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  weekBars: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  weekCol: { flex: 1, alignItems: 'center', gap: 5 },
  weekTrack: {
    width: 14,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  weekFill: { width: '100%', borderRadius: radius.pill, backgroundColor: colors.info + '99' },
  weekFillOver: { backgroundColor: colors.pop },
  weekDay: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  weekDayToday: { color: colors.primary, fontWeight: '800' },
  // Under-2 warning
  warnCard: {
    flexDirection: 'row',
    gap: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.danger + '55',
    padding: 16,
    marginBottom: 24,
    ...shadow,
  },
  warnDisc: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.danger + '22',
    alignItems: 'center',
    justifyContent: 'center',
  },
  warnTextWrap: { flex: 1 },
  warnTitle: { fontSize: 15, fontWeight: '800', color: colors.text, marginBottom: 4 },
  warnBody: { fontSize: 13, color: colors.textMuted, lineHeight: 19 },
})
