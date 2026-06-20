jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import { getGoal, setGoal, clearGoal, goalPace, WeightGoal } from './goals'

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

describe('goalPace', () => {
  // goal: gain 12.5 → 14 kg by 2026-09-01, created 2026-06-16 (~77 days).
  const NOW = new Date('2026-07-16T00:00:00.000Z') // 30 days in, 47 left

  it('reports on-pace when the trend projects to the target', () => {
    expect(goalPace(goal, 13.08, NOW)?.status).toBe('on-pace')
  })
  it('reports behind when the trend falls short', () => {
    expect(goalPace(goal, 12.7, NOW)?.status).toBe('behind')
  })
  it('reports ahead when the trend overshoots', () => {
    expect(goalPace(goal, 13.8, NOW)?.status).toBe('ahead')
  })
  it('returns null without a target date', () => {
    expect(goalPace({ ...goal, targetDate: undefined }, 13.08, NOW)).toBeNull()
  })
  it('returns null too soon to judge', () => {
    expect(goalPace(goal, 12.7, new Date('2026-06-19T00:00:00.000Z'))).toBeNull()
  })
  it('returns null with no movement yet', () => {
    expect(goalPace(goal, 12.5, NOW)).toBeNull()
  })
})
