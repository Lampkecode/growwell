// Age-appropriate food suggestions, each tagged with the nutrients it supplies
// (labels match the nutrition panel) and the major allergens it contains
// (used to filter for a child's allergies).
//
// Guidance reflects standard paediatric advice (AAP / NHS / Dietary Guidelines):
//   - No solid foods before ~6 months; breast milk or formula only.
//   - No honey before 12 months (infant botulism risk).
//   - Cow's milk is not a main drink before 12 months (it may be used in foods).
//   - Offer soft, choking-safe textures to infants and toddlers; avoid whole
//     nuts, whole grapes, popcorn, and chunks of hard food.
//   - Introduce common allergens early and one at a time, per current guidance.
import { Allergen } from '../types'

export interface FoodItem {
  emoji: string
  name: string
  nutrients: string[] // labels matching the nutrition panel
  allergens: Allergen[]
  note?: string // preparation guidance
}

export interface AgeFoodGuide {
  minMonths: number
  maxMonths: number
  milkPrimary?: boolean
  safetyNote?: string
  foods: FoodItem[]
}

export const FOOD_GUIDE: AgeFoodGuide[] = [
  {
    minMonths: 0,
    maxMonths: 6,
    milkPrimary: true,
    safetyNote:
      'Breast milk or formula provides everything your baby needs right now. No solid foods or water until around 6 months — talk to your paediatrician about when to start.',
    foods: [],
  },
  {
    minMonths: 7,
    maxMonths: 12,
    safetyNote:
      'First foods stage. No honey before 12 months. No cow’s milk as a main drink yet. Offer smooth or soft mashed textures and avoid choking hazards (whole nuts, whole grapes, popcorn). Introduce common allergens early, one at a time.',
    foods: [
      {
        emoji: '🥣',
        name: 'Iron-fortified infant cereal',
        nutrients: ['Iron', 'Carbohydrates'],
        allergens: ['wheat'],
        note: 'Mix with milk to a smooth texture',
      },
      {
        emoji: '🍖',
        name: 'Pureed meat or chicken',
        nutrients: ['Iron', 'Protein'],
        allergens: [],
        note: 'Well-cooked and blended smooth',
      },
      {
        emoji: '🫘',
        name: 'Mashed beans or lentils',
        nutrients: ['Iron', 'Protein', 'Fiber'],
        allergens: [],
        note: 'Cooked soft and mashed',
      },
      {
        emoji: '🥑',
        name: 'Mashed avocado',
        nutrients: ['Fat'],
        allergens: [],
        note: 'Ripe and mashed',
      },
      {
        emoji: '🍌',
        name: 'Mashed banana',
        nutrients: ['Carbohydrates'],
        allergens: [],
        note: 'Ripe and mashed',
      },
      {
        emoji: '🥕',
        name: 'Soft-cooked vegetables',
        nutrients: ['Fiber'],
        allergens: [],
        note: 'Steamed until very soft, then mashed',
      },
      {
        emoji: '🥚',
        name: 'Well-cooked egg',
        nutrients: ['Protein'],
        allergens: ['eggs'],
        note: 'Fully cooked and mashed',
      },
      {
        emoji: '🥛',
        name: 'Full-fat plain yoghurt',
        nutrients: ['Calcium', 'Protein'],
        allergens: ['milk'],
        note: 'Unsweetened',
      },
    ],
  },
  {
    minMonths: 13,
    maxMonths: 47,
    safetyNote:
      'Toddlers can share family meals. Cut food into small, soft pieces and supervise eating — whole nuts, whole grapes, and popcorn are still choking hazards. Whole milk can now be a main drink.',
    foods: [
      {
        emoji: '🥛',
        name: 'Whole milk & dairy',
        nutrients: ['Calcium', 'Protein', 'Vitamin D'],
        allergens: ['milk'],
      },
      {
        emoji: '🥚',
        name: 'Eggs',
        nutrients: ['Protein', 'Vitamin D'],
        allergens: ['eggs'],
      },
      {
        emoji: '🍗',
        name: 'Soft cooked chicken or meat',
        nutrients: ['Iron', 'Protein'],
        allergens: [],
        note: 'Finely chopped',
      },
      {
        emoji: '🐟',
        name: 'Flaked soft fish',
        nutrients: ['Protein', 'Fat'],
        allergens: ['fish'],
        note: 'Check carefully for bones',
      },
      {
        emoji: '🫘',
        name: 'Beans & lentils',
        nutrients: ['Iron', 'Protein', 'Fiber'],
        allergens: [],
      },
      {
        emoji: '🥦',
        name: 'Soft vegetables',
        nutrients: ['Fiber'],
        allergens: [],
        note: 'Steamed and cut small',
      },
      {
        emoji: '🍓',
        name: 'Soft fruit',
        nutrients: ['Fiber', 'Carbohydrates'],
        allergens: [],
        note: 'Grapes quartered lengthways',
      },
      {
        emoji: '🥜',
        name: 'Smooth nut butter',
        nutrients: ['Protein', 'Fat'],
        allergens: ['peanuts', 'tree_nuts'],
        note: 'Thinly spread — never whole nuts',
      },
      {
        emoji: '🍞',
        name: 'Wholegrain bread & oats',
        nutrients: ['Carbohydrates', 'Fiber'],
        allergens: ['wheat'],
      },
    ],
  },
  {
    minMonths: 48,
    maxMonths: 107,
    safetyNote:
      'Build balanced plates: about half fruit and vegetables, with wholegrains, a protein, and dairy. Offer water and limit sugary drinks.',
    foods: [
      {
        emoji: '🥛',
        name: 'Milk, yoghurt & cheese',
        nutrients: ['Calcium', 'Protein', 'Vitamin D'],
        allergens: ['milk'],
      },
      {
        emoji: '🍗',
        name: 'Lean meat & poultry',
        nutrients: ['Iron', 'Protein'],
        allergens: [],
      },
      {
        emoji: '🐟',
        name: 'Fish (incl. oily fish)',
        nutrients: ['Protein', 'Fat', 'Vitamin D'],
        allergens: ['fish'],
      },
      {
        emoji: '🥚',
        name: 'Eggs',
        nutrients: ['Protein', 'Vitamin D'],
        allergens: ['eggs'],
      },
      {
        emoji: '🫘',
        name: 'Beans, lentils & tofu',
        nutrients: ['Iron', 'Protein', 'Fiber'],
        allergens: ['soy'],
      },
      {
        emoji: '🥦',
        name: 'Vegetables',
        nutrients: ['Fiber'],
        allergens: [],
      },
      {
        emoji: '🍎',
        name: 'Fresh fruit',
        nutrients: ['Fiber', 'Carbohydrates'],
        allergens: [],
      },
      {
        emoji: '🌾',
        name: 'Wholegrains',
        nutrients: ['Carbohydrates', 'Fiber'],
        allergens: ['wheat'],
      },
      {
        emoji: '🥜',
        name: 'Nuts & seeds',
        nutrients: ['Protein', 'Fat'],
        allergens: ['peanuts', 'tree_nuts', 'sesame'],
      },
    ],
  },
  {
    minMonths: 108,
    maxMonths: 167,
    safetyNote:
      'Growth speeds up before the teen years. Prioritise calcium and vitamin D for bones, and iron — especially for girls who have started their periods.',
    foods: [
      {
        emoji: '🥛',
        name: 'Milk, yoghurt & cheese',
        nutrients: ['Calcium', 'Protein', 'Vitamin D'],
        allergens: ['milk'],
      },
      {
        emoji: '🥬',
        name: 'Leafy greens',
        nutrients: ['Calcium', 'Iron', 'Fiber'],
        allergens: [],
      },
      {
        emoji: '🍗',
        name: 'Lean meat & poultry',
        nutrients: ['Iron', 'Protein'],
        allergens: [],
      },
      {
        emoji: '🐟',
        name: 'Oily fish',
        nutrients: ['Protein', 'Fat', 'Vitamin D'],
        allergens: ['fish'],
      },
      {
        emoji: '🫘',
        name: 'Beans, lentils & tofu',
        nutrients: ['Iron', 'Protein', 'Fiber'],
        allergens: ['soy'],
      },
      {
        emoji: '🥚',
        name: 'Eggs',
        nutrients: ['Protein', 'Vitamin D'],
        allergens: ['eggs'],
      },
      {
        emoji: '🌾',
        name: 'Wholegrains',
        nutrients: ['Carbohydrates', 'Fiber'],
        allergens: ['wheat'],
      },
      {
        emoji: '🥦',
        name: 'Fruit & vegetables',
        nutrients: ['Fiber', 'Carbohydrates'],
        allergens: [],
      },
      {
        emoji: '🥜',
        name: 'Nuts & seeds',
        nutrients: ['Protein', 'Fat', 'Iron'],
        allergens: ['peanuts', 'tree_nuts', 'sesame'],
      },
    ],
  },
  {
    minMonths: 168,
    maxMonths: 228,
    safetyNote:
      'Teens need plenty of energy and nutrients. Keep calcium and vitamin D high for peak bone mass, and iron high — especially for menstruating teens. Choose nutrient-dense foods over sugary drinks and fast food.',
    foods: [
      {
        emoji: '🥛',
        name: 'Milk, yoghurt & cheese',
        nutrients: ['Calcium', 'Protein', 'Vitamin D'],
        allergens: ['milk'],
      },
      {
        emoji: '🍗',
        name: 'Lean meat & poultry',
        nutrients: ['Iron', 'Protein'],
        allergens: [],
      },
      {
        emoji: '🐟',
        name: 'Oily fish',
        nutrients: ['Protein', 'Fat', 'Vitamin D'],
        allergens: ['fish'],
      },
      {
        emoji: '🦐',
        name: 'Shellfish',
        nutrients: ['Protein', 'Iron'],
        allergens: ['shellfish'],
      },
      {
        emoji: '🫘',
        name: 'Beans, lentils & tofu',
        nutrients: ['Iron', 'Protein', 'Fiber'],
        allergens: ['soy'],
      },
      {
        emoji: '🥚',
        name: 'Eggs',
        nutrients: ['Protein', 'Vitamin D'],
        allergens: ['eggs'],
      },
      {
        emoji: '🥬',
        name: 'Leafy greens & vegetables',
        nutrients: ['Calcium', 'Iron', 'Fiber'],
        allergens: [],
      },
      {
        emoji: '🌾',
        name: 'Wholegrains',
        nutrients: ['Carbohydrates', 'Fiber'],
        allergens: ['wheat'],
      },
      {
        emoji: '🥜',
        name: 'Nuts, seeds & nut butter',
        nutrients: ['Protein', 'Fat', 'Iron'],
        allergens: ['peanuts', 'tree_nuts', 'sesame'],
      },
    ],
  },
]
