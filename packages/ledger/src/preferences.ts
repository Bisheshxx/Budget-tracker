// Small per-device settings the UI reads while rendering, such as which
// Household the user last chose to look at. Reads are synchronous so a hook
// can use them through useSyncExternalStore. Never put secrets or server
// state here: tokens go through the api package's Platform storage.
// Each app supplies its own (localStorage on the web) to createServices.
// See docs/adr/0016.
export interface DevicePreferences {
  get: (key: string) => string | null
  set: (key: string, value: string) => void
  /**
   * Call `listener` after any value changes, on this device or (where the
   * platform has them) in other tabs. Returns the unsubscribe.
   */
  subscribe: (listener: () => void) => () => void
}

/** Preferences held in memory: for tests, and for a device with no storage. */
export function memoryPreferences(): DevicePreferences {
  const values = new Map<string, string>()
  const listeners = new Set<() => void>()
  return {
    get: (key) => values.get(key) ?? null,
    set: (key, value) => {
      values.set(key, value)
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
