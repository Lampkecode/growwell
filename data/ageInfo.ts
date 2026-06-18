// Short, plain-language notes about what matters nutritionally at each life stage.
// Keyed by the exact AgeGroupGuideline label so the hub can look it up from the
// computed nutrition needs. General guidance — not medical advice.

export interface AgeInfo {
  stage: string // a friendly noun for the header (e.g. "Toddler")
  about: string // one or two sentences on this stage's nutrition
}

export const AGE_INFO: Record<string, AgeInfo> = {
  '0–6 months': {
    stage: 'Newborn',
    about:
      'Breast milk or formula provides everything your baby needs right now — no solid food or water yet.',
  },
  '7–12 months': {
    stage: 'Infant',
    about:
      'Solids begin alongside milk. Iron-rich first foods and a range of textures help build healthy eating habits.',
  },
  '1–3 years': {
    stage: 'Toddler',
    about:
      'Toddlers grow in spurts and eat small amounts — offer balanced meals and snacks. Appetites swing day to day, and that is normal.',
  },
  '4–8 years': {
    stage: 'Young child',
    about:
      'Steady growth and busy bodies. Aim for variety, plus calcium and iron for strong bones, and keep added sugar low.',
  },
  '9–13 years': {
    stage: 'Pre-teen',
    about:
      'Energy and calcium needs climb as a growth spurt approaches. Regular meals fuel school, sport, and rapid growth.',
  },
  '14–18 years': {
    stage: 'Teen',
    about:
      'Puberty drives high energy and nutrient needs — protein, calcium, and iron matter most. Girls need extra iron.',
  },
  '19–30 years': {
    stage: 'Adult',
    about:
      'Peak adult years. A varied diet with enough protein and sensible portions supports long-term health; iron and folate matter for women who may become pregnant.',
  },
  '31–50 years': {
    stage: 'Adult',
    about:
      'Maintaining a healthy weight and muscle is key. Plenty of fiber, calcium, and vitamin D support bone and heart health.',
  },
  '51–70 years': {
    stage: 'Older adult',
    about:
      'Needs shift with age — more calcium for women, steady protein to preserve muscle, and attention to vitamin D, B12, and fiber.',
  },
  '71+ years': {
    stage: 'Senior',
    about:
      'Appetite often dips while protein, calcium, and vitamin D needs rise. Smaller, nutrient-dense meals and staying hydrated help most.',
  },
}

export function getAgeInfo(label: string): AgeInfo | null {
  return AGE_INFO[label] ?? null
}
