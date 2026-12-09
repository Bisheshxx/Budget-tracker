// An OAuth request (e.g. Claude connecting over MCP) that a signed-out visitor
// arrived with on /oauth/consent. Logging in loses the URL, so its query string
// is parked here and `_authed` sends the user back once they are in.
//
// Unlike a pending invite this is kept for this tab only, and briefly: the
// request's `state` and PKCE challenge go stale. Only the query string is
// stored; it holds no secrets (the PKCE challenge is a hash).
const PENDING_OAUTH_KEY = 'budget:pending-oauth'
export const PENDING_OAUTH_MAX_AGE_MS = 10 * 60 * 1000

interface ParkedRequest {
  search: string
  at: number
}

export function writePendingOAuth(search: string): void {
  try {
    const parked: ParkedRequest = { search, at: Date.now() }
    window.sessionStorage.setItem(PENDING_OAUTH_KEY, JSON.stringify(parked))
  } catch {
    // Storage unavailable: the user starts again from the client.
  }
}

/** The parked query string, or null when there is none or it is too old. */
export function readPendingOAuth(): string | null {
  try {
    const raw = window.sessionStorage.getItem(PENDING_OAUTH_KEY)
    if (!raw) return null
    const { search, at } = JSON.parse(raw) as Partial<ParkedRequest>
    if (
      typeof search !== 'string' ||
      typeof at !== 'number' ||
      Date.now() - at > PENDING_OAUTH_MAX_AGE_MS
    ) {
      window.sessionStorage.removeItem(PENDING_OAUTH_KEY)
      return null
    }
    return search
  } catch {
    return null
  }
}

export function clearPendingOAuth(): void {
  try {
    window.sessionStorage.removeItem(PENDING_OAUTH_KEY)
  } catch {
    // Nothing to clear.
  }
}
