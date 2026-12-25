// What the API layer needs from the device it runs on (ADR 0016). Each app
// builds one and passes it to `createApiDataSource`: the web app in
// apps/web/src/platform/web-platform.ts (localStorage, Web Locks, the
// `storage` event, fetch-event-source), the mobile app in
// apps/mobile/src/platform/mobile-platform.ts (SecureStore, and readEventStream
// from ./event-stream over the streaming `expo/fetch`). Nothing in this
// package touches a browser or native global directly.

/** Durable key-value storage for the refresh token. */
export interface TokenStorage {
  get: (key: string) => Promise<string | null>
  /** `null` removes the key. */
  set: (key: string, value: string | null) => Promise<void>
}

/** One Server-Sent Event, as the realtime adapter reads it. */
export interface EventStreamMessage {
  event: string
  data: string
}

/**
 * The options `openEventStream` takes: the shape of
 * `@microsoft/fetch-event-source`, so the web app can pass that library as is.
 * Throwing from `onopen`/`onclose`/`onerror` ends the stream; `onerror`
 * returns the delay (ms) before it retries.
 */
export interface EventStreamOptions {
  signal: AbortSignal
  fetch: typeof fetch
  onopen: (response: Response) => Promise<void>
  onmessage: (message: EventStreamMessage) => void
  onclose: () => void
  onerror: (err: unknown) => number | null | undefined | void
}

export interface Platform {
  /**
   * Where the refresh token survives a restart. `null` when there is none:
   * server-side rendering, or storage the browser blocks. The session then
   * lasts until the app closes.
   */
  storage: TokenStorage | null
  /**
   * Runs `fn` while holding a lock named `name`, so a refresh token is used by
   * one tab or process at a time. Without cross-process locks (mobile), just
   * run `fn`: the session already single-flights refreshes in-process.
   */
  withLock: <T>(name: string, fn: () => Promise<T>) => Promise<T>
  /**
   * Calls `listener` when another tab changes `key` in storage (`null`:
   * removed). Omit where there is nothing else sharing the storage (mobile).
   */
  onStorageChange?: (
    key: string,
    listener: (value: string | null) => void,
  ) => () => void
  /**
   * Whether the session may set timers to refresh before the access token
   * expires. False on the server, where nothing signs in and a timer would
   * keep the process alive.
   */
  canSchedule: boolean
  /**
   * A new UUID, for the Idempotency-Key of a create. React Native has no
   * global `crypto`, and browsers offer `randomUUID` only on secure pages.
   */
  randomUUID: () => string
  /** Leaves the app for `url` (the Google sign-in page). */
  openUrl: (url: string) => void
  /** Opens a Server-Sent Events stream read with fetch (realtime). */
  openEventStream: (url: string, options: EventStreamOptions) => Promise<void>
}
