import { useCallback, useState } from 'react'
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { useFocusEffect, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { getCustomFoods, removeCustomFood, updateCustomFood } from '../lib/customFoods'
import { FoodNutrition } from '../data/foodNutrition'
import { showToast } from '../lib/toast'
import { colors, radius, shadow } from '../lib/theme'

export default function CustomFoodsScreen() {
  const router = useRouter()
  const [foods, setFoods] = useState<FoodNutrition[]>([])
  const [loaded, setLoaded] = useState(false)
  // Edit-in-place: tap a food to open this form, prefilled.
  const [editing, setEditing] = useState<FoodNutrition | null>(null)
  const [name, setName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [serving, setServing] = useState('')
  const [editError, setEditError] = useState<string | null>(null)

  useFocusEffect(
    useCallback(() => {
      getCustomFoods().then((f) => {
        setFoods(f)
        setLoaded(true)
      })
    }, [])
  )

  function openEdit(f: FoodNutrition) {
    setEditing(f)
    setName(f.name)
    setCalories(String(f.calories))
    setProtein(f.protein > 0 ? String(f.protein) : '')
    setServing(f.serving)
    setEditError(null)
  }

  async function saveEdit() {
    if (!editing) return
    const cal = parseInt(calories.replace(/[^0-9]/g, ''), 10)
    if (!name.trim()) return setEditError('Give the food a name.')
    if (!Number.isFinite(cal) || cal <= 0) return setEditError('Enter the calories.')
    const updated = await updateCustomFood(editing.id, {
      name,
      calories: cal,
      protein: protein ? parseFloat(protein) : undefined,
      serving: serving.trim() || undefined,
    })
    setFoods(updated)
    setEditing(null)
    showToast('Food updated')
  }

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
                <Pressable
                  style={styles.info}
                  onPress={() => openEdit(f)}
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${f.name}`}
                >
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
                </Pressable>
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
        onPress={() => (router.canDismiss() ? router.dismissAll() : router.replace('/'))}
        accessibilityRole="button"
        accessibilityLabel="Open a profile's food log to add a custom food"
      >
        <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
        <Text style={styles.helperText}>Add a food from a profile's food log</Text>
        <Ionicons name="chevron-forward" size={16} color={colors.textFaint} />
      </Pressable>

      <Modal visible={editing != null} transparent animationType="slide" onRequestClose={() => setEditing(null)}>
        <Pressable style={styles.backdrop} onPress={() => setEditing(null)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Edit food</Text>
            {editError && <Text style={styles.errText}>{editError}</Text>}
            <Text style={styles.fieldLabel}>Name</Text>
            <TextInput style={styles.field} value={name} onChangeText={setName} placeholder="Food name" placeholderTextColor={colors.placeholder} />
            <View style={styles.fieldRow}>
              <View style={styles.fieldHalf}>
                <Text style={styles.fieldLabel}>Calories</Text>
                <TextInput style={styles.field} value={calories} onChangeText={setCalories} keyboardType="number-pad" placeholder="0" placeholderTextColor={colors.placeholder} />
              </View>
              <View style={styles.fieldHalf}>
                <Text style={styles.fieldLabel}>Protein (g, optional)</Text>
                <TextInput style={styles.field} value={protein} onChangeText={setProtein} keyboardType="decimal-pad" placeholder="—" placeholderTextColor={colors.placeholder} />
              </View>
            </View>
            <Text style={styles.fieldLabel}>Serving</Text>
            <TextInput style={styles.field} value={serving} onChangeText={setServing} placeholder="1 serving" placeholderTextColor={colors.placeholder} />
            <View style={styles.sheetBtns}>
              <Pressable style={styles.cancelBtn} onPress={() => setEditing(null)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveBtn} onPress={saveEdit} accessibilityRole="button">
                <Text style={styles.saveText}>Save changes</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
  },
  sheetHandle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: 14 },
  sheetTitle: { fontSize: 19, fontWeight: '800', color: colors.text, marginBottom: 12 },
  errText: { fontSize: 13, color: colors.danger, marginBottom: 8 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: colors.textMuted, marginBottom: 5, marginTop: 10 },
  field: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: colors.text,
  },
  fieldRow: { flexDirection: 'row', gap: 12 },
  fieldHalf: { flex: 1 },
  sheetBtns: { flexDirection: 'row', gap: 10, marginTop: 20 },
  cancelBtn: { flex: 1, alignItems: 'center', paddingVertical: 13, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border },
  cancelText: { fontSize: 15, fontWeight: '700', color: colors.textMuted },
  saveBtn: { flex: 1, alignItems: 'center', paddingVertical: 13, borderRadius: radius.pill, backgroundColor: colors.primary },
  saveText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
})
