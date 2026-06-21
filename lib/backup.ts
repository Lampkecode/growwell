import AsyncStorage from '@react-native-async-storage/async-storage'
import * as FileSystem from 'expo-file-system/legacy'
import * as Sharing from 'expo-sharing'
import * as DocumentPicker from 'expo-document-picker'
import { Child } from '../types'
import { normalizeChild } from './storage'
import { dateToString } from './utils'

// A backup is a snapshot of every GrowWell key in storage — profiles AND all the
// day-keyed history (food logs, water, sugar, weight goals, shopping, meal plans,
// recents, custom foods). Earlier versions saved only children + settings, which
// silently dropped that history on restore; this format carries everything so a
// restore (or a move to a new phone) is lossless.
const VERSION = 2
const PREFIX = 'kidnutri_'
const CHILDREN_KEY = 'kidnutri_children'
const SETTINGS_KEY = 'kidnutri_settings'

// When the user last exported — device-local, so it's not carried in a backup
// file (a restore on a new phone shouldn't claim it was "backed up today").
const LAST_BACKUP_KEY = 'kidnutri_last_backup_at'

// Entitlement keys never travel in a backup: a file shared between people must
// not unlock Premium for someone who didn't buy it, and the store reconciles the
// real entitlement on launch anyway. The last-backup marker is device-local too.
const EXCLUDE = new Set(['kidnutri_premium', 'kidnutri_comp_access', LAST_BACKUP_KEY])

const backupKey = (k: string) => k.startsWith(PREFIX) && !EXCLUDE.has(k)

export interface BackupFile {
  version: number
  exportedAt: string
  storage: Record<string, string>
}

// --- Pure (tested) ---

export function serializeBackup(storage: Record<string, string>): string {
  const data: BackupFile = {
    version: VERSION,
    exportedAt: new Date().toISOString(),
    storage,
  }
  return JSON.stringify(data, null, 2)
}

// Returns the key/value map to restore plus the profile count. Handles both the
// current full-snapshot format and older (v1) children+settings files.
export function parseBackup(json: string): {
  storage: Record<string, string>
  childCount: number
} {
  const data = JSON.parse(json)
  if (!data || typeof data !== 'object') {
    throw new Error('This file is not a valid GrowWell backup.')
  }

  let storage: Record<string, string>
  if (data.storage && typeof data.storage === 'object') {
    // Current format — keep only our own keys, never entitlement.
    storage = {}
    for (const [k, v] of Object.entries(data.storage)) {
      if (typeof v === 'string' && backupKey(k)) storage[k] = v
    }
    if (!storage[CHILDREN_KEY]) {
      throw new Error('This file is not a valid GrowWell backup.')
    }
  } else if (Array.isArray(data.children)) {
    // Legacy v1 — children + settings only. Backfill missing child fields so an
    // old export still imports cleanly.
    const children = (data.children as Partial<Child>[]).map(normalizeChild)
    storage = { [CHILDREN_KEY]: JSON.stringify(children) }
    if (data.settings && typeof data.settings === 'object') {
      storage[SETTINGS_KEY] = JSON.stringify(data.settings)
    }
  } else {
    throw new Error('This file is not a valid GrowWell backup.')
  }

  return { storage, childCount: countChildren(storage[CHILDREN_KEY]) }
}

function countChildren(raw: string | undefined): number {
  if (!raw) return 0
  try {
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? arr.length : 0
  } catch {
    return 0
  }
}

// --- IO ---

// Writes a backup file and opens the system share sheet.
export async function exportData(): Promise<void> {
  const keys = (await AsyncStorage.getAllKeys()).filter(backupKey)
  const pairs = await AsyncStorage.multiGet(keys)
  const storage: Record<string, string> = {}
  for (const [k, v] of pairs) if (v != null) storage[k] = v
  const json = serializeBackup(storage)
  const uri = `${FileSystem.cacheDirectory}growwell-backup-${Date.now()}.json`
  await FileSystem.writeAsStringAsync(uri, json)
  await AsyncStorage.setItem(LAST_BACKUP_KEY, dateToString(new Date()))
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/json',
      dialogTitle: 'GrowWell backup',
      UTI: 'public.json',
    })
  }
}

// When the most recent export happened (a YYYY-MM-DD string for timeAgo), or
// null if the user has never backed up on this device.
export async function getLastBackupAt(): Promise<string | null> {
  return AsyncStorage.getItem(LAST_BACKUP_KEY)
}

// What a backup currently contains: profile count + the byte size of all the
// backed-up keys, so the export feels concrete ("3 profiles · 14 KB").
export async function getBackupSummary(): Promise<{ profiles: number; bytes: number }> {
  const keys = (await AsyncStorage.getAllKeys()).filter(backupKey)
  const pairs = await AsyncStorage.multiGet(keys)
  let bytes = 0
  for (const [k, v] of pairs) bytes += k.length + (v?.length ?? 0)
  return { profiles: countChildren(pairs.find(([k]) => k === CHILDREN_KEY)?.[1] ?? undefined), bytes }
}

// Days after which a backup is considered stale and worth nudging.
export const BACKUP_STALE_DAYS = 30

// Pure: should we nudge the user to back up? Only when there's data to lose, and
// either they've never backed up or the last one is older than BACKUP_STALE_DAYS.
export function backupDue(
  lastBackupAt: string | null,
  hasData: boolean,
  now: Date = new Date()
): boolean {
  if (!hasData) return false
  if (!lastBackupAt) return true
  const then = new Date(`${lastBackupAt}T00:00:00`)
  if (isNaN(then.getTime())) return true
  const days = Math.floor((now.getTime() - then.getTime()) / 86_400_000)
  return days >= BACKUP_STALE_DAYS
}

// Picks a backup file and replaces all data. Returns the number of profiles
// restored, or -1 if the user cancelled. Entitlement keys are left untouched.
export async function importData(): Promise<number> {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/json',
    copyToCacheDirectory: true,
  })
  if (result.canceled || !result.assets?.[0]) return -1

  const json = await FileSystem.readAsStringAsync(result.assets[0].uri)
  const { storage, childCount } = parseBackup(json)

  // Clear the user's existing GrowWell keys (so a restore is a clean replace, not
  // a merge), then write the snapshot. Entitlement keys are never removed or set.
  const existing = (await AsyncStorage.getAllKeys()).filter(backupKey)
  if (existing.length) await AsyncStorage.multiRemove(existing)
  const entries = Object.entries(storage)
  if (entries.length) await AsyncStorage.multiSet(entries)
  return childCount
}
