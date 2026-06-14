export type PaceStatus = 'on-track' | 'ahead' | 'behind' | 'over'

export interface CalorieProjection {
  status: PaceStatus
  projected: number
  message: string
  badge: string
}

// Eating window: 7am–8pm (13 hours).
// Returns null before 7am (too early to judge pace).
export function getCalorieProjection(
  intake: number,
  target: number,
  hour: number
): CalorieProjection | null {
  if (hour < 7 || target <= 0) return null

  const elapsed = Math.min((hour - 7) / 13, 1)
  const expected = target * elapsed
  const projected = elapsed > 0 ? Math.round(intake / elapsed) : 0

  if (intake > target * 1.1) {
    return { status: 'over', projected, badge: 'Over goal', message: "Over goal · that's okay sometimes" }
  }
  if (elapsed > 0 && intake > expected * 1.3) {
    return { status: 'ahead', projected, badge: 'Ahead of pace', message: 'Ahead of pace · great start!' }
  }
  if (elapsed > 0.2 && intake < expected * 0.75) {
    return { status: 'behind', projected, badge: 'Behind pace', message: 'Behind pace · a snack would help' }
  }
  return { status: 'on-track', projected, badge: 'On pace', message: 'On pace · keep going!' }
}
