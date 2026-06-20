import AsyncStorage from '@react-native-async-storage/async-storage'
import { MealReco } from './mealRecommend'
import { WeekPlan, buildShoppingList } from './mealPlanner'

export type ShoppingCategory = 'Produce' | 'Protein' | 'Dairy' | 'Grains' | 'Other'

export interface ShoppingItem {
  id: string
  name: string
  category: ShoppingCategory
  unit: string
  checked: boolean
  qty: number
}

// Maps food IDs from foodNutrition.ts to human-readable names, aisle categories,
// and a sensible purchase unit derived from the USDA serving description.
export const FOOD_META: Record<string, { name: string; category: ShoppingCategory; unit: string }> = {
  apple:            { name: 'Apples',            category: 'Produce',  unit: 'ea'     },
  banana:           { name: 'Bananas',           category: 'Produce',  unit: 'ea'     },
  strawberries:     { name: 'Strawberries',      category: 'Produce',  unit: 'cups'   },
  blueberries:      { name: 'Blueberries',       category: 'Produce',  unit: 'cups'   },
  orange:           { name: 'Oranges',           category: 'Produce',  unit: 'ea'     },
  avocado:          { name: 'Avocado',           category: 'Produce',  unit: 'ea'     },
  broccoli:         { name: 'Broccoli',          category: 'Produce',  unit: 'cups'   },
  carrot:           { name: 'Carrots',           category: 'Produce',  unit: 'ea'     },
  spinach:          { name: 'Spinach',           category: 'Produce',  unit: 'cups'   },
  'sweet-potato':   { name: 'Sweet potato',      category: 'Produce',  unit: 'ea'     },
  egg:              { name: 'Eggs',              category: 'Protein',  unit: 'ea'     },
  'chicken-breast': { name: 'Chicken breast',    category: 'Protein',  unit: 'oz'     },
  'ground-beef':    { name: 'Ground beef',       category: 'Protein',  unit: 'oz'     },
  salmon:           { name: 'Salmon',            category: 'Protein',  unit: 'oz'     },
  tofu:             { name: 'Tofu',              category: 'Protein',  unit: 'oz'     },
  lentils:          { name: 'Lentils',           category: 'Protein',  unit: 'cups'   },
  'black-beans':    { name: 'Black beans',       category: 'Protein',  unit: 'cups'   },
  'peanut-butter':  { name: 'Peanut butter',     category: 'Protein',  unit: 'tbsp'   },
  almonds:          { name: 'Almonds',           category: 'Protein',  unit: 'oz'     },
  'milk-whole':     { name: 'Whole milk',        category: 'Dairy',    unit: 'cups'   },
  'yogurt-plain':   { name: 'Plain yogurt',      category: 'Dairy',    unit: 'cups'   },
  cheddar:          { name: 'Cheddar cheese',    category: 'Dairy',    unit: 'oz'     },
  oatmeal:          { name: 'Oats',              category: 'Grains',   unit: 'cups'   },
  'bread-wheat':    { name: 'Whole wheat bread', category: 'Grains',   unit: 'slices' },
  pasta:            { name: 'Pasta',             category: 'Grains',   unit: 'oz'     },
  'rice-white':     { name: 'White rice',        category: 'Grains',   unit: 'cups'   },
  steak:            { name: 'Steak (sirloin)',   category: 'Protein',  unit: 'oz'     },
  'pork-chop':      { name: 'Pork chops',        category: 'Protein',  unit: 'oz'     },
  turkey:           { name: 'Turkey breast',     category: 'Protein',  unit: 'oz'     },
  tuna:             { name: 'Canned tuna',       category: 'Protein',  unit: 'cans'   },
  shrimp:           { name: 'Shrimp',            category: 'Protein',  unit: 'oz'     },
  'chicken-thigh':  { name: 'Chicken thighs',    category: 'Protein',  unit: 'oz'     },
  'greek-yogurt':   { name: 'Greek yogurt',      category: 'Dairy',    unit: 'cups'   },
  mozzarella:       { name: 'Mozzarella',        category: 'Dairy',    unit: 'oz'     },
  'milk-2percent':  { name: '2% milk',           category: 'Dairy',    unit: 'cups'   },
  'brown-rice':     { name: 'Brown rice',        category: 'Grains',   unit: 'cups'   },
  quinoa:           { name: 'Quinoa',            category: 'Grains',   unit: 'cups'   },
  peas:             { name: 'Peas',              category: 'Produce',  unit: 'cups'   },
  corn:             { name: 'Corn',              category: 'Produce',  unit: 'cups'   },
  'green-beans':    { name: 'Green beans',       category: 'Produce',  unit: 'cups'   },
  grapes:           { name: 'Grapes',            category: 'Produce',  unit: 'cups'   },
  pear:             { name: 'Pears',             category: 'Produce',  unit: 'ea'     },
  mango:            { name: 'Mango',             category: 'Produce',  unit: 'ea'     },
  'oat-cereal':     { name: 'Oat cereal',        category: 'Grains',   unit: 'cups'   },
  'chicken-nuggets':{ name: 'Chicken nuggets',   category: 'Protein',  unit: 'pcs'    },
  'mac-cheese':     { name: 'Macaroni & cheese', category: 'Grains',   unit: 'cups'   },
  cucumber:         { name: 'Cucumber',          category: 'Produce',  unit: 'cups'   },
  tomato:           { name: 'Tomatoes',          category: 'Produce',  unit: 'ea'     },
  'bell-pepper':    { name: 'Bell peppers',      category: 'Produce',  unit: 'ea'     },
  cauliflower:      { name: 'Cauliflower',       category: 'Produce',  unit: 'cups'   },
  watermelon:       { name: 'Watermelon',        category: 'Produce',  unit: 'cups'   },
  cantaloupe:       { name: 'Cantaloupe',        category: 'Produce',  unit: 'cups'   },
  pineapple:        { name: 'Pineapple',         category: 'Produce',  unit: 'cups'   },
  kiwi:             { name: 'Kiwi',              category: 'Produce',  unit: 'ea'     },
  raspberries:      { name: 'Raspberries',       category: 'Produce',  unit: 'cups'   },
  peach:            { name: 'Peaches',           category: 'Produce',  unit: 'ea'     },
  plum:             { name: 'Plums',             category: 'Produce',  unit: 'ea'     },
  raisins:          { name: 'Raisins',           category: 'Produce',  unit: 'cups'   },
  applesauce:       { name: 'Applesauce',        category: 'Produce',  unit: 'cups'   },
  'cottage-cheese': { name: 'Cottage cheese',    category: 'Dairy',    unit: 'cups'   },
  hummus:           { name: 'Hummus',            category: 'Protein',  unit: 'tbsp'   },
  chickpeas:        { name: 'Chickpeas',         category: 'Protein',  unit: 'cups'   },
  edamame:          { name: 'Edamame',           category: 'Protein',  unit: 'cups'   },
  ham:              { name: 'Ham',               category: 'Protein',  unit: 'oz'     },
  cashews:          { name: 'Cashews',           category: 'Protein',  unit: 'oz'     },
  walnuts:          { name: 'Walnuts',           category: 'Protein',  unit: 'oz'     },
  butter:           { name: 'Butter',            category: 'Dairy',    unit: 'tsp'    },
  crackers:         { name: 'Saltine crackers',  category: 'Grains',   unit: 'ea'     },
  bagel:            { name: 'Bagels',            category: 'Grains',   unit: 'ea'     },
  waffle:           { name: 'Waffles',           category: 'Grains',   unit: 'ea'     },
  pancake:          { name: 'Pancakes',          category: 'Grains',   unit: 'ea'     },
  'graham-crackers':{ name: 'Graham crackers',   category: 'Grains',   unit: 'ea'     },
  couscous:         { name: 'Couscous',          category: 'Grains',   unit: 'cups'   },
  cherries:         { name: 'Cherries',          category: 'Produce',  unit: 'cups'   },
  blackberries:     { name: 'Blackberries',      category: 'Produce',  unit: 'cups'   },
  mandarin:         { name: 'Mandarin oranges',  category: 'Produce',  unit: 'ea'     },
  potato:           { name: 'Potatoes',          category: 'Produce',  unit: 'ea'     },
  zucchini:         { name: 'Zucchini',          category: 'Produce',  unit: 'cups'   },
  mushrooms:        { name: 'Mushrooms',         category: 'Produce',  unit: 'cups'   },
  romaine:          { name: 'Romaine lettuce',   category: 'Produce',  unit: 'cups'   },
  celery:           { name: 'Celery',            category: 'Produce',  unit: 'stalks' },
  asparagus:        { name: 'Asparagus',         category: 'Produce',  unit: 'cups'   },
  kale:             { name: 'Kale',              category: 'Produce',  unit: 'cups'   },
  cod:              { name: 'Cod',               category: 'Protein',  unit: 'oz'     },
  'kidney-beans':   { name: 'Kidney beans',      category: 'Protein',  unit: 'cups'   },
  'pinto-beans':    { name: 'Pinto beans',       category: 'Protein',  unit: 'cups'   },
  bacon:            { name: 'Bacon',             category: 'Protein',  unit: 'slices' },
  'hot-dog':        { name: 'Hot dogs',          category: 'Protein',  unit: 'ea'     },
  'sunflower-seeds':{ name: 'Sunflower seeds',   category: 'Protein',  unit: 'oz'     },
  swiss:            { name: 'Swiss cheese',      category: 'Dairy',    unit: 'slices' },
  'cream-cheese':   { name: 'Cream cheese',      category: 'Dairy',    unit: 'tbsp'   },
  'string-cheese':  { name: 'String cheese',     category: 'Dairy',    unit: 'ea'     },
  'chocolate-milk': { name: 'Chocolate milk',    category: 'Dairy',    unit: 'cups'   },
  'white-bread':    { name: 'White bread',       category: 'Grains',   unit: 'slices' },
  tortilla:         { name: 'Flour tortillas',   category: 'Grains',   unit: 'ea'     },
  'english-muffin': { name: 'English muffins',   category: 'Grains',   unit: 'ea'     },
  popcorn:          { name: 'Popcorn',           category: 'Grains',   unit: 'cups'   },
  pretzels:         { name: 'Pretzels',          category: 'Grains',   unit: 'oz'     },
  'orange-juice':   { name: 'Orange juice',      category: 'Produce',  unit: 'cups'   },
  'apple-juice':    { name: 'Apple juice',       category: 'Produce',  unit: 'cups'   },
}

