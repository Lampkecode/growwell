import { useEffect, useState } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import {
  getWaterCups,
  setWaterCups,
  getWaterTarget,
  setWaterTarget,
  clearWaterTarget,
  getWeeklyWater,
  getWaterStreak,
  getWaterBestStreak,
  WaterDay,
} from '../lib/water'
import { colors, radius, shadow } from '../lib/theme'

interface Props {
  childId: string
  targetCups: number
}

export default function WaterTracker({ childId, targetCups }: Props) {
  const [cups, setCups] = useState(0)
  const [override, setOverride] = useState<number | null>(null)
  const [editing, setEditing] = useState(false)
  const [week, setWeek] = useState<WaterDay[]>([])
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)

  useEffect(() => {
    getWaterCups(childId).then(setCups)
    getWaterTarget(childId).then(setOverride)
  }, [childId])

  // The goal actually used: a custom override if set, else the age default.
  const target = override ?? targetCups

  // Refresh the 7-day strip and streak whenever today's count or the goal changes.
  useEffect(() => {
    getWeeklyWater(childId, target).then((w) => setWeek(w.days))
    getWaterStreak(childId, target).then(setStreak)
    getWaterBestStreak(childId, target).then(setBestStreak)
  }, [childId, cups, target])

  const daysMet = week.filter((d) => d.met).length

  function update(next: number) {
    const clamped = Math.max(0, next)
    setCups(clamped)
    setWaterCups(childId, clamped)
  }

  function change(delta: number) {
    update(cups + delta)
  }

  function changeTarget(delta: number) {
    const next = Math.min(20, Math.max(1, target + delta))
    setOverride(next)
    setWaterTarget(childId, next)
  }

  function resetTarget() {
    setOverride(null)
    clearWaterTarget(childId)
  }

  // Tapping a dot jumps straight to that count; tapping the last filled dot
  // clears it — far quicker than pressing ＋ a handful of times.
  function tapDot(index: number) {
    update(cups === index + 1 ? index : index + 1)
  }

  const reached = cups >= target
  const dots = Math.min(target, 12)

  return (
    <View style={styles.card}>
      <View style={styles.headRow}>
        <Text style={styles.title}>💧 Water today</Text>
        <Pressable
          onPress={() => setEditing((e) => !e)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Daily goal ${target} cups. Tap to change.`}
          style={styles.countBtn}
        >
          <Text style={[styles.count, reached && styles.countDone]}>
            {cups} / {target} cups
          </Text>
          <Ionicons
            name={editing ? 'chevron-up' : 'create-outline'}
            size={14}
            color={colors.textFaint}
          />
        </Pressable>
      </View>

      {editing && (
        <View style={styles.editRow}>
          <Text style={styles.editLabel}>Daily goal</Text>
          <View style={styles.editSteppers}>
            <Pressable
              style={styles.stepBtn}
              onPress={() => changeTarget(-1)}
              accessibilityRole="button"
              accessibilityLabel="Lower the daily water goal"
            >
              <Text style={styles.stepText}>−</Text>
            </Pressable>
            <Text style={styles.editValue}>{target}</Text>
            <Pressable
              style={styles.stepBtn}
              onPress={() => changeTarget(1)}
              accessibilityRole="button"
              accessibilityLabel="Raise the daily water goal"
            >
              <Text style={styles.stepText}>＋</Text>
            </Pressable>
          </View>
          {override != null && (
            <Pressable onPress={resetTarget} hitSlop={6} accessibilityRole="button">
              <Text style={styles.resetText}>Use age default</Text>
            </Pressable>
          )}
        </View>
      )}

      <View style={styles.segments}>
        {Array.from({ length: dots }).map((_, i) => {
          const filled = i < cups
          const head = filled && i === cups - 1 // the most-recently-filled segment
          return (
            <Pressable
              key={i}
              onPress={() => tapDot(i)}
              hitSlop={{ top: 12, bottom: 12 }}
              accessibilityRole="button"
              accessibilityLabel={`Set water to ${i + 1} cup${i === 0 ? '' : 's'}`}
              style={[styles.seg, filled && styles.segFull, head && styles.segHead]}
            />
          )
        })}
      </View>

      <View style={styles.controls}>
        <Pressable
          style={styles.btn}
          onPress={() => change(-1)}
          accessibilityRole="button"
          accessibilityLabel="Remove a cup"
        >
          <Text style={styles.btnText}>−</Text>
        </Pressable>
        <Pressable
          style={[styles.btn, styles.btnPrimary]}
          onPress={() => change(1)}
          accessibilityRole="button"
          accessibilityLabel="Add a cup"
        >
          <Text style={[styles.btnText, styles.btnTextPrimary]}>＋ Cup</Text>
        </Pressable>
      </View>

      {reached && <Text style={styles.done}>Goal reached — nice! 🎉</Text>}

      {week.length > 0 && (
        <View style={styles.week}>
          <View style={styles.weekHead}>
            <Text style={styles.weekTitle}>This week</Text>
            <View style={styles.weekStats}>
              {streak >= 2 ? (
                <Text style={styles.weekStreak}>🔥 {streak}-day streak</Text>
              ) : (
                <Text style={styles.weekMet}>{daysMet}/7 days met</Text>
              )}
              {bestStreak > Math.max(streak, 1) && (
                <Text style={styles.weekBest}>Best {bestStreak}</Text>
              )}
            </View>
          </View>
          <View style={styles.weekBars}>
            {week.map((d) => {
              const ratio = target > 0 ? Math.min(1, d.cups / target) : 0
              return (
                <View key={d.date} style={styles.weekCol}>
                  <View style={styles.weekTrack}>
                    <View
                      style={[
                        styles.weekFill,
                        { height: `${Math.max(ratio * 100, d.cups > 0 ? 8 : 0)}%` },
                        d.met && styles.weekFillMet,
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
  countBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  count: { fontSize: 15, fontWeight: '700', color: colors.textMuted },
  countDone: { color: colors.primary },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  editLabel: { fontSize: 13, fontWeight: '700', color: colors.text },
  editSteppers: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  stepText: { fontSize: 16, fontWeight: '800', color: colors.primary },
  editValue: { fontSize: 16, fontWeight: '800', color: colors.text, minWidth: 22, textAlign: 'center' },
  resetText: { fontSize: 12, fontWeight: '700', color: colors.primary, marginLeft: 'auto' },
  segments: { flexDirection: 'row', gap: 5, marginBottom: 16 },
  seg: {
    flex: 1,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  segFull: { backgroundColor: colors.accent },
  // The leading filled segment glows a touch brighter — a "now playing" head.
  segHead: {
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 6,
    elevation: 4,
  },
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
  done: { marginTop: 12, fontSize: 13, color: colors.primary, fontWeight: '600' },
  week: { marginTop: 16, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 14 },
  weekHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  weekTitle: { fontSize: 12, fontWeight: '800', color: colors.textFaint, textTransform: 'uppercase', letterSpacing: 0.4 },
  weekStats: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  weekMet: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  weekStreak: { fontSize: 12, fontWeight: '800', color: colors.primary },
  weekBest: { fontSize: 12, fontWeight: '700', color: colors.textFaint },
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
  weekFill: { width: '100%', borderRadius: radius.pill, backgroundColor: colors.accent + '99' },
  weekFillMet: { backgroundColor: colors.accent },
  weekDay: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  weekDayToday: { color: colors.primary, fontWeight: '800' },
})
