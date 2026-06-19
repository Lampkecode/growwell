import { useCallback, useEffect, useState } from 'react'
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import { useHeaderHeight } from '@react-navigation/elements'
import { Ionicons } from '@expo/vector-icons'
import * as Clipboard from 'expo-clipboard'
import { getChildById } from '../../lib/storage'
import { getNutritionNeeds } from '../../lib/nutrition'
import { getIntake } from '../../lib/intake'
import { sumIntake } from '../../lib/intakeTotals'
import { getCustomFoods } from '../../lib/customFoods'
import { getRecommendedMeals, MealReco } from '../../lib/mealRecommend'
import {
  getShoppingList,
  addCustomItem,
  addFromRecos,
  toggleItem,
  removeItem,
  setItemQty,
  clearChecked,
  clearAll,
  buildShoppingText,
  categorizeByName,
  getStapleQuickAdd,
  ShoppingItem,
  ShoppingCategory,
  CATEGORY_ORDER,
} from '../../lib/shopping'
import { FOODS } from '../../data/foodNutrition'
import ChildNavBar from '../../components/ChildNavBar'
import { colors, radius, shadow } from '../../lib/theme'

const CATEGORY_ICON: Record<ShoppingCategory, string> = {
  Produce: '🥦',
  Protein: '🥩',
  Dairy: '🥛',
  Grains: '🌾',
  Other: '🛒',
}

// A tinted chip behind each aisle's icon, so the list scans by colour.
const CATEGORY_TINT: Record<ShoppingCategory, string> = {
  Produce: colors.successSoft,
  Protein: colors.popSoft,
  Dairy: colors.infoSoft,
  Grains: colors.warnSoft,
  Other: colors.primarySoft,
}

type RowData =
  | { type: 'header'; cat: ShoppingCategory; count: number }
  | { type: 'item'; item: ShoppingItem }
  | { type: 'collected-header'; count: number }