export const CATEGORY_ORDER: ShoppingCategory[] = ['Produce', 'Protein', 'Dairy', 'Grains', 'Other']

function key(childId: string): string {
  return `kidnutri_shopping_${childId}`
}

function staplesKey(childId: string): string {
  return `kidnutri_staples_${childId}`
}

function newId(): string {
  return Date.now().toString() + Math.random().toString(36).slice(2)
}

export async function getShoppingList(childId: string): Promise<ShoppingItem[]> {
  const raw = await AsyncStorage.getItem(key(childId))
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    // Normalize items that predate the qty / unit fields.
    return Array.isArray(parsed)
      ? parsed.map((i) => ({ qty: 1, unit: 'pcs', ...i }))
      : []
  } catch {
    return []
  }
}

async function persist(childId: string, items: ShoppingItem[]): Promise<ShoppingItem[]> {
  await AsyncStorage.setItem(key(childId), JSON.stringify(items))
  return items
}

export async function toggleItem(childId: string, itemId: string): Promise<ShoppingItem[]> {
  const items = await getShoppingList(childId)
  return persist(childId, items.map((i) => (i.id === itemId ? { ...i, checked: !i.checked } : i)))
}

export async function removeItem(childId: string, itemId: string): Promise<ShoppingItem[]> {
  const items = await getShoppingList(childId)
  return persist(childId, items.filter((i) => i.id !== itemId))
}

