jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  buildCustomFood,
  getCustomFoods,
  addCustomFood,
  removeCustomFood,
  updateCustomFood,
  isCustomFood,
} from './customFoods'
import { sumIntake } from './intakeTotals'

beforeEach(async () => {
  await AsyncStorage.clear()
})

describe('buildCustomFood', () => {
  it('fills name + calories + protein and zeroes unknown micros', () => {
    const f = buildCustomFood({ name: '  Steak  ', calories: 207.4, protein: 23.2 })
    expect(f.name).toBe('Steak')
    expect(f.calories).toBe(207)
    expect(f.protein).toBe(23.2)
    expect(f.serving).toBe('1 serving')
    expect(f.calcium).toBe(0)
    expect(f.iron).toBe(0)
    expect(isCustomFood(f.id)).toBe(true)
  })

  it('defaults protein to 0 and clamps negatives', () => {
    const f = buildCustomFood({ name: 'Soda', calories: -5 })
    expect(f.protein).toBe(0)
    expect(f.calories).toBe(0)
  })

  it('carries optional macros (e.g. from a scan) and leaves other micros at 0', () => {
    const f = buildCustomFood({
      name: 'Cereal',
      calories: 120,
      protein: 3,
      fat: 1.5,
      carbs: 24,
      fiber: 2,
      sodium: 140,
    })
    expect(f.fat).toBe(1.5)
    expect(f.carbs).toBe(24)
    expect(f.fiber).toBe(2)
    expect(f.sodium).toBe(140)
    expect(f.calcium).toBe(0)
    expect(f.vitaminD).toBe(0)
  })
})

describe('storage', () => {
  it('adds and reads back custom foods', async () => {
    await addCustomFood({ name: 'Steak', calories: 207, protein: 23 })
    const list = await getCustomFoods()
    expect(list).toHaveLength(1)
    expect(list[0].name).toBe('Steak')
  })

  it('removes by id', async () => {
    const a = await addCustomFood({ name: 'A', calories: 100 })
    await addCustomFood({ name: 'B', calories: 200 })
    const after = await removeCustomFood(a.id)
    expect(after).toHaveLength(1)
    expect(after[0].name).toBe('B')
  })

  it('updates values in place, keeping the id', async () => {
    const a = await addCustomFood({ name: 'Stew', calories: 200, protein: 5 })
    const b = await addCustomFood({ name: 'Other', calories: 50 })
    const after = await updateCustomFood(a.id, { name: 'Beef stew', calories: 240, protein: 9 })
    const edited = after.find((f) => f.id === a.id)!
    expect(edited.id).toBe(a.id) // id preserved
    expect(edited.name).toBe('Beef stew')
    expect(edited.calories).toBe(240)
    expect(edited.protein).toBe(9)
    expect(after.find((f) => f.id === b.id)?.name).toBe('Other') // others untouched
    expect(after).toHaveLength(2)
  })
})

describe('custom foods count in intake totals', () => {
  it('contributes its calories/protein when merged with the catalogue', async () => {
    const steak = await addCustomFood({ name: 'Steak', calories: 207, protein: 23 })
    const all = await getCustomFoods()
    const totals = sumIntake([{ foodId: steak.id, servings: 2 }], all)
    expect(totals.calories).toBe(414)
    expect(totals.protein).toBe(46)
  })
})
