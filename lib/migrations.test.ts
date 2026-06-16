jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  runMigrations,
  getSchemaVersion,
  CURRENT_SCHEMA_VERSION,
  SCHEMA_VERSION_KEY,
} from './migrations'

const CHILDREN_KEY = 'kidnutri_children'

beforeEach(async () => {
  await AsyncStorage.clear()
})

describe('schema migrations', () => {
  it('reports no version before the first run', async () => {
    expect(await getSchemaVersion()).toBeNull()
  })

  it('stamps the current version on a fresh install', async () => {
    await runMigrations()
    expect(await getSchemaVersion()).toBe(CURRENT_SCHEMA_VERSION)
  })

  it('adopts existing pre-versioning data without touching it', async () => {
    const existing = JSON.stringify([{ id: '1', name: 'Ada' }])
    await AsyncStorage.setItem(CHILDREN_KEY, existing)

    await runMigrations()

    // Versioned now, and the original data is left intact for read-time backfill.
    expect(await getSchemaVersion()).toBe(CURRENT_SCHEMA_VERSION)
    expect(await AsyncStorage.getItem(CHILDREN_KEY)).toBe(existing)
  })

  it('is idempotent — running twice keeps the same version and data', async () => {
    const existing = JSON.stringify([{ id: '1', name: 'Ada' }])
    await AsyncStorage.setItem(CHILDREN_KEY, existing)

    await runMigrations()
    await runMigrations()

    expect(await getSchemaVersion()).toBe(CURRENT_SCHEMA_VERSION)
    expect(await AsyncStorage.getItem(CHILDREN_KEY)).toBe(existing)
  })

  it('re-stamps a corrupt version value', async () => {
    await AsyncStorage.setItem(SCHEMA_VERSION_KEY, 'not-a-number')
    expect(await getSchemaVersion()).toBeNull()

    await runMigrations()
    expect(await getSchemaVersion()).toBe(CURRENT_SCHEMA_VERSION)
  })
})