// Set an item's quantity. A qty of 0 (or less) removes it from the list.
export async function setItemQty(
  childId: string,
  itemId: string,
  qty: number
): Promise<ShoppingItem[]> {
  const items = await getShoppingList(childId)
  if (qty <= 0) return persist(childId, items.filter((i) => i.id !== itemId))
  return persist(childId, items.map((i) => (i.id === itemId ? { ...i, qty } : i)))
}

export async function clearChecked(childId: string): Promise<ShoppingItem[]> {
  const items = await getShoppingList(childId)
  return persist(childId, items.filter((i) => !i.checked))
}

export async function clearAll(childId: string): Promise<ShoppingItem[]> {
  return persist(childId, [])
}

// ── Staples (frequently-added items) ─────────────────────────────────────────

interface StapleRecord {
  name: string
  category: ShoppingCategory
  unit: string
  count: number
}

async function getStapleStore(childId: string): Promise<Record<string, StapleRecord>> {
  const raw = await AsyncStorage.getItem(staplesKey(childId))
  if (!raw) return {}
  try {
    return JSON.parse(raw)
  } catch {
    return {}
  }
}

async function pushStaple(
  childId: string,
  name: string,
  category: ShoppingCategory,
  unit: string
): Promise<void> {
  const store = await getStapleStore(childId)
  const k = name.toLowerCase()
  const prev = store[k]
  store[k] = { name, category, unit, count: (prev?.count ?? 0) + 1 }
  await AsyncStorage.setItem(staplesKey(childId), JSON.stringify(store))
}

