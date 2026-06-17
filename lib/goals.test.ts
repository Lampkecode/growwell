jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import { getGoal, setGoal, clearGoal, WeightGoal } from './goals'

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
