import { useCallback, useState } from 'react'
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { getCustomFoods, removeCustomFood } from '../lib/customFoods'
import { FoodNutrition } from '../data/foodNutrition'
import { colors, shadow } from '../lib/theme'

export default function CustomFoodsScreen() {
  const [foods, setFoods] = useState<FoodNutrition[]>([])

  useFocusEffect(
    useCallback(() => {
      getCustomFoods().then(setFoods)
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

      {foods.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.empty}>No custom foods yet.</Text>
        </View>
      ) : (
        <View style={styles.card}>
          {foods.map((f, i) => (
            <View key={f.id} style={[styles.row, i === foods.length - 1 && styles.rowLast]}>
              <View style={styles.info}>
                <Text style={styles.name}>{f.name}</Text>
                <Text style={styles.sub}>
                  {f.serving} · {f.calories} kcal{f.protein > 0 ? ` · ${f.protein}g protein` : ''}
                </Text>
              </View>
              <Pressable
                onPress={() => confirmRemove(f)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${f.name}`}
              >
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 48 },
  intro: { fontSize: 15, color: colors.textMuted, lineHeight: 22, marginBottom: 16 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    ...shadow,
  },
  empty: { fontSize: 14, color: colors.textMuted, paddingVertical: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0 },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600', color: colors.text },
  sub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
})
