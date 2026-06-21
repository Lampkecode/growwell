import { ArticleTopic, ARTICLE_TOPICS } from '../data/articles'
import { ageInMonths } from './nutrition'

// Topics relevant to a single age (months). Bands roughly track the app's life
// stages; Food safety stays relevant while there are young children around.
function topicsForMonths(m: number): ArticleTopic[] {
  if (m < 12) return ['Feeding by age', 'Food safety & allergies']
  if (m < 48) return ['Feeding by age', 'Picky eating & mealtimes', 'Food safety & allergies']
  if (m < 144) return ['Healthy eating', 'Picky eating & mealtimes', 'Growth & weight']
  if (m < 216) return ['Healthy eating', 'Growth & weight']
  return ['Adults & seniors', 'Healthy eating']
}

// The de-duplicated set of topics suggested for a household, returned in the
// canonical ARTICLE_TOPICS display order so the row reads consistently.
export function topicsForAges(birthDates: string[]): ArticleTopic[] {
  const wanted = new Set<ArticleTopic>()
  for (const bd of birthDates) {
    for (const t of topicsForMonths(ageInMonths(bd))) wanted.add(t)
  }
  return ARTICLE_TOPICS.filter((t) => wanted.has(t))
}
