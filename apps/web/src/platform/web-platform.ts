import { fetchEventSource } from '@microsoft/fetch-event-source'
import type { Platform, TokenStorage } from '@budget/api/platform'

// The browser's Platform for @budget/api (ADR 0016): the refresh token in
// localStorage, a cross-tab Web Lock around refreshes, other tabs heard
// through the `storage` event, and realtime read with fetch-event-source.
//
// It is also imported during server-side rendering, where there is no
// window: storage is then null and no timers run, so the server never holds
// a session.

const isBrowser = typeof window !== 'undefined'

function localStore(): Storage | null {
  try {
    return isBrowser ? window.localStorage : null
  } catch {
    // Storage can be blocked (privacy settings); the session then lasts
    // until the tab closes.
    return null
  }
}

const storage: TokenStorage = {
  get: async (key) => localStore()?.getItem(key) ?? null,
  set: async (key, value) => {
    const store = localStore()
    if (!store) return
    if (value === null) store.removeItem(key)
    else store.setItem(key, value)
  },
}

export const webPlatform: Platform = {
  storage: isBrowser ? storage : null,
  withLock: (name, fn) =>
    typeof navigator !== 'undefined' && 'locks' in navigator
      ? navigator.locks.request(name, fn)
      : fn(),
  onStorageChange: (key, listener) => {
    if (!isBrowser) return () => undefined
    const handler = (event: StorageEvent) => {
      // `key === null`: another tab cleared all of storage.
      if (event.key === key || event.key === null) listener(event.newValue)
    }
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  },
  canSchedule: isBrowser,
  randomUUID: () => crypto.randomUUID(),
  openUrl: (url) => {
    window.location.assign(url)
  },
  openEventStream: fetchEventSource,
}
