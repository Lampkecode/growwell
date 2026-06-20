// Short, practical, age-appropriate tips. Aligned with general NHS / AAP /
// Dietary Guidelines advice. Bands are contiguous from birth and now cover
// adults and seniors too, so every profile gets a tip of the day.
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
      'A wet nappy every few hours is a good sign your baby is getting enough milk.',
      'Paced bottle-feeding lets your baby take breaks and stop when full.',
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
      'Skip added salt and sugar — babies need very little, and tastes form early.',
    ],
  },
  {
    minMonths: 13,
    maxMonths: 47,
    tips: [
      "Toddler appetites swing day to day — that's normal. Offer healthy options; don't force.",
      'Serve water or milk rather than juice or sugary drinks.',
      'It can take 10 or more tries before a child accepts a new food — keep offering.',
      'Offer small portions and let your toddler ask for more — it builds appetite awareness.',
      'Eat together when you can — toddlers copy the eating they see around them.',
    ],
  },
  {
    minMonths: 48,
    maxMonths: 107,
    tips: [
      'Aim for about half the plate to be fruit and vegetables.',
      'Make water the default drink at meals and snacks.',
      'Kids eat more of what they help prepare — involve them in cooking.',
      'Choose wholegrain bread, pasta, and cereal for steadier energy and fibre.',
      'Keep treats as occasional foods, not everyday ones — and skip them as rewards.',
    ],
  },
  {
    minMonths: 108,
    maxMonths: 167,
    tips: [
      'Bones build fastest around now — keep calcium and vitamin D high.',
      'Limit sugary drinks and avoid energy drinks entirely.',
      'Regular family meals are linked to healthier eating patterns.',
      'A balanced breakfast helps concentration through the school morning.',
      'Aim for at least 60 minutes of active play most days alongside good food.',
    ],
  },
  {
    minMonths: 168,
    maxMonths: 228,
    tips: [
      'Iron needs rise for teens — especially girls who have started their periods.',
      'Even a small breakfast helps focus and steadies energy through the morning.',
      'Most teens fall short on calcium — dairy or fortified alternatives help.',
      'Sports drinks are rarely needed — water covers most teen activity.',
      'Late-night snacking? Keep fruit and yoghurt handy instead of crisps and sweets.',
    ],
  },
  {
    minMonths: 229,
    maxMonths: 779,
    tips: [
      'Fill half your plate with vegetables and fruit at most meals.',
      'Swap refined grains for wholegrains to add fibre and stay fuller longer.',
      'Most adults get plenty of salt already — go easy on processed and takeaway foods.',
      'Stay hydrated through the day; thirst is an easy signal to miss when busy.',
      'Plan a couple of meatless meals a week with beans, lentils, or tofu.',
    ],
  },
  {
    minMonths: 780,
    maxMonths: 1560,
    tips: [
      'Protein needs stay high with age — include a source at each meal to protect muscle.',
      'Vitamin B12 absorption drops with age; fortified foods or a supplement can help.',
      'Thirst fades with age — sip fluids regularly even when you don’t feel thirsty.',
      'Vitamin D and calcium support bone strength — daily sunlight and dairy or alternatives help.',
      'Softer high-fibre foods like oats, beans, and stewed fruit keep digestion comfortable.',
    ],
  },
]
