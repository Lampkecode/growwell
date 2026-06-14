import AsyncStorage from '@react-native-async-storage/async-storage'
import { MealReco } from './mealRecommend'

export type ShoppingCategory = 'Produce' | 'Protein' | 'Dairy' | 'Grains' | 'Other'

export interface ShoppingItem {
  id: string
  name: string
  category: ShoppingCategory
  checked: boolean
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

export async function getShoppingList(childId: string): Promise<ShoppingItem[]> {
  const raw = await AsyncStorage.getItem(key(childId))
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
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
  const item: ShoppingItem = {
    id: Date.now().toString() + Math.random().toString(36).slice(2),
    name: name.trim(),
    category,
    checked: false,
  }
  return persist(childId, [...items, item])
}

// Add all ingredients from the given meal recommendations, skipping duplicates already on the list.
export async function addFromRecos(childId: string, recos: MealReco[]): Promise<ShoppingItem[]> {
  const existing = await getShoppingList(childId)
  const taken = new Set(existing.map((i) => i.name.toLowerCase()))
  const added = new Set<string>()
  const newItems: ShoppingItem[] = []

  for (const reco of recos) {
    for (const item of reco.template.items) {
      const meta = FOOD_META[item.foodId]
      if (!meta) continue
      const lower = meta.name.toLowerCase()
      if (taken.has(lower) || added.has(lower)) continue
      added.add(lower)
      newItems.push({
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        name: meta.name,
        category: meta.category,
        checked: false,
      })
    }
  }

  return persist(childId, [...existing, ...newItems])
}
