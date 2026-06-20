import { useCallback, useState } from 'react'
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { getCustomFoods, removeCustomFood } from '../lib/customFoods'
import { FoodNutrition } from '../data/foodNutrition'
import { colors, radius, shadow } from '../lib/theme'

export default function CustomFoodsScreen() {
  const router = useRouter()
  const [foods, setFoods] = useState<FoodNutrition[]>([])
  const [loaded, setLoaded] = useState(false)

  useFocusEffect(
    useCallback(() => {
      getCustomFoods().then((f) => {
        setFoods(f)
        setLoaded(true)
      })
    }, [])
  )

  function confirmRemove(food: FoodNutrition) {
    Alert.alert('Remove food', `Remove "${food.name}" from your custom foods?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => setFoods(await removeCustomFood(food.id)),
      },
    ])
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.intro}>
        Foods you've added yourself. Add new ones from the food log with “Add your own food”.
      </Text>

      {!loaded ? null : foods.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIcon}>
            <Ionicons name="star-outline" size={26} color={colors.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>No custom foods yet</Text>
          <Text style={styles.empty}>
            Add your own from the food log with “Add your own food”.
          </Text>
        </View>
      ) : (
        <>
          <Text style={styles.count}>
            {foods.length} custom food{foods.length !== 1 ? 's' : ''}
          </Text>
          <View style={styles.card}>
            {foods.map((f, i) => (
              <View key={f.id} style={[styles.row, i === foods.length - 1 && styles.rowLast]}>
                <View style={styles.starChip}>
                  <Ionicons name="star" size={15} color={colors.warn} />
                </View>
                <View style={styles.info}>
                  <Text style={styles.name}>{f.name}</Text>
                  <View style={styles.macroRow}>
                    <View style={styles.macroPill}>
                      <Text style={styles.macroPillText}>{f.serving}</Text>
                    </View>
                    <View style={[styles.macroPill, { backgroundColor: colors.successSoft }]}>
                      <Text style={[styles.macroPillText, { color: colors.accent }]}>
                        {f.calories} kcal
                      </Text>
                    </View>
                    {f.protein > 0 && (
                      <View style={[styles.macroPill, { backgroundColor: colors.infoSoft }]}>
                        <Text style={[styles.macroPillText, { color: colors.info }]}>
                          {f.protein}g protein
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
                <Pressable
                  onPress={() => confirmRemove(f)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${f.name}`}
                  style={styles.removeBtn}
                >
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
              </View>
            ))}
          </View>
        </>
      )}

      <Pressable
        style={styles.helperBtn}
        onPress={() => router.push('/')}
        accessibilityRole="button"
        accessibilityLabel="Open a profile's food log to add a custom food"
      >
        <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
        <Text style={styles.helperText}>Add a food from a profile's food log</Text>
        <Ionicons name="chevron-forward" size={16} color={colors.textFaint} />
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 48 },
  intro: { fontSize: 15, color: colors.textMuted, lineHeight: 22, marginBottom: 16 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 16,
    ...shadow,
  },
  count: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0 },
  starChip: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.warnSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600', color: colors.text },
  macroRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  macroPill: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  macroPillText: { fontSize: 11, fontWeight: '700', color: colors.textMuted },
  removeBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyWrap: { alignItems: 'center', paddingTop: 56, paddingHorizontal: 24 },
  emptyIcon: {
    width: 92,
    height: 92,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySofter,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 6 },
  empty: { fontSize: 14, color: colors.textMuted, lineHeight: 20, textAlign: 'center' },
  helperBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  helperText: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.primary },
})
