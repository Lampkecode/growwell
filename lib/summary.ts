import { Child, NutritionNeeds } from '../types'
import { WeightGoal } from './goals'
import { bmi, describeAge } from './utils'

// Builds a plain-text summary of a child's daily targets, suitable for the
// system share sheet (e.g. to send to a paediatrician). An optional weight goal
// is appended when one is set.
export function buildSummary(child: Child, n: NutritionNeeds, goal?: WeightGoal | null): string {
  const lines: string[] = []
  lines.push('GrowWell — daily nutrition targets')
  lines.push('')

  const id: string[] = [
    child.name,
    describeAge(new Date(`${child.birth_date}T00:00:00`)),
    `${child.weight_kg} kg`,
  ]
  if (child.height_cm != null) {
    id.push(`${child.height_cm} cm`, `BMI ${bmi(child.weight_kg, child.height_cm)}`)
  }
  lines.push(id.join(' · '))
  lines.push('')

  lines.push(`Energy: ${n.calories} kcal/day`)
  lines.push(`Protein: ${n.protein} g`)
  lines.push(`Fat: ${n.fatMin === n.fatMax ? n.fatMin : `${n.fatMin}–${n.fatMax}`} g`)
  lines.push(`Carbs: ${n.carbs} g`)
  if (n.fiber != null) lines.push(`Fiber: ${n.fiber} g`)
  lines.push(`Water: ${n.water.toFixed(1)} L (~${Math.round(n.water / 0.236)} cups)`)
  lines.push(`Calcium: ${n.calcium} mg`)
  lines.push(`Iron: ${n.iron} mg`)
  lines.push(`Vitamin D: ${n.vitaminD} IU`)
  lines.push('')

  lines.push('Daily limits:')
  lines.push(
    `Saturated fat: ${n.saturatedFatMax != null ? `< ${n.saturatedFatMax} g` : 'minimise'}`
  )
  lines.push(
    `Added sugars: ${n.addedSugarMax != null ? `< ${n.addedSugarMax} g` : 'avoid (under age 2)'}`
  )
  if (n.sodiumLimit != null) lines.push(`Sodium: < ${n.sodiumLimit} mg`)
  lines.push('')

  if (goal) {
    const remaining = Math.round((goal.targetWeightKg - child.weight_kg) * 10) / 10
    const progress =
      remaining === 0
        ? 'reached 🎉'
        : `${Math.abs(remaining)} kg to ${remaining > 0 ? 'gain' : 'lose'}`
    lines.push('Weight goal:')
    lines.push(`Target ${goal.targetWeightKg} kg — currently ${child.weight_kg} kg (${progress})`)
    if (goal.targetDate) lines.push(`Target date: ${goal.targetDate}`)
    lines.push('')
  }

  lines.push(
    'Estimates based on the National Academies Dietary Reference Intakes and the Dietary Guidelines for Americans. Consult a paediatrician for personalised advice.'
  )

  return lines.join('\n')
}
