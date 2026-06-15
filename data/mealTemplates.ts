import { Allergen } from '../types'

export interface MealTemplate {
  id: string
  name: string
  time: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  minAgeMonths: number
  maxAgeMonths: number
  avoidAllergens: Allergen[]
  items: { foodId: string; servings: number }[]
}

export const MEAL_TEMPLATES: MealTemplate[] = [
  // ── Breakfast ────────────────────────────────────────────────────────────
  {
    id: 'bfast-oatmeal-banana',
    name: 'Oatmeal with banana & milk',
    time: 'breakfast',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['wheat', 'milk'],
    items: [
      { foodId: 'oatmeal', servings: 1 },
      { foodId: 'banana', servings: 1 },
      { foodId: 'milk-whole', servings: 1 },
    ],
  },
  {
    id: 'bfast-eggs-toast',
    name: 'Scrambled eggs & toast',
    time: 'breakfast',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['eggs', 'wheat'],
    items: [
      { foodId: 'egg', servings: 2 },
      { foodId: 'bread-wheat', servings: 2 },
    ],
  },
  {
    id: 'bfast-yogurt-strawberry',
    name: 'Yogurt & strawberries',
    time: 'breakfast',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['milk'],
    items: [
      { foodId: 'yogurt-plain', servings: 1 },
      { foodId: 'strawberries', servings: 1 },
    ],
  },
  {
    id: 'bfast-yogurt-blueberry',
    name: 'Yogurt & blueberries',
    time: 'breakfast',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['milk'],
    items: [
      { foodId: 'yogurt-plain', servings: 1 },
      { foodId: 'blueberries', servings: 1 },
    ],
  },
  // ── Lunch ─────────────────────────────────────────────────────────────────
  {
    id: 'lunch-pb-banana',
    name: 'Peanut butter & banana sandwich',
    time: 'lunch',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['peanuts', 'wheat'],
    items: [
      { foodId: 'bread-wheat', servings: 2 },
      { foodId: 'peanut-butter', servings: 2 },
      { foodId: 'banana', servings: 1 },
    ],
  },
  {
    id: 'lunch-chicken-rice',
    name: 'Chicken & rice bowl',
    time: 'lunch',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: [],
    items: [
      { foodId: 'chicken-breast', servings: 1 },
      { foodId: 'rice-white', servings: 1 },
      { foodId: 'broccoli', servings: 1 },
    ],
  },
  {
    id: 'lunch-avocado-egg-toast',
    name: 'Avocado egg toast',
    time: 'lunch',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['eggs', 'wheat'],
    items: [
      { foodId: 'bread-wheat', servings: 2 },
      { foodId: 'avocado', servings: 1 },
      { foodId: 'egg', servings: 1 },
    ],
  },
  {
    id: 'lunch-cheese-carrot',
    name: 'Cheese, carrot & bread',
    time: 'lunch',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['milk', 'wheat'],
    items: [
      { foodId: 'cheddar', servings: 2 },
      { foodId: 'carrot', servings: 2 },
      { foodId: 'bread-wheat', servings: 1 },
    ],
  },
  {
    id: 'lunch-lentil-rice',
    name: 'Lentil soup & rice',
    time: 'lunch',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: [],
    items: [
      { foodId: 'lentils', servings: 1 },
      { foodId: 'rice-white', servings: 1 },
      { foodId: 'carrot', servings: 1 },
    ],
  },
  // ── Dinner ────────────────────────────────────────────────────────────────
  {
    id: 'dinner-salmon-sweet-potato',
    name: 'Salmon & sweet potato',
    time: 'dinner',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['fish'],
    items: [
      { foodId: 'salmon', servings: 1 },
      { foodId: 'sweet-potato', servings: 1 },
      { foodId: 'spinach', servings: 1 },
    ],
  },
  {
    id: 'dinner-chicken-pasta',
    name: 'Chicken pasta',
    time: 'dinner',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['wheat'],
    items: [
      { foodId: 'chicken-breast', servings: 1 },
      { foodId: 'pasta', servings: 1 },
      { foodId: 'spinach', servings: 1 },
    ],
  },
  {
    id: 'dinner-beef-rice',
    name: 'Beef & rice bowl',
    time: 'dinner',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: [],
    items: [
      { foodId: 'ground-beef', servings: 1 },
      { foodId: 'rice-white', servings: 1 },
      { foodId: 'carrot', servings: 1 },
    ],
  },
  {
    id: 'dinner-lentil-spinach',
    name: 'Lentils & rice with spinach',
    time: 'dinner',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: [],
    items: [
      { foodId: 'lentils', servings: 1 },
      { foodId: 'rice-white', servings: 1 },
      { foodId: 'spinach', servings: 1 },
    ],
  },
  {
    id: 'dinner-tofu-rice',
    name: 'Tofu stir-fry & rice',
    time: 'dinner',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['soy'],
    items: [
      { foodId: 'tofu', servings: 1 },
      { foodId: 'rice-white', servings: 1 },
      { foodId: 'broccoli', servings: 1 },
    ],
  },
  {
    id: 'dinner-black-bean-rice',
    name: 'Black bean rice bowl',
    time: 'dinner',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: [],
    items: [
      { foodId: 'black-beans', servings: 1 },
      { foodId: 'rice-white', servings: 1 },
      { foodId: 'avocado', servings: 1 },
    ],
  },
  // ── Snacks ────────────────────────────────────────────────────────────────
  {
    id: 'snack-apple-pb',
    name: 'Apple & peanut butter',
    time: 'snack',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['peanuts'],
    items: [
      { foodId: 'apple', servings: 1 },
      { foodId: 'peanut-butter', servings: 1 },
    ],
  },
  {
    id: 'snack-almonds-blueberries',
    name: 'Almonds & blueberries',
    time: 'snack',
    minAgeMonths: 36,
    maxAgeMonths: 999,
    avoidAllergens: ['tree_nuts'],
    items: [
      { foodId: 'almonds', servings: 1 },
      { foodId: 'blueberries', servings: 1 },
    ],
  },
  {
    id: 'snack-milk-banana',
    name: 'Milk & banana',
    time: 'snack',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['milk'],
    items: [
      { foodId: 'milk-whole', servings: 1 },
      { foodId: 'banana', servings: 1 },
    ],
  },
  {
    id: 'snack-yogurt-orange',
    name: 'Yogurt & orange',
    time: 'snack',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['milk'],
    items: [
      { foodId: 'yogurt-plain', servings: 1 },
      { foodId: 'orange', servings: 1 },
    ],
  },

  // ── More variety ──────────────────────────────────────────────────────────
  // Breakfast
  {
    id: 'bfast-oatmeal-blueberry',
    name: 'Oatmeal with blueberries & milk',
    time: 'breakfast',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['wheat', 'milk'],
    items: [
      { foodId: 'oatmeal', servings: 1 },
      { foodId: 'blueberries', servings: 1 },
      { foodId: 'milk-whole', servings: 1 },
    ],
  },
  {
    id: 'bfast-cheesy-eggs',
    name: 'Cheesy scrambled eggs',
    time: 'breakfast',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['eggs', 'milk'],
    items: [
      { foodId: 'egg', servings: 2 },
      { foodId: 'cheddar', servings: 1 },
    ],
  },
  {
    id: 'bfast-avocado-toast',
    name: 'Avocado toast',
    time: 'breakfast',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['wheat'],
    items: [
      { foodId: 'bread-wheat', servings: 2 },
      { foodId: 'avocado', servings: 1 },
    ],
  },
  {
    id: 'bfast-yogurt-banana-almond',
    name: 'Yogurt with banana & almonds',
    time: 'breakfast',
    minAgeMonths: 36,
    maxAgeMonths: 999,
    avoidAllergens: ['milk', 'tree_nuts'],
    items: [
      { foodId: 'yogurt-plain', servings: 1 },
      { foodId: 'banana', servings: 1 },
      { foodId: 'almonds', servings: 1 },
    ],
  },
  // Lunch
  {
    id: 'lunch-egg-veg-rice',
    name: 'Egg & broccoli rice',
    time: 'lunch',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['eggs'],
    items: [
      { foodId: 'egg', servings: 1 },
      { foodId: 'rice-white', servings: 1 },
      { foodId: 'broccoli', servings: 1 },
    ],
  },
  {
    id: 'lunch-egg-cheese-sandwich',
    name: 'Egg & cheese sandwich',
    time: 'lunch',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['wheat', 'eggs', 'milk'],
    items: [
      { foodId: 'bread-wheat', servings: 2 },
      { foodId: 'egg', servings: 1 },
      { foodId: 'cheddar', servings: 1 },
    ],
  },
  {
    id: 'lunch-blackbean-avocado-wrap',
    name: 'Black bean & avocado wrap',
    time: 'lunch',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['wheat'],
    items: [
      { foodId: 'bread-wheat', servings: 1 },
      { foodId: 'black-beans', servings: 1 },
      { foodId: 'avocado', servings: 1 },
    ],
  },
  {
    id: 'lunch-chicken-sweet-potato',
    name: 'Chicken & sweet potato',
    time: 'lunch',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: [],
    items: [
      { foodId: 'chicken-breast', servings: 1 },
      { foodId: 'sweet-potato', servings: 1 },
      { foodId: 'broccoli', servings: 1 },
    ],
  },
  // Dinner
  {
    id: 'dinner-salmon-rice-broccoli',
    name: 'Salmon, rice & broccoli',
    time: 'dinner',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['fish'],
    items: [
      { foodId: 'salmon', servings: 1 },
      { foodId: 'rice-white', servings: 1 },
      { foodId: 'broccoli', servings: 1 },
    ],
  },
  {
    id: 'dinner-beef-sweet-potato',
    name: 'Beef & sweet potato',
    time: 'dinner',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: [],
    items: [
      { foodId: 'ground-beef', servings: 1 },
      { foodId: 'sweet-potato', servings: 1 },
      { foodId: 'spinach', servings: 1 },
    ],
  },
  {
    id: 'dinner-chicken-broccoli-pasta',
    name: 'Chicken & broccoli pasta',
    time: 'dinner',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['wheat'],
    items: [
      { foodId: 'chicken-breast', servings: 1 },
      { foodId: 'pasta', servings: 1 },
      { foodId: 'broccoli', servings: 1 },
    ],
  },
  {
    id: 'dinner-blackbean-spinach-rice',
    name: 'Black bean & spinach rice',
    time: 'dinner',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: [],
    items: [
      { foodId: 'black-beans', servings: 1 },
      { foodId: 'rice-white', servings: 1 },
      { foodId: 'spinach', servings: 1 },
    ],
  },
  // Snacks
  {
    id: 'snack-cheese-apple',
    name: 'Cheese & apple',
    time: 'snack',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['milk'],
    items: [
      { foodId: 'cheddar', servings: 1 },
      { foodId: 'apple', servings: 1 },
    ],
  },
  {
    id: 'snack-yogurt-blueberry',
    name: 'Yogurt & blueberries',
    time: 'snack',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['milk'],
    items: [
      { foodId: 'yogurt-plain', servings: 1 },
      { foodId: 'blueberries', servings: 1 },
    ],
  },
  {
    id: 'snack-carrot-cheese',
    name: 'Carrot & cheese',
    time: 'snack',
    minAgeMonths: 12,
    maxAgeMonths: 999,
    avoidAllergens: ['milk'],
    items: [
      { foodId: 'carrot', servings: 1 },
      { foodId: 'cheddar', servings: 1 },
    ],
  },
]
