// Curated, hand-vetted links to authoritative child-nutrition resources. These
// are external pages from trusted public-health organisations (NHS, CDC, AAP /
// HealthyChildren, WHO, USDA/HHS, NIH) — GrowWell never authors medical claims
// itself. Every URL was confirmed to resolve at the time of writing; prefer
// stable canonical/topic pages over deep links that rot.

export type ArticleTopic =
  | 'Feeding by age'
  | 'Healthy eating'
  | 'Picky eating & mealtimes'
  | 'Food safety & allergies'
  | 'Growth & weight'
  | 'Adults & seniors'

export interface Article {
  title: string
  source: string
  url: string
  topic: ArticleTopic
}

// Display order for the topic sections on the Learn screen.
export const ARTICLE_TOPICS: ArticleTopic[] = [
  'Feeding by age',
  'Healthy eating',
  'Picky eating & mealtimes',
  'Food safety & allergies',
  'Growth & weight',
  'Adults & seniors',
]

export const ARTICLES: Article[] = [
  // ── Feeding by age ─────────────────────────────────────────────────────────
  {
    title: 'Weaning: introducing solid foods',
    source: 'NHS Start for Life',
    url: 'https://www.nhs.uk/start-for-life/baby/weaning/',
    topic: 'Feeding by age',
  },
  {
    title: 'Starting solid foods',
    source: 'AAP HealthyChildren',
    url: 'https://www.healthychildren.org/English/ages-stages/baby/feeding-nutrition/Pages/Starting-Solid-Foods.aspx',
    topic: 'Feeding by age',
  },
  {
    title: 'Infant & toddler nutrition (0–24 months)',
    source: 'CDC',
    url: 'https://www.cdc.gov/infant-toddler-nutrition/',
    topic: 'Feeding by age',
  },
  {
    title: 'Baby feeding & nutrition by stage',
    source: 'AAP HealthyChildren',
    url: 'https://www.healthychildren.org/English/ages-stages/baby/feeding-nutrition/',
    topic: 'Feeding by age',
  },

  // ── Healthy eating ─────────────────────────────────────────────────────────
  {
    title: 'Dietary Guidelines for Americans',
    source: 'USDA & HHS',
    url: 'https://www.dietaryguidelines.gov/',
    topic: 'Healthy eating',
  },
  {
    title: 'Healthier Families: easy ways to eat well',
    source: 'NHS',
    url: 'https://www.nhs.uk/healthier-families/',
    topic: 'Healthy eating',
  },
  {
    title: 'Vitamin & mineral recommendations',
    source: 'NIH Office of Dietary Supplements',
    url: 'https://ods.od.nih.gov/HealthInformation/nutrientrecommendations.aspx',
    topic: 'Healthy eating',
  },
  {
    title: 'Tips to support healthy routines for kids & teens',
    source: 'CDC',
    url: 'https://www.cdc.gov/healthy-weight-growth/tips-parents-caregivers/',
    topic: 'Healthy eating',
  },

  // ── Picky eating & mealtimes ───────────────────────────────────────────────
  {
    title: '10 tips for parents of picky eaters',
    source: 'AAP HealthyChildren',
    url: 'https://www.healthychildren.org/English/ages-stages/toddler/nutrition/Pages/Picky-Eaters.aspx',
    topic: 'Picky eating & mealtimes',
  },
  {
    title: 'Fussy eaters',
    source: 'NHS',
    url: 'https://www.nhs.uk/conditions/baby/weaning-and-feeding/fussy-eaters/',
    topic: 'Picky eating & mealtimes',
  },
  {
    title: 'Helping a picky eater try more foods',
    source: 'AAP HealthyChildren',
    url: 'https://www.healthychildren.org/English/tips-tools/ask-the-pediatrician/Pages/How-Do-I-Help-My-Picky-Eater-Try-More-Foods.aspx',
    topic: 'Picky eating & mealtimes',
  },
  {
    title: 'Toddler food & feeding',
    source: 'AAP HealthyChildren',
    url: 'https://www.healthychildren.org/English/healthy-living/growing-healthy/Pages/toddler-food-and-feeding.aspx',
    topic: 'Picky eating & mealtimes',
  },

  // ── Food safety & allergies ────────────────────────────────────────────────
  {
    title: 'Food allergies in children',
    source: 'AAP HealthyChildren',
    url: 'https://www.healthychildren.org/English/healthy-living/nutrition/Pages/Food-Allergies-in-Children.aspx',
    topic: 'Food safety & allergies',
  },
  {
    title: 'Food allergies in babies & young children',
    source: 'NHS',
    url: 'https://www.nhs.uk/conditions/baby/weaning-and-feeding/food-allergies-in-babies-and-young-children/',
    topic: 'Food safety & allergies',
  },
  {
    title: 'Choking prevention for babies & children',
    source: 'AAP HealthyChildren',
    url: 'https://www.healthychildren.org/English/health-issues/injuries-emergencies/Pages/Choking-Prevention.aspx',
    topic: 'Food safety & allergies',
  },
  {
    title: 'Managing food allergies at school',
    source: 'AAP HealthyChildren',
    url: 'https://www.healthychildren.org/English/ages-stages/gradeschool/school/Pages/managing-food-allergies-at-school-information-for-families.aspx',
    topic: 'Food safety & allergies',
  },

  // ── Growth & weight ────────────────────────────────────────────────────────
  {
    title: 'Growth charts explained',
    source: 'CDC',
    url: 'https://www.cdc.gov/growthcharts/',
    topic: 'Growth & weight',
  },
  {
    title: 'Child growth standards',
    source: 'WHO',
    url: 'https://www.who.int/tools/child-growth-standards',
    topic: 'Growth & weight',
  },
  {
    title: 'Childhood obesity & healthy weight',
    source: 'AAP HealthyChildren',
    url: 'https://www.healthychildren.org/English/health-issues/conditions/obesity/Pages/default.aspx',
    topic: 'Growth & weight',
  },
  {
    title: 'Child & teen BMI calculator',
    source: 'CDC',
    url: 'https://www.cdc.gov/bmi/child-teen-calculator/index.html',
    topic: 'Growth & weight',
  },

  // ── Adults & seniors ───────────────────────────────────────────────────────
  {
    title: 'MyPlate for adults',
    source: 'USDA MyPlate',
    url: 'https://www.myplate.gov/life-stages/adults',
    topic: 'Adults & seniors',
  },
  {
    title: 'MyPlate for older adults',
    source: 'USDA MyPlate',
    url: 'https://www.myplate.gov/life-stages/older-adults',
    topic: 'Adults & seniors',
  },
  {
    title: 'Healthy eating as you age',
    source: 'NIH National Institute on Aging',
    url: 'https://www.nia.nih.gov/health/healthy-eating-nutrition-and-diet/healthy-eating-aging',
    topic: 'Adults & seniors',
  },
  {
    title: 'Eat well — a balanced diet',
    source: 'NHS',
    url: 'https://www.nhs.uk/live-well/eat-well/',
    topic: 'Adults & seniors',
  },
]
