jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import { hasCompAccess, redeemCompCode, clearCompAccess, normalizeCode } from './compAccess'

beforeEach(async () => {
  await AsyncStorage.clear()
})

describe('normalizeCode', () => {
  it('trims and lowercases', () => {
    expect(normalizeCode('  BeachTrip  ')).toBe('beachtrip')
  })
})

describe('comp access', () => {
  it('starts with no access', async () => {
    expect(await hasCompAccess()).toBe(false)
  })

  it('grants access for the valid code (case/space-insensitive)', async () => {
    expect(await redeemCompCode('  BEACHTRIP ')).toBe(true)
    expect(await hasCompAccess()).toBe(true)
  })

  it('rejects an invalid code and grants nothing', async () => {
    expect(await redeemCompCode('wrongcode')).toBe(false)
    expect(await hasCompAccess()).toBe(false)
  })

  it('can be cleared', async () => {
    await redeemCompCode('beachtrip')
    await clearCompAccess()
    expect(await hasCompAccess()).toBe(false)
  })
})
