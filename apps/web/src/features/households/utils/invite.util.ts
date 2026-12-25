// The invite a signed-out visitor arrived with.

// Someone who opens an invite link signed out has to log in or sign up first,
// which loses the URL. The token is parked here (this device only) and picked
// up by the signed-in layout, then cleared as soon as the join page shows.
const PENDING_INVITE_KEY = 'budget:pending-invite'

export function readPendingInvite(): string | null {
  try {
    return window.localStorage.getItem(PENDING_INVITE_KEY)
  } catch {
    return null
  }
}

export function writePendingInvite(token: string): void {
  try {
    window.localStorage.setItem(PENDING_INVITE_KEY, token)
  } catch {
    // Storage unavailable: the visitor reopens the link after signing in.
  }
}

export function clearPendingInvite(): void {
  try {
    window.localStorage.removeItem(PENDING_INVITE_KEY)
  } catch {
    // Nothing to clear.
  }
}
