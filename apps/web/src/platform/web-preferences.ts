import type { DevicePreferences } from '@budget/ledger/preferences'

// The browser's DevicePreferences: localStorage, with this tab's writes and
// other tabs' (the storage event) both reaching subscribers. Storage that is
// blocked or missing (SSR) reads as empty and ignores writes.
const listeners = new Set<() => void>()

export const webPreferences: DevicePreferences = {
  get: (key) => {
    try {
      return window.localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set: (key, value) => {
    try {
      window.localStorage.setItem(key, value)
    } catch {
      // Blocked: the choice still applies for this page via the listeners.
    }
    listeners.forEach((listener) => listener())
  },
  subscribe: (listener) => {
    listeners.add(listener)
    window.addEventListener('storage', listener)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', listener)
    }
  },
}