// Returns top `limit` items that the user has added at least twice and that
// are not already on the current list — for the "Frequently added" quick-add strip.
export async function getStapleQuickAdd(
  childId: string,
  currentItems: ShoppingItem[],
  limit = 6
): Promise<{ name: string; category: ShoppingCategory; unit: string }[]> {
  const store = await getStapleStore(childId)
  const currentNames = new Set(currentItems.map((i) => i.name.toLowerCase()))
  return Object.values(store)
    .filter((s) => s.count >= 2 && !currentNames.has(s.name.toLowerCase()))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map(({ name, category, unit }) => ({ name, category, unit }))
}

// ── Add items ─────────────────────────────────────────────────────────────────

export async function addCustomItem(
  childId: string,
  name: string,
  category: ShoppingCategory = 'Other',
  unit = 'pcs'
): Promise<ShoppingItem[]> {
  const items = await getShoppingList(childId)
  const trimmed = name.trim()
  const lower = trimmed.toLowerCase()
  // Always record toward the staple count so the quick-add strip surfaces the
  // item after ≥2 total adds (new item or qty bump both count).
  void pushStaple(childId, trimmed, category, unit)
  // Merge into an existing same-name, same-category row by bumping its qty.
  const existing = items.find(
    (i) => i.name.toLowerCase() === lower && i.category === category
  )
  if (existing) {
    return persist(
      childId,
      items.map((i) => (i.id === existing.id ? { ...i, qty: i.qty + 1 } : i))
    )
  }
  const item: ShoppingItem = { id: newId(), name: trimmed, category, unit, checked: false, qty: 1 }
  return persist(childId, [...items, item])
}

// Pure: count how many times each grocery item appears across the given meal
// recommendations, mapped through FOOD_META. Unmapped foods are skipped.
export function aggregateRecoQuantities(
  recos: MealReco[]
): { name: string; category: ShoppingCategory; unit: string; qty: number }[] {
  const counts = new Map<string, { name: string; category: ShoppingCategory; unit: string; qty: number }>()
  for (const reco of recos) {
    for (const item of reco.template.items) {
      const meta = FOOD_META[item.foodId]
      if (!meta) continue
      const existing = counts.get(meta.name)
      if (existing) {
        existing.qty += 1
      } else {
        counts.set(meta.name, { name: meta.name, category: meta.category, unit: meta.unit, qty: 1 })
      }
    }
  }
  return [...counts.values()]
}

