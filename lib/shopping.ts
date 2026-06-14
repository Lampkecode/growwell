import AsyncStorage from '@react-native-async-storage/async-storage'
import { MealReco } from './mealRecommend'
import { WeekPlan, buildShoppingList } from './mealPlanner'

export type ShoppingCategory = 'Produce' | 'Protein' | 'Dairy' | 'Grains' | 'Other'

export interface ShoppingItem {
  id: string
  name: string
  category: ShoppingCategory
  checked: boolean
  qty: number
}

// Maps food IDs from foodNutrition.ts to human-readable names and aisle categories.
export const FOOD_META: Record<string, { name: string; category: ShoppingCategory }> = {
  apple:            { name: 'Apples',            category: 'Produce'  },
  banana:           { name: 'Bananas',           category: 'Produce'  },
  strawberries:     { name: 'Strawberries',      category: 'Produce'  },
  blueberries:      { name: 'Blueberries',       category: 'Produce'  },
  orange:           { name: 'Oranges',           category: 'Produce'  },
  avocado:          { name: 'Avocado',           category: 'Produce'  },
  broccoli:         { name: 'Broccoli',          category: 'Produce'  },
  carrot:           { name: 'Carrots',           category: 'Produce'  },
  spinach:          { name: 'Spinach',           category: 'Produce'  },
  'sweet-potato':   { name: 'Sweet potato',      category: 'Produce'  },
  egg:              { name: 'Eggs',              category: 'Protein'  },
  'chicken-breast': { name: 'Chicken breast',    category: 'Protein'  },
  'ground-beef':    { name: 'Ground beef',       category: 'Protein'  },
  salmon:           { name: 'Salmon',            category: 'Protein'  },
  tofu:             { name: 'Tofu',              category: 'Protein'  },
  lentils:          { name: 'Lentils',           category: 'Protein'  },
  'black-beans':    { name: 'Black beans',       category: 'Protein'  },
  'peanut-butter':  { name: 'Peanut butter',     category: 'Protein'  },
  almonds:          { name: 'Almonds',           category: 'Protein'  },
  'milk-whole':     { name: 'Whole milk',        category: 'Dairy'    },
  'yogurt-plain':   { name: 'Plain yogurt',      category: 'Dairy'    },
  cheddar:          { name: 'Cheddar cheese',    category: 'Dairy'    },
  oatmeal:          { name: 'Oats',              category: 'Grains'   },
  'bread-wheat':    { name: 'Whole wheat bread', category: 'Grains'   },
  pasta:            { name: 'Pasta',             category: 'Grains'   },
  'rice-white':     { name: 'White rice',        category: 'Grains'   },
}

export const CATEGORY_ORDER: ShoppingCategory[] = ['Produce', 'Protein', 'Dairy', 'Grains', 'Other']

function key(childId: string): string {
  return `kidnutri_shopping_${childId}`
}

function newId(): string {
  return Date.now().toString() + Math.random().toString(36).slice(2)
}

export async function getShoppingList(childId: string): Promise<ShoppingItem[]> {
  const raw = await AsyncStorage.getItem(key(childId))
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    // Normalize older items that predate the `qty` field.
    return Array.isArray(parsed) ? parsed.map((i) => ({ ...i, qty: i.qty ?? 1 })) : []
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
  if (qty <= 0) {
    return persist(childId, items.filter((i) => i.id !== itemId))
  }
  return persist(childId, items.map((i) => (i.id === itemId ? { ...i, qty } : i)))
}

export async function clearChecked(childId: string): Promise<ShoppingItem[]> {
  const items = await getShoppingList(childId)
  return persist(childId, items.filter((i) => !i.checked))
}

export async function clearAll(childId: string): Promise<ShoppingItem[]> {
  return persist(childId, [])
}

export async function addCustomItem(
  childId: string,
  name: string,
  category: ShoppingCategory = 'Other'
): Promise<ShoppingItem[]> {
  const items = await getShoppingList(childId)
  const trimmed = name.trim()
  const lower = trimmed.toLowerCase()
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
  const item: ShoppingItem = { id: newId(), name: trimmed, category, checked: false, qty: 1 }
  return persist(childId, [...items, item])
}

// Pure: count how many times each grocery item appears across the given meal
// recommendations, mapped through FOOD_META. Unmapped foods are skipped.
export function aggregateRecoQuantities(
  recos: MealReco[]
): { name: string; category: ShoppingCategory; qty: number }[] {
  const counts = new Map<string, { name: string; category: ShoppingCategory; qty: number }>()
  for (const reco of recos) {
    for (const item of reco.template.items) {
      const meta = FOOD_META[item.foodId]
      if (!meta) continue
      const existing = counts.get(meta.name)
      if (existing) {
        existing.qty += 1
      } else {
        counts.set(meta.name, { name: meta.name, category: meta.category, qty: 1 })
      }
    }
  }
  return [...counts.values()]
}

// Merge desired quantities into the existing list using max-merge so repeated
// additions are idempotent rather than ever-growing.
function mergeQuantities(
  existing: ShoppingItem[],
  desired: { name: string; category: ShoppingCategory; qty: number }[]
): ShoppingItem[] {
  const result = [...existing]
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
        checked: false,
        qty: want.qty,
      })
    }
  }
  return result
}

// Add all ingredients from the given meal recommendations, aggregating duplicate
// foods into quantities and max-merging with anything already on the list.
export async function addFromRecos(childId: string, recos: MealReco[]): Promise<ShoppingItem[]> {
  const existing = await getShoppingList(childId)
  const desired = aggregateRecoQuantities(recos)
  return persist(childId, mergeQuantities(existing, desired))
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
    return { name, category: categorizeByName(name), qty: Math.max(days, 1) }
  })
  const existing = await getShoppingList(childId)
  return persist(childId, mergeQuantities(existing, desired))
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
      lines.push(`- ${i.name}${i.qty > 1 ? ` ×${i.qty}` : ''}`)
    }
  }
  return lines.join('\n')
}
