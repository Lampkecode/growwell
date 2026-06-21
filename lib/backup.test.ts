jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

// Capture the written backup file in memory so export → import round-trips.
const mockFile = { json: '' }
jest.mock('expo-file-system/legacy', () => ({
  cacheDirectory: 'file:///cache/',
  writeAsStringAsync: jest.fn(async (_uri: string, data: string) => {
    mockFile.json = data
  }),
  readAsStringAsync: jest.fn(async () => mockFile.json),
}))
jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => {}),
}))
jest.mock('expo-document-picker', () => ({
  getDocumentAsync: jest.fn(async () => ({ canceled: false, assets: [{ uri: 'file:///cache/b.json' }] })),
}))

import AsyncStorage from '@react-native-async-storage/async-storage'
import { serializeBackup, parseBackup, exportData, importData, getLastBackupAt, backupDue, getBackupSummary } from './backup'

const child = { id: '1', name: 'Noah', sex: 'male', allergens: ['peanuts'], measurements: [] }
const fullStorage: Record<string, string> = {
  kidnutri_children: JSON.stringify([child]),
  kidnutri_settings: JSON.stringify({ weightUnit: 'lbs' }),
  'kidnutri_intake_1_2026-06-17': JSON.stringify([{ foodId: 'banana', servings: 1 }]),
  kidnutri_goal_1: JSON.stringify({ targetWeightKg: 14, startWeightKg: 12, createdAt: 'x' }),
  'kidnutri_sugar_1_2026-06-17': '22',
  'kidnutri_water_1_2026-06-17': '3',
  kidnutri_custom_foods: JSON.stringify([{ id: 'custom_a', name: 'Stew', calories: 200 }]),
}

beforeEach(async () => {
  await AsyncStorage.clear()
  mockFile.json = ''
})

describe('serialize / parse (full snapshot)', () => {
  it('round-trips every key, including the day-keyed history', () => {
    const parsed = parseBackup(serializeBackup(fullStorage))
    expect(parsed.childCount).toBe(1)
    expect(parsed.storage['kidnutri_intake_1_2026-06-17']).toBeDefined()
    expect(parsed.storage['kidnutri_goal_1']).toBeDefined()
    expect(parsed.storage['kidnutri_sugar_1_2026-06-17']).toBe('22')
    expect(parsed.storage['kidnutri_custom_foods']).toBeDefined()
  })

  it('never restores entitlement keys, even if present in the file', () => {
    const tampered = serializeBackup({ ...fullStorage, kidnutri_premium: '1', kidnutri_comp_access: 'beachtrip' })
    const parsed = parseBackup(tampered)
    expect(parsed.storage.kidnutri_premium).toBeUndefined()
    expect(parsed.storage.kidnutri_comp_access).toBeUndefined()
  })

  it('backfills missing fields on legacy (v1) profiles', () => {
    const legacy = JSON.stringify({
      version: 1,
      children: [{ id: 'x', parent_id: 'local', name: 'Old', birth_date: '2019-01-01', weight_kg: 18, created_at: '2025-01-01' }],
    })
    const parsed = parseBackup(legacy)
    const kids = JSON.parse(parsed.storage.kidnutri_children)
    expect(parsed.childCount).toBe(1)
    expect(kids[0].sex).toBe('male')
    expect(kids[0].allergens).toEqual([])
    expect(kids[0].measurements).toEqual([])
  })

  it('rejects files that are not valid backups', () => {
    expect(() => parseBackup('not json{')).toThrow()
    expect(() => parseBackup('{"foo":1}')).toThrow(/not a valid/)
  })
})

describe('export / import (IO round-trip)', () => {
  it('backs up the history and restores it losslessly, leaving entitlement alone', async () => {
    await AsyncStorage.multiSet([
      ...Object.entries(fullStorage),
      ['kidnutri_premium', '1'],
      ['kidnutri_comp_access', 'beachtrip'],
    ])

    await exportData()
    const file = JSON.parse(mockFile.json)
    expect(file.storage['kidnutri_intake_1_2026-06-17']).toBeDefined()
    expect(file.storage.kidnutri_goal_1).toBeDefined()
    // Entitlement is never written out.
    expect(file.storage.kidnutri_premium).toBeUndefined()
    expect(file.storage.kidnutri_comp_access).toBeUndefined()

    // Simulate a fresh device with only a stale key + entitlement present.
    await AsyncStorage.clear()
    await AsyncStorage.multiSet([
      ['kidnutri_children', JSON.stringify([])],
      ['kidnutri_stale_99', 'gone'],
      ['kidnutri_premium', '1'],
    ])

    const count = await importData()
    expect(count).toBe(1)
    expect(await AsyncStorage.getItem('kidnutri_intake_1_2026-06-17')).toBe(fullStorage['kidnutri_intake_1_2026-06-17'])
    expect(await AsyncStorage.getItem('kidnutri_goal_1')).toBe(fullStorage.kidnutri_goal_1)
    expect(await AsyncStorage.getItem('kidnutri_custom_foods')).toBe(fullStorage.kidnutri_custom_foods)
    // Stale (non-entitlement) key is cleared by the replace.
    expect(await AsyncStorage.getItem('kidnutri_stale_99')).toBeNull()
    // Entitlement is left exactly as it was.
    expect(await AsyncStorage.getItem('kidnutri_premium')).toBe('1')
  })

  it('records the last-backup date on export but never writes it into the file', async () => {
    await AsyncStorage.multiSet(Object.entries(fullStorage))
    expect(await getLastBackupAt()).toBeNull()

    await exportData()
    const stamp = await getLastBackupAt()
    expect(stamp).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    // The marker is device-local — it must not travel in the backup file, or a
    // restore would claim the new device was "backed up" already.
    expect(JSON.parse(mockFile.json).storage.kidnutri_last_backup_at).toBeUndefined()
  })

  it('does not restore a last-backup marker from a tampered file', () => {
    const tampered = serializeBackup({ ...fullStorage, kidnutri_last_backup_at: '2000-01-01' })
    expect(parseBackup(tampered).storage.kidnutri_last_backup_at).toBeUndefined()
  })
})

describe('getBackupSummary', () => {
  it('counts profiles and sums the backup byte size, ignoring entitlement keys', async () => {
    await AsyncStorage.multiSet([
      ...Object.entries(fullStorage),
      ['kidnutri_premium', '1'], // excluded from the summary
    ])
    const { profiles, bytes } = await getBackupSummary()
    expect(profiles).toBe(1)
    expect(bytes).toBeGreaterThan(0)
  })

  it('reports zero profiles on an empty store', async () => {
    expect(await getBackupSummary()).toEqual({ profiles: 0, bytes: 0 })
  })
})

describe('backupDue', () => {
  const now = new Date('2026-06-20T12:00:00')
  it('is false when there is no data, regardless of backup state', () => {
    expect(backupDue(null, false, now)).toBe(false)
    expect(backupDue('2020-01-01', false, now)).toBe(false)
  })
  it('is true when there is data but no backup ever', () => {
    expect(backupDue(null, true, now)).toBe(true)
  })
  it('is false for a recent backup and true once stale (≥30 days)', () => {
    expect(backupDue('2026-06-10', true, now)).toBe(false) // 10 days
    expect(backupDue('2026-05-15', true, now)).toBe(true) // ~36 days
  })
  it('treats a malformed date as due', () => {
    expect(backupDue('not-a-date', true, now)).toBe(true)
  })
})
