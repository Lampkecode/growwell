import { useCallback, useState } from 'react'
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { getChildById } from '../../lib/storage'
import { getNutritionNeeds } from '../../lib/nutrition'
import { getIntake } from '../../lib/intake'
import { sumIntake } from '../../lib/intakeTotals'
import { getRecommendedMeals, MealReco } from '../../lib/mealRecommend'
import {
  getShoppingList,
  addCustomItem,
  addFromRecos,
  toggleItem,
  removeItem,
  clearChecked,
  clearAll,
  ShoppingItem,
  ShoppingCategory,
  CATEGORY_ORDER,
} from '../../lib/shopping'
import { FOODS } from '../../data/foodNutrition'
import { colors, shadow } from '../../lib/theme'

const CATEGORY_ICON: Record<ShoppingCategory, string> = {
  Produce: '🥦',
  Protein: '🥩',
  Dairy: '🥛',
  Grains: '🌾',
  Other: '🛒',
}

export default function ShoppingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [items, setItems] = useState<ShoppingItem[]>([])
  const [recos, setRecos] = useState<MealReco[]>([])
  const [childName, setChildName] = useState('')
  const [addText, setAddText] = useState('')
  const [loading, setLoading] = useState(true)

  useFocusEffect(
    useCallback(() => {
      async function load() {
        const [child, list] = await Promise.all([getChildById(id), getShoppingList(id)])
        setItems(list)
        if (child) {
          setChildName(child.name)
          const needs = getNutritionNeeds(
            child.birth_date,
            child.weight_kg,
            child.sex,
            child.activity_level
          )
          const entries = await getIntake(id)
          const totals = sumIntake(entries, FOODS)
          setRecos(getRecommendedMeals(child.birth_date, child.allergens, totals.calories, needs))
        }
        setLoading(false)
      }
      load()
    }, [id])
  )

  async function handleToggle(itemId: string) {
    setItems(await toggleItem(id, itemId))
  }

  async function handleRemove(itemId: string) {
    setItems(await removeItem(id, itemId))
  }

  async function handleAdd() {
    const trimmed = addText.trim()
    if (!trimmed) return
    setItems(await addCustomItem(id, trimmed))
    setAddText('')
  }

  async function handleAddFromRecos() {
    if (recos.length === 0) {
      Alert.alert('No recommendations', 'Log some food first so we can suggest what to buy.')
      return
    }
    const updated = await addFromRecos(id, recos)
    const added = updated.length - items.length
    setItems(updated)
    if (added === 0) {
      Alert.alert('Already there', 'All recommended ingredients are already on your list.')
    }
  }

  function confirmClearChecked() {
    Alert.alert('Clear checked', 'Remove all ticked items?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => setItems(await clearChecked(id)),
      },
    ])
  }

  function confirmClearAll() {
    Alert.alert('Clear list', 'Remove every item from the list?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear all',
        style: 'destructive',
        onPress: async () => setItems(await clearAll(id)),
      },
    ])
  }

  // Group items by category in the canonical order.
  const grouped = CATEGORY_ORDER.flatMap((cat) => {
    const catItems = items.filter((i) => i.category === cat)
    if (catItems.length === 0) return []
    return [{ type: 'header' as const, cat }, ...catItems.map((i) => ({ type: 'item' as const, ...i }))]
  })

  const checkedCount = items.filter((i) => i.checked).length

  if (loading) {
    return <View style={styles.center}><Text style={styles.loadingText}>Loading…</Text></View>
  }

  return (
    <View style={styles.container}>
      {/* Generate from recommendations banner */}
      <Pressable style={styles.recoBanner} onPress={handleAddFromRecos}>
        <Ionicons name="sparkles-outline" size={18} color={colors.primary} />
        <Text style={styles.recoBannerText}>
          Add ingredients from today's meal suggestions
          {recos.length > 0 ? ` (${recos.length} meals)` : ''}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={colors.primary} />
      </Pressable>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🛒</Text>
          <Text style={styles.emptyTitle}>List is empty</Text>
          <Text style={styles.emptyText}>
            Tap the banner above to add ingredients from meal suggestions, or type something below.
          </Text>
        </View>
      ) : (
        <FlatList
          data={grouped}
          keyExtractor={(item) => item.type === 'header' ? `hdr-${item.cat}` : item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            if (item.type === 'header') {
              return (
                <View style={styles.categoryHeader}>
                  <Text style={styles.categoryEmoji}>{CATEGORY_ICON[item.cat]}</Text>
                  <Text style={styles.categoryLabel}>{item.cat}</Text>
                </View>
              )
            }
            return (
              <View style={styles.itemRow}>
                <Pressable
                  style={[styles.checkbox, item.checked && styles.checkboxChecked]}
                  onPress={() => handleToggle(item.id)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: item.checked }}
                >
                  {item.checked && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                </Pressable>
                <Text style={[styles.itemName, item.checked && styles.itemNameChecked]}>
                  {item.name}
                </Text>
                <Pressable onPress={() => handleRemove(item.id)} hitSlop={12}>
                  <Ionicons name="close-circle-outline" size={20} color={colors.textFaint} />
                </Pressable>
              </View>
            )
          }}
        />
      )}

      {/* Add custom item */}
      <View style={styles.addRow}>
        <TextInput
          style={styles.addInput}
          placeholder="Add item…"
          placeholderTextColor={colors.placeholder}
          value={addText}
          onChangeText={setAddText}
          onSubmitEditing={handleAdd}
          returnKeyType="done"
        />
        <Pressable style={styles.addBtn} onPress={handleAdd}>
          <Ionicons name="add" size={22} color="#FFFFFF" />
        </Pressable>
      </View>

      {/* Footer actions */}
      {checkedCount > 0 && (
        <View style={styles.footer}>
          <Pressable style={styles.clearCheckedBtn} onPress={confirmClearChecked}>
            <Ionicons name="trash-outline" size={16} color={colors.danger} />
            <Text style={styles.clearCheckedText}>Clear checked ({checkedCount})</Text>
          </Pressable>
          {items.length > checkedCount && (
            <Pressable style={styles.clearAllBtn} onPress={confirmClearAll}>
              <Text style={styles.clearAllText}>Clear all</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: colors.textMuted, fontSize: 15 },
  recoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primarySofter,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  recoBannerText: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.primary },
  list: { padding: 16, paddingBottom: 120 },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 18,
    marginBottom: 6,
    paddingHorizontal: 2,
  },
  categoryEmoji: { fontSize: 16 },
  categoryLabel: { fontSize: 13, fontWeight: '700', color: colors.textMuted, letterSpacing: 0.5, textTransform: 'uppercase' },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 6,
    ...shadow,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  itemName: { flex: 1, fontSize: 15, color: colors.text, fontWeight: '500' },
  itemNameChecked: { color: colors.textFaint, textDecorationLine: 'line-through' },
  addRow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 10,
    padding: 16,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  addInput: {
    flex: 1,
    backgroundColor: colors.bg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
  },
  addBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 72,
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
  },
  clearCheckedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.dangerSoft,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  clearCheckedText: { fontSize: 13, fontWeight: '600', color: colors.danger },
  clearAllBtn: {
    backgroundColor: colors.primarySofter,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  clearAllText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 80,
  },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 8 },
  emptyText: { fontSize: 14, color: colors.textMuted, textAlign: 'center', lineHeight: 21 },
})
