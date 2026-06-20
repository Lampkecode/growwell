import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { getWaterCups, setWaterCups } from '../lib/water'
import { colors, radius, shadow } from '../lib/theme'

interface Props {
  childId: string
  targetCups: number
}

export default function WaterTracker({ childId, targetCups }: Props) {
  const [cups, setCups] = useState(0)

  useEffect(() => {
    getWaterCups(childId).then(setCups)
  }, [childId])

  function update(next: number) {
    const clamped = Math.max(0, next)
    setCups(clamped)
    setWaterCups(childId, clamped)
  }

  function change(delta: number) {
    update(cups + delta)
  }

  // Tapping a dot jumps straight to that count; tapping the last filled dot
  // clears it — far quicker than pressing ＋ a handful of times.
  function tapDot(index: number) {
    update(cups === index + 1 ? index : index + 1)
  }

  const reached = cups >= targetCups
  const dots = Math.min(targetCups, 12)

  return (
    <View style={styles.card}>
      <View style={styles.headRow}>
        <Text style={styles.title}>💧 Water today</Text>
        <Text style={[styles.count, reached && styles.countDone]}>
          {cups} / {targetCups} cups
        </Text>
      </View>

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
  count: { fontSize: 15, fontWeight: '700', color: colors.textMuted },
  countDone: { color: colors.primary },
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
})