// Merge desired quantities into the existing list using max-merge so repeated
// additions are idempotent rather than ever-growing.
// Returns the merged list and the count of net-new items added.
function mergeQuantities(
  existing: ShoppingItem[],
  desired: { name: string; category: ShoppingCategory; unit: string; qty: number }[]
): { result: ShoppingItem[]; addedCount: number } {
  const result = [...existing]
  let addedCount = 0
  for (const want of desired) {
    const lower = want.name.toLowerCase()
    const match = result.find((i) => i.name.toLowerCase() === lower)
    if (match) {
      match.qty = Math.max(match.qty, want.qty)
    } else {
      result.push({
        id: newId(),
        name: want.name,
        category: want.category,
        unit: want.unit,
        checked: false,
        qty: want.qty,
      })
      addedCount += 1
    }
  }
  return { result, addedCount }
}

// Add all ingredients from the given meal recommendations, aggregating duplicate
// foods into quantities and max-merging with anything already on the list.
// Returns the updated list and the exact count of net-new items added.
export async function addFromRecos(
  childId: string,
  recos: MealReco[]
): Promise<{ items: ShoppingItem[]; addedCount: number }> {
  const existing = await getShoppingList(childId)
  const desired = aggregateRecoQuantities(recos)
  const { result, addedCount } = mergeQuantities(existing, desired)
  const items = await persist(childId, result)
  return { items, addedCount }
}

// Pure: best-effort category for a free-text food name, matched against the
// known FOOD_META display names; falls back to 'Other'.
export function categorizeByName(name: string): ShoppingCategory {
  const lower = name.toLowerCase()
  for (const meta of Object.values(FOOD_META)) {
    const metaLower = meta.name.toLowerCase()
    if (metaLower === lower || lower.includes(metaLower) || metaLower.includes(lower)) {
      return meta.category
    }
  }
  return 'Other'
}

// Add the distinct foods chosen across a weekly meal plan, using the number of
// days each food appears as its quantity.
export async function addFromPlan(childId: string, plan: WeekPlan): Promise<ShoppingItem[]> {
  const foods = buildShoppingList(plan) // distinct food names across the week
  const desired = foods.map((name) => {
    let days = 0
    for (const day of Object.keys(plan)) {
      if ((plan[Number(day)] ?? []).includes(name)) days += 1
    }
    const category = categorizeByName(name)
    const unit =
      Object.values(FOOD_META).find((m) => m.name.toLowerCase() === name.toLowerCase())?.unit ??
      'pcs'
    return { name, category, unit, qty: Math.max(days, 1) }
  })
  const existing = await getShoppingList(childId)
  const { result } = mergeQuantities(existing, desired)
  return persist(childId, result)
}

// Pure: render the (unchecked) list as shareable plain text, grouped by aisle.
export function buildShoppingText(items: ShoppingItem[], childName: string): string {
  const owner = childName.trim() ? `${childName.trim()}'s` : 'Your'
  const lines: string[] = [`🛒 ${owner} shopping list`]
  for (const cat of CATEGORY_ORDER) {
    const catItems = items.filter((i) => i.category === cat && !i.checked)
    if (catItems.length === 0) continue
    lines.push('', cat)
    for (const i of catItems) {
      const qtyPart = i.qty > 1 ? ` ×${i.qty}` : ''
      const unitPart = i.unit && i.unit !== 'pcs' ? ` ${i.unit}` : ''
      lines.push(`- ${i.name}${qtyPart}${unitPart}`)
    }
  }
  return lines.join('\n')
}
