jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import { getRecommendedMeals, computeMealNutrition } from './mealRecommend'
import { MEAL_TEMPLATES, MealTemplate } from '../data/mealTemplates'
import { FOODS, FoodNutrition } from '../data/foodNutrition'
import { NutritionNeeds } from '../types'

// Minimal NutritionNeeds fixture
const needs: NutritionNeeds = {
  ageGroup: '4–8',
  isUnderTwo: false,
  calories: 1400,
  protein: 19,
  fatMin: 25,
  fatMax: 35,
  carbs: 130,
  fiber: 25,
  water: 1.2,
  calcium: 1000,
  iron: 10,
  vitaminD: 600,
  vitaminA: 400,
  vitaminC: 25,
  zinc: 5,
  potassium: 2300,
  saturatedFatMax: null,
  addedSugarMax: null,
  sodiumLimit: null,
}

// A 4-year-old (48 months)
const birthDate4yr = (() => {
  const d = new Date()
  d.setFullYear(d.getFullYear() - 4)
  return d.toISOString().slice(0, 10)
})()

// An infant (6 months)
const birthDate6mo = (() => {
  const d = new Date()
  d.setMonth(d.getMonth() - 6)
  return d.toISOString().slice(0, 10)
})()

describe('computeMealNutrition', () => {
  it('sums calories and protein from food DB', () => {
    const template = MEAL_TEMPLATES.find((t) => t.id === 'bfast-oatmeal-banana')!
    const { calories, protein } = computeMealNutrition(template, FOODS)
    // oatmeal(151.6) + banana(105) + milk(148.8) ≈ 405
    expect(calories).toBeGreaterThan(390)
    expect(calories).toBeLessThan(420)
    expect(protein).toBeGreaterThan(12)
  })

  it('returns zero for unknown food IDs', () => {
    const fake: MealTemplate = {
      id: 'fake',
      name: 'Fake',
      time: 'snack',
      minAgeMonths: 12,
      maxAgeMonths: 999,
      avoidAllergens: [],
      items: [{ foodId: 'nonexistent', servings: 1 }],
    }
    expect(computeMealNutrition(fake, FOODS)).toEqual({ calories: 0, protein: 0 })
  })
})

describe('getRecommendedMeals', () => {
  it('filters out templates for infants', () => {
    const recos = getRecommendedMeals(birthDate6mo, [], 0, 0, needs)
    // All templates have minAgeMonths: 12, so a 6-month-old gets nothing
    expect(recos).toHaveLength(0)
  })

  it('returns up to count results for an older child', () => {
    const recos = getRecommendedMeals(birthDate4yr, [], 500, 0, needs)
    expect(recos.length).toBeGreaterThan(0)
    expect(recos.length).toBeLessThanOrEqual(3)
  })

  it('excludes templates that match allergens', () => {
    // peanut-allergic child should not get peanut butter meals
    const recos = getRecommendedMeals(birthDate4yr, ['peanuts'], 500, 0, needs, undefined, 20)
    const hasPeanuts = recos.some((r) => r.template.avoidAllergens.includes('peanuts'))
    expect(hasPeanuts).toBe(false)
  })

  it('excludes multiple allergens', () => {
    const recos = getRecommendedMeals(
      birthDate4yr,
      ['milk', 'eggs', 'wheat'],
      500,
      0,
      needs,
      undefined,
      20
    )
    for (const r of recos) {
      expect(r.template.avoidAllergens).not.toContain('milk')
      expect(r.template.avoidAllergens).not.toContain('eggs')
      expect(r.template.avoidAllergens).not.toContain('wheat')
    }
  })

  it('each result has positive calories', () => {
    const recos = getRecommendedMeals(birthDate4yr, [], 500, 0, needs)
    for (const r of recos) {
      expect(r.calories).toBeGreaterThan(0)
    }
  })

  it('respects the count parameter', () => {
    const recos = getRecommendedMeals(birthDate4yr, [], 200, 0, needs, undefined, 2)
    expect(recos.length).toBeLessThanOrEqual(2)
  })
})

describe('getRecommendedMeals — scoring', () => {
  const mkFood = (id: string, calories: number, protein: number): FoodNutrition =>
    ({ id, name: id, serving: '1', calories, protein } as FoodNutrition)
  const mkTmpl = (
    id: string,
    time: MealTemplate['time'],
    foodId: string
  ): MealTemplate => ({
    id,
    name: id,
    time,
    minAgeMonths: 0,
    maxAgeMonths: 999,
    avoidAllergens: [],
    items: [{ foodId, servings: 1 }],
  })
  const customFoods = [
    mkFood('eq-a', 300, 0),
    mkFood('eq-b', 300, 0),
    mkFood('hi-pro', 300, 20),
    mkFood('lo-pro', 300, 5),
  ]

  it('boosts meals that match the current time of day', () => {
    const templates = [mkTmpl('A', 'breakfast', 'eq-a'), mkTmpl('B', 'dinner', 'eq-b')]
    const recos = getRecommendedMeals(
      birthDate4yr,
      [],
      0,
      0,
      needs,
      'breakfast',
      2,
      customFoods,
      templates
    )
    expect(recos[0].template.id).toBe('A') // equal cal/protein → time boost decides
  })

  it('ranks higher-protein meals first when there is a protein gap', () => {
    const templates = [mkTmpl('C', 'lunch', 'hi-pro'), mkTmpl('D', 'lunch', 'lo-pro')]
    const recos = getRecommendedMeals(
      birthDate4yr,
      [],
      0,
      0,
      needs,
      undefined,
      2,
      customFoods,
      templates
    )
    expect(recos[0].template.id).toBe('C')
  })
})
