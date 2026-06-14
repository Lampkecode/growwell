// Short, practical, age-appropriate tips for parents. Aligned with general
// NHS / AAP / Dietary Guidelines advice.
export interface TipBand {
  minMonths: number
  maxMonths: number
  tips: string[]
}

export const TIP_BANDS: TipBand[] = [
  {
    minMonths: 0,
    maxMonths: 6,
    tips: [
      'Feed on demand — early hunger cues like rooting and hand-to-mouth come before crying.',
      'Breastfed babies are often advised to take a daily vitamin D supplement. Ask your doctor.',
      'Hold off on solids, water, and juice until around 6 months.',
    ],
  },
  {
    minMonths: 7,
    maxMonths: 12,
    tips: [
      'Offer iron-rich foods at most meals — iron needs peak in the second half of the first year.',
      'Introduce common allergens early and one at a time, watching for reactions.',
      'Let your baby self-feed soft finger foods to build chewing and coordination.',
      'No honey until after the first birthday — it can cause infant botulism.',
    ],
  },
  {
    minMonths: 13,
    maxMonths: 47,
    tips: [
      "Toddler appetites swing day to day — that's normal. Offer healthy options; don't force.",
      'Serve water or milk rather than juice or sugary drinks.',
      'It can take 10 or more tries before a child accepts a new food — keep offering.',
    ],
  },
  {
    minMonths: 48,
    maxMonths: 107,
    tips: [
      'Aim for about half the plate to be fruit and vegetables.',
      'Make water the default drink at meals and snacks.',
      'Kids eat more of what they help prepare — involve them in cooking.',
    ],
  },
  {
    minMonths: 108,
    maxMonths: 167,
    tips: [
      'Bones build fastest around now — keep calcium and vitamin D high.',
      'Limit sugary drinks and avoid energy drinks entirely.',
      'Regular family meals are linked to healthier eating patterns.',
    ],
  },
  {
    minMonths: 168,
    maxMonths: 228,
    tips: [
      'Iron needs rise for teens — especially girls who have started their periods.',
      'Even a small breakfast helps focus and steadies energy through the morning.',
      'Most teens fall short on calcium — dairy or fortified alternatives help.',
    ],
  },
]
