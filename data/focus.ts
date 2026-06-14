import { Sex } from '../types'

export interface Focus {
  nutrient: string
  reason: string
}

interface FocusBand {
  minMonths: number
  maxMonths: number
  focus: Focus | { male: Focus; female: Focus }
}

// The nutrient most worth a parent's attention at each age, with why.
export const FOCUS_BANDS: FocusBand[] = [
  {
    minMonths: 0,
    maxMonths: 6,
    focus: {
      nutrient: 'Vitamin D',
      reason: 'breastfed babies usually need a daily vitamin D supplement — ask your doctor.',
    },
  },
  {
    minMonths: 7,
    maxMonths: 12,
    focus: {
      nutrient: 'Iron',
      reason: 'iron stores from birth run low now, so offer iron-rich foods every day.',
    },
  },
  {
    minMonths: 13,
    maxMonths: 47,
    focus: {
      nutrient: 'Iron',
      reason: 'toddlers are prone to low iron — include iron-rich foods and pair with vitamin C.',
    },
  },
  {
    minMonths: 48,
    maxMonths: 107,
    focus: {
      nutrient: 'Calcium',
      reason: 'bones are growing steadily — keep calcium and vitamin D up.',
    },
  },
  {
    minMonths: 108,
    maxMonths: 167,
    focus: {
      nutrient: 'Calcium',
      reason: 'bone mass builds fastest around now — calcium and vitamin D matter most.',
    },
  },
  {
    minMonths: 168,
    maxMonths: 228,
    focus: {
      male: {
        nutrient: 'Calcium & energy',
        reason: 'high energy and calcium needs fuel the teenage growth spurt.',
      },
      female: {
        nutrient: 'Iron',
        reason: 'iron needs are highest for menstruating teens — include iron-rich foods.',
      },
    },
  },
]

export function resolveFocus(
  band: FocusBand['focus'],
  sex: Sex
): Focus {
  return 'nutrient' in band ? band : band[sex]
}
