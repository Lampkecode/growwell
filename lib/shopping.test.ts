jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  getShoppingList,
  addCustomItem,
  setItemQty,
  addFromRecos,
  addFromPlan,
  aggregateRecoQuantities,
  categorizeByName,
  buildShoppingText,
  ShoppingItem,
} from './shopping'
import { MealReco } from './mealRecommend'
import { MealTemplate } from '../data/mealTemplates'
import { WeekPlan } from './mealPlanner'

const CHILD = 'child-1'

beforeEach(async () => {
  await AsyncStorage.clear()
})

// Build a MealReco fixture from a list of foodIds.
function reco(...foodIds: string[]): MealReco {
  const template: MealTemplate = {
    id: 'test-' + foodIds.join('-'),
    name: 'Test meal',
    time: 'lunch',
    minAgeMonths: 0,
    maxAgeMonths: 999,
    avoidAllergens: [],
    items: foodIds.map((foodId) => ({ foodId, servings: 1 })),
  }
  return { template, calories: 0, protein: 0 }
}

describe('addCustomItem', () => {
  it('merges same name + category into one row with bumped qty', async () => {
    await addCustomItem(CHILD, 'Crackers', 'Other')
    const list = await addCustomItem(CHILD, 'crackers', 'Other')
    const rows = list.filter((i) => i.name.toLowerCase() === 'crackers')
    expect(rows).toHaveLength(1)
    expect(rows[0].qty).toBe(2)
  })

  it('keeps different categories as separate rows', async () => {
    await addCustomItem(CHILD, 'Crackers', 'Other')
    const list = await addCustomItem(CHILD, 'Crackers', 'Grains')
    const rows = list.filter((i) => i.name.toLowerCase() === 'crackers')
    expect(rows).toHaveLength(2)
  })
})

describe('aggregateRecoQuantities', () => {
  it('counts a food appearing across multiple meals', () => {
    const desired = aggregateRecoQuantities([
      reco('banana', 'oatmeal'),
      reco('banana', 'egg'),
      reco('unmapped-food'), // skipped, no FOOD_META entry
    ])
    const banana = desired.find((d) => d.name === 'Bananas')
    expect(banana?.qty).toBe(2)
    expect(desired.find((d) => d.name === 'Oats')?.qty).toBe(1)
    expect(desired.some((d) => d.name === 'unmapped-food')).toBe(false)
  })
})

describe('addFromRecos', () => {
  it('is idempotent under max-merge on a second identical call', async () => {
    const recos = [reco('banana'), reco('banana')]
    await addFromRecos(CHILD, recos)
    const list = await addFromRecos(CHILD, recos)
    const bananas = list.filter((i) => i.name === 'Bananas')
    expect(bananas).toHaveLength(1)
    expect(bananas[0].qty).toBe(2) // max(2, 2), not 4
  })
})

describe('setItemQty', () => {
  it('clamps to 0 by removing the item', async () => {
    const seeded = await addCustomItem(CHILD, 'Milk', 'Dairy')
    const id = seeded[0].id
    const list = await setItemQty(CHILD, id, 0)
    expect(list.find((i) => i.id === id)).toBeUndefined()
  })

  it('updates qty when positive', async () => {
    const seeded = await addCustomItem(CHILD, 'Milk', 'Dairy')
    const id = seeded[0].id
    const list = await setItemQty(CHILD, id, 3)
    expect(list.find((i) => i.id === id)?.qty).toBe(3)
  })
})

describe('categorizeByName', () => {
  it('maps known names to their aisle', () => {
    expect(categorizeByName('Bananas')).toBe('Produce')
    expect(categorizeByName('chicken breast')).toBe('Protein')
    expect(categorizeByName('Whole milk')).toBe('Dairy')
  })

  it('falls back to Other for unknown names', () => {
    expect(categorizeByName('Gummy bears')).toBe('Other')
  })
})

describe('addFromPlan', () => {
  it('counts day-occurrences as quantity', async () => {
    const plan: WeekPlan = {
      0: ['Bananas', 'Eggs'],
      1: ['Bananas'],
      2: ['Bananas'],
    }
    const list = await addFromPlan(CHILD, plan)
    expect(list.find((i) => i.name === 'Bananas')?.qty).toBe(3)
    expect(list.find((i) => i.name === 'Eggs')?.qty).toBe(1)
  })
})

describe('buildShoppingText', () => {
  const items: ShoppingItem[] = [
    { id: '1', name: 'Bananas', category: 'Produce', checked: false, qty: 3 },
    { id: '2', name: 'Eggs', category: 'Protein', checked: false, qty: 1 },
    { id: '3', name: 'Cheddar cheese', category: 'Dairy', checked: true, qty: 1 },
  ]

  it('groups by aisle and shows ×N only when qty > 1', () => {
    const text = buildShoppingText(items, 'Emma')
    expect(text).toContain("🛒 Emma's shopping list")
    expect(text).toContain('Produce')
    expect(text).toContain('- Bananas ×3')
    expect(text).toContain('- Eggs')
    expect(text).not.toContain('- Eggs ×1')
  })

  it('omits checked-off items', () => {
    const text = buildShoppingText(items, 'Emma')
    expect(text).not.toContain('Cheddar cheese')
    expect(text).not.toContain('Dairy')
  })

  it('uses "Your" when no child name is given', () => {
    const text = buildShoppingText(items, '')
    expect(text).toContain('🛒 Your shopping list')
  })
})
