import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { getWaterCups, setWaterCups } from '../lib/water'
import { colors, shadow } from '../lib/theme'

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

      <View style={styles.dots}>
        {Array.from({ length: dots }).map((_, i) => (
          <Pressable
            key={i}
            onPress={() => tapDot(i)}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={`Set water to ${i + 1} cup${i === 0 ? '' : 's'}`}
            style={[styles.dot, i < cups && styles.dotFull]}
          />
        ))}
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
    borderRadius: 16,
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
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: colors.border,
  },
  dotFull: { backgroundColor: colors.accent, borderColor: colors.accent },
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
