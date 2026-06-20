import {
  mealsForChild,
  mealsBySlot,
  buildSampleDay,
  mealTotals,
  sampleDayCandidates,
  dayFit,
} from './mealLibrary'
import { MealTemplate } from '../data/mealTemplates'
import { FoodNutrition } from '../data/foodNutrition'
import { MealSlot } from './intake'

const tmpl = (
  id: string,
  time: MealSlot,
  opts: Partial<MealTemplate> = {}
): MealTemplate => ({
  id,
  name: id,
  time,
  minAgeMonths: 0,
  maxAgeMonths: 999,
  avoidAllergens: [],
  items: [{ foodId: 'x', servings: 1 }],
  ...opts,
})

const food = (id: string, cal: number, protein: number): FoodNutrition =>
  ({ id, name: id, serving: '1', calories: cal, protein } as FoodNutrition)

const BIRTH = '2019-01-01' // a few years old — inside the 0–999mo range

describe('mealsForChild', () => {
  it('drops meals outside the age range or containing an allergen', () => {
    const templates = [
      tmpl('ok', 'lunch'),
      tmpl('too-old', 'lunch', { minAgeMonths: 600 }),
      tmpl('milky', 'lunch', { avoidAllergens: ['milk'] }),
    ]
    const ids = mealsForChild(BIRTH, ['milk'], templates).map((m) => m.id)
    expect(ids).toEqual(['ok'])
  })
})

describe('mealsBySlot', () => {
  it('groups suitable meals by slot in order, omitting empty slots', () => {
    const templates = [tmpl('b', 'breakfast'), tmpl('d', 'dinner')]
    const groups = mealsBySlot(BIRTH, [], templates)
    expect(groups.map((g) => g.slot)).toEqual(['breakfast', 'dinner'])
  })

  it('excludes disliked meals', () => {
    const templates = [tmpl('keep', 'lunch'), tmpl('nope', 'lunch')]
    const ids = mealsForChild(BIRTH, [], templates, ['nope']).map((m) => m.id)
    expect(ids).toEqual(['keep'])
  })
})

describe('sampleDayCandidates', () => {
  const templates = [
    tmpl('b1', 'breakfast'),
    tmpl('b2', 'breakfast'),
    tmpl('l1', 'lunch'),
    tmpl('l-bad', 'lunch'),
  ]

  it('orders favourites first within a slot and drops dislikes', () => {
    const groups = sampleDayCandidates(
      BIRTH,
      [],
      { favorites: ['b2'], dislikes: ['l-bad'] },
      templates
    )
    const bfast = groups.find((g) => g.slot === 'breakfast')!
    expect(bfast.meals[0].id).toBe('b2') // favourite picked first
    const lunch = groups.find((g) => g.slot === 'lunch')!
    expect(lunch.meals.map((m) => m.id)).toEqual(['l1']) // disliked excluded
  })
})

describe('buildSampleDay', () => {
  const foods = [food('x', 100, 5), food('y', 200, 10)]
  const templates = [
    tmpl('b1', 'breakfast'),
    tmpl('b2', 'breakfast', { items: [{ foodId: 'y', servings: 1 }] }),
    tmpl('l1', 'lunch'),
    tmpl('d1', 'dinner'),
    tmpl('s1', 'snack'),
  ]

  it('picks one meal per available slot with day totals', () => {
    const day = buildSampleDay(BIRTH, [], 0, foods, templates)
    expect(day.meals.map((m) => m.time)).toEqual(['breakfast', 'lunch', 'dinner', 'snack'])
    expect(day.calories).toBeGreaterThan(0)
  })

  it('is deterministic per seed and shuffles when the seed changes', () => {
    const a = buildSampleDay(BIRTH, [], 0, foods, templates)
    const again = buildSampleDay(BIRTH, [], 0, foods, templates)
    const shuffled = buildSampleDay(BIRTH, [], 1, foods, templates)
    expect(again.meals[0].id).toBe(a.meals[0].id) // stable
    expect(shuffled.meals[0].id).not.toBe(a.meals[0].id) // two breakfasts → rotates
  })
})

describe('dayFit', () => {
  it('labels light / on track / hearty by % of target', () => {
    expect(dayFit(700, 1000)).toEqual({ pct: 70, label: 'Light' })
    expect(dayFit(1000, 1000)).toEqual({ pct: 100, label: 'On track' })
    expect(dayFit(1300, 1000)).toEqual({ pct: 130, label: 'Hearty' })
  })
  it('returns null without a usable target', () => {
    expect(dayFit(1000, 0)).toBeNull()
  })
})

describe('mealTotals', () => {
  it('sums the meal nutrition from its items', () => {
    const foods = [food('x', 100, 5)]
    const totals = mealTotals(tmpl('m', 'lunch', { items: [{ foodId: 'x', servings: 2 }] }), foods)
    expect(totals.calories).toBe(200)
    expect(totals.protein).toBe(10)
  })
})
