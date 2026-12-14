import { num } from './api-wire'
import { networkError, problemToDataError } from './api-error'
import type { components } from './schema'
import type { AuthSession } from '#/features/auth/types/auth.type'

// The browser's API session (ADR 0013): the access token lives in memory only,
// the refresh token in localStorage so a reload keeps the session. No cookies.
//
// Refresh tokens rotate and are single use; reusing one revokes the whole
// family (every tab signed out). So a refresh:
//   - runs at most once at a time in this tab (one shared in-flight promise),
//   - holds a cross-tab Web Lock, and reads the refresh token from storage
//     *inside* the lock, so a tab never sends a token another tab has already
//     rotated,
//   - happens shortly before the access token expires (a timer), on demand when
//     a request finds it missing or stale (e.g. after a reload), and once after
//     a 401.
//
// Server-side rendering never holds tokens: there is no localStorage on the
// server and nothing signs in there, so `session` stays null.

type AuthTokens = components['schemas']['AuthTokensResponse']
type Listener = (session: AuthSession | null) => void
type TokenListener = () => void

const REFRESH_TOKEN_KEY = 'budget-tracker.refresh-token'
const REFRESH_LOCK = 'budget-tracker.refresh'
/** Refresh this long before the access token expires. */
const REFRESH_EARLY_MS = 60_000
/** Treat the access token as stale this long before its expiry. */
const STALE_SKEW_MS = 10_000

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    // Storage can be blocked (privacy settings); the session then lasts
    // until the tab closes.
    return null
  }
}

function withRefreshLock<T>(fn: () => Promise<T>): Promise<T> {
  if (typeof navigator !== 'undefined' && 'locks' in navigator) {
    return navigator.locks.request(REFRESH_LOCK, fn)
  }
  return fn()
}

export interface ApiSessionOptions {
  baseUrl: string
  /** Defaults to the global fetch, looked up per call (tests stub it). */
  fetch?: (request: Request) => Promise<Response>
}

export class ApiSession {
  private accessToken: string | null = null
  private expiresAt = 0
  private current: AuthSession | null = null
  private inFlight: Promise<AuthSession | null> | null = null
  /** Bumped by `clear`, so a refresh that finishes after sign-out is dropped. */
  private generation = 0
  private timer: ReturnType<typeof setTimeout> | undefined
  private readonly listeners = new Set<Listener>()
  private readonly tokenListeners = new Set<TokenListener>()
  private readonly baseUrl: string
  private readonly send: (request: Request) => Promise<Response>

  constructor(options: ApiSessionOptions) {
    this.baseUrl = options.baseUrl
    this.send = options.fetch ?? ((request) => globalThis.fetch(request))
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', this.onStorage)
    }
  }

  /** The refresh token, read fresh from storage (another tab may rotate it). */
  get refreshToken(): string | null {
    return storage()?.getItem(REFRESH_TOKEN_KEY) ?? null
  }

  /** Adopt a token response (login, confirm-email, Google exchange, refresh). */
  start(tokens: AuthTokens): AuthSession {
    const previousUserId = this.current?.user.id
    this.accessToken = tokens.accessToken
    this.expiresAt = Date.now() + num(tokens.expiresIn) * 1000
    this.current = {
      user: { id: tokens.user.id, email: tokens.user.email },
    }
    storage()?.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken)
    this.schedule(num(tokens.expiresIn) * 1000 - REFRESH_EARLY_MS)
    // Auth listeners hear about sign-in and sign-out, not every rotation;
    // token listeners (the realtime stream) hear about every new token.
    if (previousUserId !== this.current.user.id) this.emit()
    for (const listener of this.tokenListeners) listener()
    return this.current
  }

  /** Forget every token. Emits "signed out" if there was a session. */
  clear(): void {
    this.generation += 1
    this.inFlight = null
    this.accessToken = null
    this.expiresAt = 0
    clearTimeout(this.timer)
    storage()?.removeItem(REFRESH_TOKEN_KEY)
    if (this.current) {
      this.current = null
      this.emit()
    }
  }

  /**
   * The session after a reload: the in-memory one if there is one, otherwise a
   * refresh with the stored token. Null when signed out.
   */
  restore(): Promise<AuthSession | null> {
    if (this.current && this.accessToken) return Promise.resolve(this.current)
    return this.refresh()
  }

  /**
   * A usable access token for a request, refreshing first when it is missing
   * or about to expire. Null when signed out (the request goes anonymously).
   */
  async bearer(): Promise<string | null> {
    if (this.accessToken && Date.now() < this.expiresAt - STALE_SKEW_MS) {
      return this.accessToken
    }
    if (!this.refreshToken) return null
    await this.refresh()
    return this.accessToken
  }

  /**
   * After a 401 sent with `rejected`: refresh, unless a concurrent request
   * already did. Returns the new token, or null if the session is over.
   */
  async renewAfter(rejected: string): Promise<string | null> {
    if (this.accessToken && this.accessToken !== rejected) {
      return this.accessToken
    }
    try {
      await this.refresh()
    } catch {
      return null
    }
    return this.accessToken
  }

  /**
   * Exchange the stored refresh token for new tokens. Shared by every caller
   * while in flight. Resolves null (and clears the session) when the refresh
   * token is missing or rejected; throws a DataError when the API couldn't be
   * reached, keeping the token for the next try.
   */
  refresh(): Promise<AuthSession | null> {
    this.inFlight ??= this.runRefresh().finally(() => {
      this.inFlight = null
    })
    return this.inFlight
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  /**
   * Called after every new access token (sign-in and each refresh), for
   * connections that present the token only when they open (realtime).
   */
  onTokenChange(listener: TokenListener): () => void {
    this.tokenListeners.add(listener)
    return () => {
      this.tokenListeners.delete(listener)
    }
  }

  private async runRefresh(): Promise<AuthSession | null> {
    const generation = this.generation
    return withRefreshLock(async () => {
      if (generation !== this.generation) return this.current
      const refreshToken = this.refreshToken
      if (!refreshToken) {
        this.clear()
        return null
      }

      let response: Response
      try {
        response = await this.send(
          new Request(`${this.baseUrl}/v1/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
          }),
        )
      } catch (err) {
        throw networkError(err)
      }

      const body: unknown = await response.json().catch(() => null)
      // Signed out (or reloaded into a sign-out) while this was running.
      if (generation !== this.generation) return null
      if (response.status === 401) {
        // Expired, revoked or reused: the session is over.
        this.clear()
        return null
      }
      if (!response.ok) throw problemToDataError(response.status, body)
      return this.start(body as AuthTokens)
    })
  }

  private schedule(delayMs: number): void {
    clearTimeout(this.timer)
    if (typeof window === 'undefined') return
    this.timer = setTimeout(
      () => {
        // A failed background refresh is retried on the next request.
        this.refresh().catch(() => undefined)
      },
      Math.max(delayMs, 0),
    )
  }

  private emit(): void {
    for (const listener of this.listeners) listener(this.current)
  }

  // Another tab signed out (token removed) or in (token set while we have no
  // session). Token rotations by another tab need nothing here: we read the
  // token from storage at refresh time.
  private readonly onStorage = (event: StorageEvent): void => {
    if (event.key !== REFRESH_TOKEN_KEY && event.key !== null) return
    if (event.newValue === null) {
      if (this.current) this.clear()
    } else if (!this.current) {
      this.refresh().catch(() => undefined)
    }
  }
}
