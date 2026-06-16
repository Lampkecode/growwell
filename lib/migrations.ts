import AsyncStorage from '@react-native-async-storage/async-storage'

// GrowWell stores everything locally, so there is no server to reshape data
// during an app update. This module is that safety net: a single schema version
// stamped in storage plus an ordered list of migrations that bring an older
// install's data up to the current shape. Without it, a future breaking change
// to a stored record could silently corrupt or wipe a family's history.

export const SCHEMA_VERSION_KEY = 'kidnutri_schema_version'

// Bump this whenever a persisted shape changes in a way old data must be
// migrated through, and add the matching entry to MIGRATIONS below.
export const CURRENT_SCHEMA_VERSION = 1

// Any stored key we look at to tell an existing install from a fresh one.
const CHILDREN_KEY = 'kidnutri_children'

// A migration upgrades persisted data FROM version (key - 1) TO version (key).
// Keep them small, idempotent where possible, and never throw away data you can
// transform. Example for the future:
//   2: async () => { /* rename a key, reshape a record, etc. */ },
type Migration = () => Promise<void>
const MIGRATIONS: Record<number, Migration> = {}

export async function getSchemaVersion(): Promise<number | null> {
  const raw = await AsyncStorage.getItem(SCHEMA_VERSION_KEY)
  if (raw == null) return null
  const n = parseInt(raw, 10)
  return Number.isFinite(n) ? n : null
}

async function applyFrom(fromExclusive: number): Promise<void> {
  for (let v = fromExclusive + 1; v <= CURRENT_SCHEMA_VERSION; v++) {
    await MIGRATIONS[v]?.()
  }
  await AsyncStorage.setItem(SCHEMA_VERSION_KEY, String(CURRENT_SCHEMA_VERSION))
}

// Run once at startup, before the app reads any stored data. Brings the on-disk
// schema up to CURRENT_SCHEMA_VERSION, stamping the version so we never migrate
// the same data twice.
export async function runMigrations(): Promise<void> {
  const stored = await getSchemaVersion()

  // First launch under the versioning system.
  if (stored == null) {
    // Data that predates versioning already matches v1's shape, and a fresh
    // install has nothing to migrate — so the baseline is v1 for an existing
    // user, or CURRENT for a brand-new one (which skips straight to the top).
    const hadData = (await AsyncStorage.getItem(CHILDREN_KEY)) != null
    await applyFrom(hadData ? 1 : CURRENT_SCHEMA_VERSION)
    return
  }

  if (stored >= CURRENT_SCHEMA_VERSION) return
  await applyFrom(stored)
}
