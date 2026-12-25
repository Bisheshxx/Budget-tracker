import type { DevicePreferences } from '@budget/ledger/preferences'

// The phone's DevicePreferences (such as the remembered active Household).
// Reads must be synchronous (hooks read them while rendering), so they go
// through expo-sqlite's kv-store, which has a sync API and runs in Expo Go.
// The store comes in as an argument; composition.ts passes the real one.

/** The part of `expo-sqlite/kv-store` this needs. */
export interface SyncKeyValueStore {
  getItemSync: (key: string) => string | null
  setItemSync: (key: string, value: string) => void
}

export function createMobilePreferences(
  store: SyncKeyValueStore,
): DevicePreferences {
  const listeners = new Set<() => void>()
  return {
    get: (key) => {
      try {
        return store.getItemSync(key)
      } catch {
        return null
      }
    },
    set: (key, value) => {
      try {
        store.setItemSync(key, value)
      } catch {
        // The choice still applies until the app restarts, via listeners.
      }
      listeners.forEach((listener) => listener())
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