export default function ShoppingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [items, setItems] = useState<ShoppingItem[]>([])
  const [recos, setRecos] = useState<MealReco[]>([])
  const [childName, setChildName] = useState('')
  const [addText, setAddText] = useState('')
  const [addCategory, setAddCategory] = useState<ShoppingCategory>('Produce')
  const [loading, setLoading] = useState(true)
  // Open by default so ticked items stay visible — and untickable — rather than
  // vanishing into a collapsed section.
  const [collectedOpen, setCollectedOpen] = useState(true)
  const [addFocused, setAddFocused] = useState(false)
  const [staples, setStaples] = useState<{ name: string; category: ShoppingCategory; unit: string }[]>([])
  const headerHeight = useHeaderHeight()

  const loadStaples = useCallback(async (currentItems: ShoppingItem[]) => {
    setStaples(await getStapleQuickAdd(id, currentItems))
  }, [id])

  useFocusEffect(
    useCallback(() => {
      async function load() {
        const [child, list] = await Promise.all([getChildById(id), getShoppingList(id)])
        setItems(list)
        loadStaples(list)
        if (child) {
          setChildName(child.name)
          const needs = getNutritionNeeds(
            child.birth_date,
            child.weight_kg,
            child.sex,
            child.activity_level
          )
          const [entries, custom] = await Promise.all([getIntake(id), getCustomFoods()])
          const totals = sumIntake(entries, [...FOODS, ...custom])
          setRecos(
            getRecommendedMeals(
              child.birth_date,
              child.allergens,
              totals.calories,
              totals.protein,
              needs
            )
          )
        }
        setLoading(false)
      }
      load()
    }, [id, loadStaples])
  )

  // Auto-categorize as the user types — only overrides when we have a confident match.
  useEffect(() => {
    if (!addText.trim()) return
    const detected = categorizeByName(addText)
    if (detected !== 'Other') setAddCategory(detected)
  }, [addText])

  async function handleToggle(itemId: string) {
    const updated = await toggleItem(id, itemId)
    setItems(updated)
  }

  async function handleRemove(itemId: string) {
    const updated = await removeItem(id, itemId)
    setItems(updated)
    loadStaples(updated)
  }

  async function handleSetQty(itemId: string, qty: number) {
    const updated = await setItemQty(id, itemId, qty)
    setItems(updated)
  }

  async function handleAdd() {
    const trimmed = addText.trim()
    if (!trimmed) return
    const updated = await addCustomItem(id, trimmed, addCategory)
    setItems(updated)
    loadStaples(updated)
    setAddText('')
  }

  async function handleAddStaple(staple: { name: string; category: ShoppingCategory; unit: string }) {
    const updated = await addCustomItem(id, staple.name, staple.category, staple.unit)
    setItems(updated)
    loadStaples(updated)
  }

  async function handleShare() {
    if (items.length === 0) return
    const text = buildShoppingText(items, childName)
    try {
      await Share.share({ message: text })
    } catch {
      // share sheet dismissed — fall through silently
    }
  }

  async function handleCopy() {
    if (items.length === 0) return
    const text = buildShoppingText(items, childName)
    await Clipboard.setStringAsync(text)
    Alert.alert('Copied', 'Shopping list copied to clipboard.')
  }

  async function handleAddFromRecos() {
    if (recos.length === 0) {
      Alert.alert('No recommendations', 'Log some food first so we can suggest what to buy.')
      return
    }
    const { items: updated, addedCount } = await addFromRecos(id, recos)
    setItems(updated)
    loadStaples(updated)
    if (addedCount === 0) {
      Alert.alert('Already there', 'All recommended ingredients are already on your list.')
    }
  }

  function confirmClearChecked() {
    Alert.alert('Clear checked', 'Remove all ticked items?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          const updated = await clearChecked(id)
          setItems(updated)
          loadStaples(updated)
        },
      },
    ])
  }

  function confirmClearAll() {
    Alert.alert('Clear list', 'Remove every item from the list?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear all',
        style: 'destructive',
        onPress: async () => {
          const updated = await clearAll(id)
          setItems(updated)
          loadStaples(updated)
        },
      },
    ])
  }

  const unchecked = items.filter((i) => !i.checked)
  const checked = items.filter((i) => i.checked)

  // Active aisles: only unchecked items, grouped by category.
  const activeRows: RowData[] = CATEGORY_ORDER.flatMap((cat) => {
    const catItems = unchecked.filter((i) => i.category === cat)
    if (catItems.length === 0) return []
    return [
      { type: 'header' as const, cat, count: catItems.length },
      ...catItems.map((item) => ({ type: 'item' as const, item })),
    ]
  })

  // Collected section at the bottom (collapsible).
  const collectedRows: RowData[] = checked.length > 0
    ? [
        { type: 'collected-header' as const, count: checked.length },
        ...(collectedOpen
          ? checked.map((item) => ({ type: 'item' as const, item }))
          : []),
      ]
    : []

  const grouped: RowData[] = [...activeRows, ...collectedRows]

  const checkedCount = checked.length
  const totalCount = items.length
  const progressPct = totalCount > 0 ? (checkedCount / totalCount) * 100 : 0

  if (loading) {
    return <View style={styles.center}><Text style={styles.loadingText}>Loading…</Text></View>
  }

  return (
    <View style={styles.screen}>
      {/* Progress bar + share / copy */}
      {totalCount > 0 && (
        <View style={styles.actionBar}>
          <View style={styles.progressWrap}>
            <Text style={styles.progressText}>
              {checkedCount} of {totalCount} collected
              {checkedCount === totalCount ? ' · all done 🎉' : ` · ${progressPct}%`}
            </Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
            </View>
          </View>
          <View style={styles.actionBtns}>
            <Pressable style={styles.iconBtn} onPress={handleCopy} hitSlop={8} accessibilityLabel="Copy list to clipboard">
              <Ionicons name="copy-outline" size={18} color={colors.primary} />
            </Pressable>
            <Pressable style={styles.shareBtn} onPress={handleShare} hitSlop={8} accessibilityLabel="Share list">
              <Ionicons name="share-outline" size={18} color={colors.primary} />
              <Text style={styles.shareBtnText}>Share</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Add an item — pinned at the top so the keyboard never covers it */}
      <View style={styles.addArea}>
        <View style={styles.addRow}>
          <TextInput
            style={[styles.addInput, addFocused && styles.addInputFocused]}
            placeholder="Add item…"
            placeholderTextColor={colors.placeholder}
            value={addText}
            onChangeText={setAddText}
            onSubmitEditing={handleAdd}
            onFocus={() => setAddFocused(true)}
            onBlur={() => setAddFocused(false)}
            returnKeyType="done"
            blurOnSubmit={false}
          />
          <Pressable style={styles.addBtn} onPress={handleAdd} accessibilityLabel="Add item">
            <Ionicons name="add" size={22} color="#FFFFFF" />
          </Pressable>
        </View>
        {(addFocused || addText.length > 0) && (
          <View style={styles.catPicker}>
            {CATEGORY_ORDER.map((cat) => (
              <Pressable
                key={cat}
                style={[styles.catChip, addCategory === cat && styles.catChipOn]}
                onPress={() => setAddCategory(cat)}
                accessibilityRole="button"
                accessibilityState={{ selected: addCategory === cat }}
                accessibilityLabel={`Category: ${cat}`}
              >
                <Text style={[styles.catChipText, addCategory === cat && styles.catChipTextOn]}>
                  {cat}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* Generate from recommendations banner */}
      <Pressable style={styles.recoBanner} onPress={handleAddFromRecos}>
        <View style={styles.recoIcon}>
          <Ionicons name="sparkles" size={16} color={colors.accent} />
        </View>
        <Text style={styles.recoBannerText}>
          Add ingredients from today's meal suggestions
          {recos.length > 0 ? ` (${recos.length} meals)` : ''}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={colors.primary} />
      </Pressable>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Text style={styles.emptyEmoji}>🛒</Text>
          </View>
          <Text style={styles.emptyTitle}>List is empty</Text>
          <Text style={styles.emptyText}>
            Tap the banner above to add ingredients from meal suggestions, or type something below.
          </Text>
        </View>
      ) : (
        <FlatList
          data={grouped}
          style={styles.listFlex}
          keyExtractor={(row) => {
            if (row.type === 'header') return `hdr-${row.cat}`
            if (row.type === 'collected-header') return 'collected-hdr'
            return row.item.id
          }}
          contentContainerStyle={styles.list}
          renderItem={({ item: row }) => {
            if (row.type === 'header') {
              return (
                <View style={styles.categoryHeader}>
                  <View style={[styles.categoryChip, { backgroundColor: CATEGORY_TINT[row.cat] }]}>
                    <Text style={styles.categoryEmoji}>{CATEGORY_ICON[row.cat]}</Text>
                  </View>
                  <Text style={styles.categoryLabel}>{row.cat}</Text>
                  <Text style={styles.categoryCount}>{row.count}</Text>
                </View>
              )
            }

            if (row.type === 'collected-header') {
              return (
                <Pressable
                  style={styles.collectedHeader}
                  onPress={() => setCollectedOpen((o) => !o)}
                  accessibilityRole="button"
                  accessibilityLabel={`${collectedOpen ? 'Collapse' : 'Expand'} collected items`}
                >
                  <Ionicons
                    name={collectedOpen ? 'chevron-down' : 'chevron-forward'}
                    size={14}
                    color={colors.textMuted}
                  />
                  <Text style={styles.collectedLabel}>Collected ({row.count})</Text>
                </Pressable>
              )
            }

            const { item } = row
            return (
              <View style={[styles.itemRow, item.checked && styles.itemRowChecked]}>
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
                <View style={styles.stepper}>
                  <Pressable
                    style={styles.stepBtn}
                    onPress={() => handleSetQty(item.id, item.qty - 1)}
                    hitSlop={8}
                    accessibilityLabel={`Decrease ${item.name}`}
                  >
                    <Ionicons name="remove" size={16} color={colors.primary} />
                  </Pressable>
                  <Text style={styles.stepQty}>{item.qty}</Text>
                  <Pressable
                    style={styles.stepBtn}
                    onPress={() => handleSetQty(item.id, item.qty + 1)}
                    hitSlop={8}
                    accessibilityLabel={`Increase ${item.name}`}
                  >
                    <Ionicons name="add" size={16} color={colors.primary} />
                  </Pressable>
                  {item.unit !== 'pcs' && (
                    <Text style={styles.unitLabel}>{item.unit}</Text>
                  )}
                </View>
                <Pressable onPress={() => handleRemove(item.id)} hitSlop={12}>
                  <Ionicons name="close-circle-outline" size={20} color={colors.textFaint} />
                </Pressable>
              </View>
            )
          }}
          ListFooterComponent={
            <View style={styles.listFooter}>
              {staples.length > 0 && (
                <View style={styles.staplesBlock}>
                  <Text style={styles.staplesLabel}>Frequently added</Text>
                  <View style={styles.staplesRow}>
                    {staples.map((s) => (
                      <Pressable
                        key={s.name}
                        style={styles.stapleChip}
                        onPress={() => handleAddStaple(s)}
                        accessibilityRole="button"
                        accessibilityLabel={`Add ${s.name}`}
                      >
                        <Ionicons name="add" size={13} color={colors.primary} />
                        <Text style={styles.stapleChipText}>{s.name}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              )}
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
          }
        />
      )}

      <ChildNavBar childId={id} />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg },
  addArea: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    gap: 10,
  },
  listFooter: { paddingTop: 10, gap: 16 },
  staplesBlock: {},
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: colors.textMuted, fontSize: 15 },
  listFlex: { flex: 1 },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  progressWrap: { flex: 1 },
  progressText: { fontSize: 13, fontWeight: '600', color: colors.textMuted, marginBottom: 6 },
  progressTrack: {
    height: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  progressFill: {
    height: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 5,
    elevation: 3,
  },
  actionBtns: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySofter,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primarySofter,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  shareBtnText: { fontSize: 14, fontWeight: '700', color: colors.primary },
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
  recoIcon: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recoBannerText: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.primary },
  list: { padding: 16, paddingBottom: 24 },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 18,
    marginBottom: 6,
    paddingHorizontal: 2,
  },
  categoryChip: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryEmoji: { fontSize: 15 },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  categoryCount: {
    marginLeft: 'auto',
    fontSize: 12,
    fontWeight: '700',
    color: colors.textFaint,
    fontVariant: ['tabular-nums'],
  },
  collectedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 22,
    marginBottom: 6,
    paddingHorizontal: 2,
  },
  collectedLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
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
  itemRowChecked: { opacity: 0.6 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  itemName: { flex: 1, fontSize: 15, color: colors.text, fontWeight: '500' },
  itemNameChecked: { color: colors.textFaint, textDecorationLine: 'line-through' },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primarySofter,
    borderRadius: radius.pill,
  },
  stepBtn: { paddingHorizontal: 9, paddingVertical: 5 },
  stepQty: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    minWidth: 18,
    textAlign: 'center',
  },
  unitLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    paddingRight: 8,
    paddingLeft: 2,
  },
  bottomBar: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    paddingBottom: 10,
    paddingHorizontal: 16,
    gap: 10,
  },
  staplesLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  staplesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  stapleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  stapleChipText: { fontSize: 12, fontWeight: '600', color: colors.primary },
  catPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  catChip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 13,
    paddingVertical: 6,
  },
  catChipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  catChipText: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  catChipTextOn: { color: '#FFFFFF' },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
  // While typing, the field grows and highlights so it's clearly active above
  // the keyboard.
  addInputFocused: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.primary,
    borderWidth: 2,
    paddingVertical: 15,
    fontSize: 17,
  },
  addBtn: {
    width: 46,
    height: 46,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    marginBottom: 2,
  },
  clearCheckedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  clearCheckedText: { fontSize: 13, fontWeight: '600', color: colors.danger },
  clearAllBtn: {
    backgroundColor: colors.primarySofter,
    borderRadius: radius.pill,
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
  emptyIcon: {
    width: 92,
    height: 92,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySofter,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyEmoji: { fontSize: 46 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 8 },
  emptyText: { fontSize: 14, color: colors.textMuted, textAlign: 'center', lineHeight: 21 },
})
