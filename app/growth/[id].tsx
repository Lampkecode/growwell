import { useCallback, useState } from 'react'
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { getChildById } from '../../lib/storage'
import { Child } from '../../types'
import { bmi } from '../../lib/utils'
import GrowthChart from '../../components/GrowthChart'
import { colors, shadow } from '../../lib/theme'

function longDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function GrowthScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [child, setChild] = useState<Child | null>(null)
  const [loading, setLoading] = useState(true)

  useFocusEffect(
    useCallback(() => {
      getChildById(id).then((c) => {
        setChild(c)
        setLoading(false)
      })
    }, [id])
  )

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  if (!child) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Profile not found.</Text>
      </View>
    )
  }

  const history = [...child.measurements].sort((a, b) => b.date.localeCompare(a.date))
  const first = child.measurements[0]
  const latest = history[0]
  const gain =
    first && latest ? Math.round((latest.weight_kg - first.weight_kg) * 10) / 10 : 0

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable
        style={styles.logBtn}
        onPress={() => router.push(`/log-measurement/${id}`)}
      >
        <Ionicons name="add" size={20} color="#FFFFFF" />
        <Text style={styles.logBtnText}>Log a measurement</Text>
      </Pressable>

      {child.measurements.length > 1 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Weight over time</Text>
          <GrowthChart measurements={child.measurements} />
          <Text style={styles.trend}>
            {gain >= 0 ? '+' : ''}
            {gain} kg since first recorded
          </Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>History</Text>
        {history.map((m, i) => (
          <View
            key={`${m.date}-${i}`}
            style={[styles.row, i === history.length - 1 && styles.rowLast]}
          >
            <Text style={styles.rowDate}>{longDate(m.date)}</Text>
            <View style={styles.rowRight}>
              <Text style={styles.rowWeight}>{m.weight_kg} kg</Text>
              {m.height_cm != null && (
                <Text style={styles.rowSub}>
                  {m.height_cm} cm · BMI {bmi(m.weight_kg, m.height_cm)}
                </Text>
              )}
            </View>
          </View>
        ))}
      </View>

      <Text style={styles.disclaimer}>
        Tracking your child's own trend over time is more meaningful than any
        single reading. Share these with your paediatrician at check-ups.
      </Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 48 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  muted: { fontSize: 16, color: colors.textMuted },
  logBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 15,
    marginBottom: 18,
  },
  logBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  cardTitle: { fontSize: 13, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  trend: { fontSize: 13, color: colors.textMuted, marginTop: 8 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4F2',
  },
  rowLast: { borderBottomWidth: 0, paddingBottom: 2 },
  rowDate: { fontSize: 15, color: colors.text },
  rowRight: { alignItems: 'flex-end' },
  rowWeight: { fontSize: 15, fontWeight: '700', color: colors.primary },
  rowSub: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  disclaimer: {
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    fontStyle: 'italic',
    marginTop: 4,
  },
})
