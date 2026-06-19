// Example daily menus by age band — illustrative, not prescriptive. Portion
// sizes and exact foods should be adapted to the child's appetite, culture, and
// any allergies. Aligned with general NHS / Dietary Guidelines meal patterns.
export interface Meal {
  emoji: string
  name: string
  idea: string
}

export interface MealPlan {
  minMonths: number
  maxMonths: number
  intro: string
  portions: string
  meals: Meal[]
}

export const MEAL_PLANS: MealPlan[] = [
  {
    minMonths: 0,
    maxMonths: 6,
    intro: 'At this age, all nutrition comes from milk — there is no daily menu yet.',
    portions: 'Feed on demand — let your baby decide how much milk they need.',
    meals: [
      {
        emoji: '🍼',
        name: 'Milk feeds',
        idea: 'Breast milk or formula on demand, day and night. No solids, water, or other drinks.',
      },
    ],
  },
  {
    minMonths: 7,
    maxMonths: 12,
    intro: 'Soft first foods alongside usual milk feeds. No honey, no added salt or sugar.',
    portions: 'Start with 1–2 teaspoons and build up gradually as appetite grows.',
    meals: [
      { emoji: '🌅', name: 'Breakfast', idea: 'Iron-fortified baby cereal mixed with milk and a little mashed banana — or soft porridge with pureed pear.' },
      { emoji: '🍽️', name: 'Lunch', idea: 'Soft-cooked, mashed vegetables with pureed beans or chicken — or mashed lentils with soft carrot.' },
      { emoji: '🌙', name: 'Dinner', idea: 'Well-cooked soft pasta or rice with mashed veg and grated cheese — or mashed sweet potato with soft flaked fish (no bones).' },
      { emoji: '🍎', name: 'Snacks', idea: 'Mashed avocado or full-fat plain yoghurt — or soft fruit pieces. Plus milk feeds through the day.' },
    ],
  },
  {
    minMonths: 13,
    maxMonths: 47,
    intro: 'Three small meals and two snacks, cut into soft, choking-safe pieces.',
    portions: 'A toddler portion is about the size of their own fist — offer a little, then more if still hungry.',
    meals: [
      { emoji: '🌅', name: 'Breakfast', idea: 'Wholegrain toast with thin nut or seed butter and soft fruit — or porridge with mashed banana and milk.' },
      { emoji: '🍽️', name: 'Lunch', idea: 'Soft chicken or beans with cooked vegetables and rice — or a cheese and avocado sandwich with soft veg sticks.' },
      { emoji: '🌙', name: 'Dinner', idea: 'Flaked fish or lentils with mashed potato and soft greens — or soft pasta with tomato, veg, and grated cheese.' },
      { emoji: '🍎', name: 'Snacks', idea: 'Plain yoghurt, cheese cubes, or soft fruit — or wholegrain crackers with a thin smear of hummus.' },
    ],
  },
  {
    minMonths: 48,
    maxMonths: 107,
    intro: 'Balanced plates: about half fruit and veg, plus wholegrains, protein, and dairy.',
    portions: "Use the child's hand as a guide: a palm of protein, a fist of vegetables, a cupped hand of carbs.",
    meals: [
      { emoji: '🌅', name: 'Breakfast', idea: 'Porridge or wholegrain cereal with milk and berries — or eggs on wholegrain toast with fruit.' },
      { emoji: '🍽️', name: 'Lunch', idea: 'Wholegrain sandwich with chicken, egg, or beans, veg sticks, and fruit — or a rice bowl with chicken and vegetables.' },
      { emoji: '🌙', name: 'Dinner', idea: 'Fish, lean meat, or tofu with potatoes or rice and two vegetables — or a bean and vegetable pasta bake.' },
      { emoji: '🍎', name: 'Snacks', idea: 'Fruit, yoghurt, or a small handful of nuts and seeds — or wholegrain crackers with cheese.' },
    ],
  },
  {
    minMonths: 108,
    maxMonths: 167,
    intro: 'Bigger portions to fuel a growth spurt — prioritise calcium, vitamin D, and iron.',
    portions: 'Base meals on the plate model: half vegetables and fruit, a quarter protein, a quarter wholegrains.',
    meals: [
      { emoji: '🌅', name: 'Breakfast', idea: 'Oats or eggs on wholegrain toast, milk, and fruit — or yoghurt with granola, berries, and seeds.' },
      { emoji: '🍽️', name: 'Lunch', idea: 'Wholegrain wrap with chicken or beans, salad, cheese, and fruit — or a pasta salad with tuna and vegetables.' },
      { emoji: '🌙', name: 'Dinner', idea: 'Oily fish or lean meat/lentils with wholegrains and plenty of vegetables — or a stir-fry with tofu, rice, and mixed veg.' },
      { emoji: '🍎', name: 'Snacks', idea: 'Yoghurt, fruit, wholegrain crackers with cheese, or nuts — or a smoothie with milk, banana, and oats.' },
    ],
  },
  {
    minMonths: 168,
    maxMonths: 228,
    intro: 'High energy and nutrient needs — choose nutrient-dense foods over sugary drinks and fast food.',
    portions: 'Teen appetites are large during growth — keep portions generous but nutrient-dense; the plate model still applies.',
    meals: [
      { emoji: '🌅', name: 'Breakfast', idea: 'Eggs or overnight oats with milk, nuts, and fruit — or a wholegrain bagel with peanut butter and banana.' },
      { emoji: '🍽️', name: 'Lunch', idea: 'Grain bowl with chicken, beans, or tofu, leafy greens, and dressing — or a hearty wholegrain sandwich with salad and fruit.' },
      { emoji: '🌙', name: 'Dinner', idea: 'Oily fish (twice a week) or lean meat/legumes with wholegrains and vegetables — or a bean chilli with rice and salad.' },
      { emoji: '🍎', name: 'Snacks', idea: 'Greek yoghurt, fruit, nut butter on wholegrain toast, or trail mix — or milk with wholegrain crackers and cheese.' },
    ],
  },
  {
    minMonths: 229,
    maxMonths: 779,
    intro: 'Balanced plates for adults — about half vegetables and fruit, a quarter lean protein, a quarter wholegrains, with some dairy or fortified alternatives.',
    portions: 'Use your hand as a guide: a palm of protein, two fistfuls of vegetables, a cupped hand of carbs, and a thumb of healthy fats.',
    meals: [
      { emoji: '🌅', name: 'Breakfast', idea: 'Porridge with milk, berries, and nuts — or wholegrain toast with eggs and avocado.' },
      { emoji: '🍽️', name: 'Lunch', idea: 'A grain bowl or wholegrain sandwich with lean protein (chicken, beans, tofu, or tuna), plenty of salad, and fruit.' },
      { emoji: '🌙', name: 'Dinner', idea: 'Oily fish (about twice a week) or lean meat/legumes with wholegrains and two portions of vegetables.' },
      { emoji: '🍎', name: 'Snacks', idea: 'Greek yoghurt and fruit, hummus with veg sticks, or a small handful of nuts.' },
    ],
  },
  {
    minMonths: 780,
    maxMonths: 1440,
    intro: 'Smaller, nutrient-dense meals — appetite often dips while protein, calcium, vitamin D, B12, and fluids matter more. Soft, easy-to-chew options help.',
    portions: 'Aim for protein at every meal to protect muscle, and sip fluids through the day even if you do not feel thirsty.',
    meals: [
      { emoji: '🌅', name: 'Breakfast', idea: 'Porridge or eggs with wholegrain toast and fruit — fortified cereal with milk adds calcium and vitamin D.' },
      { emoji: '🍽️', name: 'Lunch', idea: 'Lentil or bean soup with wholegrain bread, or a soft chicken or fish salad — protein at midday helps maintain muscle.' },
      { emoji: '🌙', name: 'Dinner', idea: 'Flaked fish, soft-cooked meat, eggs, or beans with mashed potato or rice and well-cooked vegetables.' },
      { emoji: '🍎', name: 'Snacks', idea: 'Yoghurt, cheese and crackers, soft fruit, or a milky drink — and keep water nearby through the day.' },
    ],
  },
]
