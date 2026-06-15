import * as FileSystem from 'expo-file-system/legacy'
import * as Sharing from 'expo-sharing'
import * as DocumentPicker from 'expo-document-picker'
import { Child } from '../types'
import { getChildren, replaceAllChildren, normalizeChild } from './storage'
import { getSettings, updateSettings, Settings } from './settings'

const VERSION = 1

export interface BackupFile {
  version: number
  exportedAt: string
  children: Child[]
  settings: Settings
}

// --- Pure (tested) ---

export function serializeBackup(children: Child[], settings: Settings): string {
  const data: BackupFile = {
    version: VERSION,
    exportedAt: new Date().toISOString(),
    children,
    settings,
  }
  return JSON.stringify(data, null, 2)
}

export function parseBackup(json: string): {
  children: Child[]
  settings: Partial<Settings>
} {
  const data = JSON.parse(json)
  if (!data || typeof data !== 'object' || !Array.isArray(data.children)) {
    throw new Error('This file is not a valid GrowWell backup.')
  }
  return {
    children: (data.children as Partial<Child>[]).map(normalizeChild),
    settings:
      data.settings && typeof data.settings === 'object'
        ? (data.settings as Partial<Settings>)
        : {},
  }
}

// --- IO ---

// Writes a backup file and opens the system share sheet.
export async function exportData(): Promise<void> {
  const [children, settings] = await Promise.all([getChildren(), getSettings()])
  const json = serializeBackup(children, settings)
  const uri = `${FileSystem.cacheDirectory}growwell-backup-${Date.now()}.json`
  await FileSystem.writeAsStringAsync(uri, json)
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/json',
      dialogTitle: 'GrowWell backup',
      UTI: 'public.json',
    })
  }
}

// Picks a backup file and replaces all data. Returns the number of profiles
// restored, or -1 if the user cancelled.
export async function importData(): Promise<number> {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/json',
    copyToCacheDirectory: true,
  })
  if (result.canceled || !result.assets?.[0]) return -1

  const json = await FileSystem.readAsStringAsync(result.assets[0].uri)
  const { children, settings } = parseBackup(json)
  await replaceAllChildren(children)
  await updateSettings(settings)
  return children.length
}
