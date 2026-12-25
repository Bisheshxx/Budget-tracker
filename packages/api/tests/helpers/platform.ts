import { fetchEventSource } from '@microsoft/fetch-event-source'
import type { Platform } from '#/platform.ts'

// A browser-like Platform for the adapter tests. Under jsdom it mirrors
// apps/web/src/platform/web-platform.ts: storage is localStorage (tests read
// it directly), other tabs speak through `storage` events, and realtime uses
// fetch-event-source. Under plain Node it keeps tokens in memory and has no
// other tabs.
export function createTestPlatform(
  overrides: Partial<Platform> = {},
): Platform {
  const hasWindow = typeof window !== 'undefined'
  const memory = new Map<string, string>()
  return {
    storage: {
      get: async (key) =>
        hasWindow ? localStorage.getItem(key) : (memory.get(key) ?? null),
      set: async (key, value) => {
        if (!hasWindow) {
          if (value === null) memory.delete(key)
          else memory.set(key, value)
        } else if (value === null) localStorage.removeItem(key)
        else localStorage.setItem(key, value)
      },
    },
    withLock: (_name, fn) => fn(),
    onStorageChange: (key, listener) => {
      if (!hasWindow) return () => undefined
      const handler = (event: StorageEvent) => {
        if (event.key === key || event.key === null) listener(event.newValue)
      }
      window.addEventListener('storage', handler)
      return () => window.removeEventListener('storage', handler)
    },
    canSchedule: hasWindow,
    randomUUID: () => crypto.randomUUID(),
    openUrl: () => undefined,
    openEventStream: fetchEventSource,
    ...overrides,
  }
}
