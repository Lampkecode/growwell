jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import { getGoal, setGoal, clearGoal, goalProjection, WeightGoal } from './goals'

const goal: WeightGoal = {
  targetWeightKg: 14,
  startWeightKg: 12.5,
  targetDate: '2026-09-01',
  createdAt: '2026-06-16T00:00:00.000Z',
}

beforeEach(async () => {
  await AsyncStorage.clear()
})

describe('weight goals', () => {
  it('returns null when no goal is set', async () => {
    expect(await getGoal('c1')).toBeNull()
  })

  it('round-trips a goal', async () => {
    await setGoal('c1', goal)
    expect(await getGoal('c1')).toEqual(goal)
  })

  it('can be cleared', async () => {
    await setGoal('c1', goal)
    await clearGoal('c1')
    expect(await getGoal('c1')).toBeNull()
  })

  it('keeps children separate', async () => {
    await setGoal('a', goal)
    expect(await getGoal('b')).toBeNull()
    expect(await getGoal('a')).toEqual(goal)
  })

  it('ignores malformed stored data', async () => {
    await AsyncStorage.setItem('kidnutri_goal_c1', '{not json')
    expect(await getGoal('c1')).toBeNull()
  })
})

describe('goalProjection', () => {
  const NOW = new Date('2026-07-01T00:00:00.000Z')
  const pt = (date: string, weight_kg: number) => ({ date, weight_kg })

  // A weight-loss goal: 90 → 80 kg.
  const lose = (date?: string): WeightGoal => ({
    targetWeightKg: 80,
    startWeightKg: 90,
    targetDate: date,
    createdAt: '2026-06-01T00:00:00.000Z',
  })

  it('is direction-aware (lose vs gain)', () => {
    expect(goalProjection(lose(), [], 88, NOW).direction).toBe('lose')
    const gain: WeightGoal = { targetWeightKg: 14, startWeightKg: 12.5, createdAt: '2026-06-01T00:00:00.000Z' }
    expect(goalProjection(gain, [], 13, NOW).direction).toBe('gain')
  })

  it('needs ≥2 readings spanning enough time', () => {
    expect(goalProjection(lose('2026-12-01'), [pt('2026-06-01', 90)], 90, NOW).verdict).toBe('insufficient')
    // two readings only 3 days apart → not enough time signal
    const tight = [pt('2026-06-28', 89), pt('2026-07-01', 88)]
    expect(goalProjection(lose('2026-12-01'), tight, 88, NOW).verdict).toBe('insufficient')
  })

  it('on-track: losing fast enough to reach the target by the date', () => {
    const ms = [pt('2026-06-01', 90), pt('2026-06-15', 89), pt('2026-07-01', 87.5)]
    const r = goalProjection(lose('2026-12-01'), ms, 87.5, NOW)
    expect(r.verdict).toBe('on-track')
    expect(r.tone).toBe('good')
    expect(r.ratePerWeekKg).toBeLessThan(0) // losing
    expect(r.projectedKg).not.toBeNull()
    expect(r.projectedKg!).toBeLessThanOrEqual(80)
  })

  it('slow: heading the right way but short of the goal by the date', () => {
    const ms = [pt('2026-06-01', 90), pt('2026-07-01', 89.5)] // only -0.5 in a month
    const r = goalProjection(lose('2026-09-01'), ms, 89.5, NOW)
    expect(r.verdict).toBe('slow')
    expect(r.tone).toBe('warn')
    expect(r.projectedKg!).toBeGreaterThan(80)
  })

  it('stalled: weight essentially flat', () => {
    const ms = [pt('2026-06-01', 90), pt('2026-07-01', 89.95)]
    const r = goalProjection(lose('2026-12-01'), ms, 89.95, NOW)
    expect(r.verdict).toBe('stalled')
    expect(r.tone).toBe('warn')
  })

  it('reverse: moving away from the target', () => {
    const ms = [pt('2026-06-01', 90), pt('2026-07-01', 91)] // gaining on a lose goal
    const r = goalProjection(lose('2026-12-01'), ms, 91, NOW)
    expect(r.verdict).toBe('reverse')
    expect(r.tone).toBe('bad')
    expect(r.ratePerWeekKg).toBeGreaterThan(0)
  })

  it('reached: already at/past the target', () => {
    expect(goalProjection(lose('2026-12-01'), [pt('2026-06-01', 90)], 79, NOW).verdict).toBe('reached')
  })

  it('undated: gives an ETA when heading toward the target', () => {
    const ms = [pt('2026-06-01', 90), pt('2026-07-01', 87.5)] // ~-2.5/mo
    const r = goalProjection(lose(undefined), ms, 87.5, NOW)
    expect(r.verdict).toBe('on-track')
    expect(r.projectedKg).toBeNull()
    expect(r.etaDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(r.etaDate! > '2026-07-01').toBe(true)
  })

  it('gain goal that is losing reads as reverse', () => {
    const gain: WeightGoal = { targetWeightKg: 14, startWeightKg: 12.5, targetDate: '2026-12-01', createdAt: '2026-06-01T00:00:00.000Z' }
    const ms = [pt('2026-06-01', 12.5), pt('2026-07-01', 12)]
    const r = goalProjection(gain, ms, 12, NOW)
    expect(r.direction).toBe('gain')
    expect(r.verdict).toBe('reverse')
  })
})
