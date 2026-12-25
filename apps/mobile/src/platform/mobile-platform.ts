import { readEventStream } from '@budget/api/event-stream'
import type { Platform } from '@budget/api/platform'

// The phone's Platform for @budget/api (ADR 0016). One process holds the
// session, so there is no cross-process lock and no other tab to hear from;
// the refresh token lives in the OS keychain / keystore; realtime is read with
// the global fetch, which on iOS and Android is `expo/fetch` and can stream.
//
// The native modules come in as arguments (composition.ts passes the real
// ones) so the tests can give fakes.

/** The part of expo-secure-store this needs. */
export interface SecureStoreLike {
  getItemAsync: (key: string) => Promise<string | null>
  setItemAsync: (key: string, value: string) => Promise<void>
  deleteItemAsync: (key: string) => Promise<void>
}

export function createMobilePlatform({
  secureStore,
  randomUUID,
  openUrl,
}: {
  secureStore: SecureStoreLike
  /** Hermes has no global `crypto` (expo-crypto). */
  randomUUID: () => string
  /** Opens a page outside the app (expo-web-browser). */
  openUrl: (url: string) => void
}): Platform {
  return {
    storage: {
      get: (key) => secureStore.getItemAsync(key),
      set: (key, value) =>
        value === null
          ? secureStore.deleteItemAsync(key)
          : secureStore.setItemAsync(key, value),
    },
    // The session already single-flights refreshes within the process.
    withLock: (_name, fn) => fn(),
    canSchedule: true,
    randomUUID,
    openUrl,
    openEventStream: readEventStream,
  }
}
