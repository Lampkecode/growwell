// Short, parent-friendly explanations shown when a nutrient row is tapped.
// Kept factual and aligned with NHS / DRI / Dietary Guidelines public guidance.
export interface NutrientInfo {
  title: string
  body: string
  sources?: string
}

export const NUTRIENT_INFO: Record<string, NutrientInfo> = {
  Calories: {
    title: 'Calories (energy)',
    body: 'Energy fuels growth, play, and development. Needs rise with age and activity level. Most calories should come from nutrient-dense foods rather than sweets or sugary drinks.',
  },
  Protein: {
    title: 'Protein',
    body: 'Builds and repairs muscle, organs, and tissue and supports the immune system during growth. This target is scaled to your child’s weight.',
    sources: 'Eggs, dairy, beans, lentils, chicken, fish, tofu, nuts.',
  },
  Fat: {
    title: 'Fat',
    body: 'A concentrated energy source that is essential for brain development and for absorbing vitamins A, D, E, and K. Favour unsaturated fats.',
    sources: 'Avocado, olive oil, nuts, seeds, oily fish.',
  },
  Carbohydrates: {
    title: 'Carbohydrates',
    body: 'The body’s main energy source. Choose mostly whole grains, fruit, and vegetables over refined or sugary carbs.',
    sources: 'Oats, wholegrain bread, rice, potatoes, fruit.',
  },
  Fiber: {
    title: 'Fiber',
    body: 'Supports healthy digestion and helps prevent constipation, which is common in young children.',
    sources: 'Wholegrains, beans, fruit with skin, vegetables, nuts.',
  },
  Water: {
    title: 'Water',
    body: 'Keeps the body hydrated and regulates temperature. This figure is total water — including what comes from food. Offer water rather than sugary drinks, and more in hot weather or during activity.',
  },
  Calcium: {
    title: 'Calcium',
    body: 'Builds strong bones and teeth — especially important during growth spurts.',
    sources: 'Milk, yoghurt, cheese, fortified plant milks, leafy greens.',
  },
  Iron: {
    title: 'Iron',
    body: 'Carries oxygen in the blood and supports brain development. Deficiency is common in toddlers and menstruating teens. Pair plant sources with vitamin C to absorb more.',
    sources: 'Red meat, beans, lentils, fortified cereals, spinach.',
  },
  'Vitamin D': {
    title: 'Vitamin D',
    body: 'Helps the body absorb calcium for bone health and supports immunity. It is made by the skin in sunlight, so many children need a supplement — especially in winter.',
    sources: 'Oily fish, eggs, fortified foods.',
  },
  'Vitamin A': {
    title: 'Vitamin A',
    body: 'Supports vision, growth, healthy skin, and the immune system.',
    sources: 'Carrots, sweet potato, spinach, eggs, dairy.',
  },
  'Vitamin C': {
    title: 'Vitamin C',
    body: 'Supports the immune system, helps wounds heal, and boosts iron absorption from plant foods.',
    sources: 'Citrus fruit, berries, peppers, broccoli, tomatoes.',
  },
  Zinc: {
    title: 'Zinc',
    body: 'Important for growth, immune function, and wound healing.',
    sources: 'Meat, beans, nuts, seeds, wholegrains, dairy.',
  },
  Potassium: {
    title: 'Potassium',
    body: 'Helps regulate fluids and blood pressure and supports muscle and nerve function.',
    sources: 'Bananas, potatoes, beans, leafy greens, yoghurt.',
  },
  'Saturated fat': {
    title: 'Saturated fat',
    body: 'Eating too much over time can raise cholesterol. Aim to keep it below about 10% of daily calories for children aged 2 and over.',
    sources: 'Found in fatty and processed meats, butter, and fried foods.',
  },
  'Added sugars': {
    title: 'Added sugars',
    body: 'Sugars added during processing — not the natural sugars in whole fruit or plain milk. Under age 2, avoid them entirely; older children should stay under about 10% of daily calories.',
    sources: 'Mostly from sugary drinks, sweets, and desserts.',
  },
  Sodium: {
    title: 'Sodium (salt)',
    body: 'Too much sodium is linked to high blood pressure. Most of it comes from packaged and restaurant foods rather than the salt shaker.',
  },
}
