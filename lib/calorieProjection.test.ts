import { getCalorieProjection } from './calorieProjection'

describe('getCalorieProjection', () => {
  it('returns null before 7am', () => {
    expect(getCalorieProjection(200, 1400, 6)).toBeNull()
    expect(getCalorieProjection(0, 1400, 0)).toBeNull()
  })

  it('returns null for a zero target', () => {
    expect(getCalorieProjection(200, 0, 12)).toBeNull()
  })

  it('returns on-track at noon with proportional intake', () => {
    // At noon (hour 12): elapsed = (12-7)/13 ≈ 0.385, expected ≈ 539 of 1400
    // intake = 550 is close to expected → on-track
    const result = getCalorieProjection(550, 1400, 12)
    expect(result?.status).toBe('on-track')
    expect(result?.badge).toBe('On pace')
  })

  it('returns ahead when intake well exceeds expected pace', () => {
    // At noon, expected ≈ 539; intake 900 > 539 * 1.3 ≈ 701 → ahead
    const result = getCalorieProjection(900, 1400, 12)
    expect(result?.status).toBe('ahead')
  })

  it('returns behind when intake is well below expected pace', () => {
    // At 3pm (hour 15): elapsed = 8/13 ≈ 0.615, expected ≈ 861
    // intake 300 < 861 * 0.75 ≈ 646 → behind
    const result = getCalorieProjection(300, 1400, 15)
    expect(result?.status).toBe('behind')
  })

  it('returns over when intake exceeds 110% of target', () => {
    const result = getCalorieProjection(1600, 1400, 14)
    expect(result?.status).toBe('over')
    expect(result?.badge).toBe('Over goal')
  })

  it('does not flag behind too early in the eating window (< 20% elapsed)', () => {
    // At 7am (hour 7): elapsed = 0/13 = 0 → on-track even with zero intake
    const result = getCalorieProjection(0, 1400, 7)
    expect(result?.status).toBe('on-track')
  })

  it('returns on-track at 8pm with full day eaten', () => {
    // elapsed clamped to 1; intake = target → on-track
    const result = getCalorieProjection(1400, 1400, 20)
    expect(result?.status).toBe('on-track')
  })
})
