// Domain types owned by the auth feature — the vocabulary services, hooks,
// components, and the repository port all speak. The persistence port that
// traffics in these lives in @budget/api/auth/IAuthRepository. See docs/adr/0004.

export interface AuthUser {
  id: string
  email: string | null
}

export interface AuthSession {
  user: AuthUser
}

export interface Credentials {
  email: string
  password: string
}

// Sign-up also records the browser's IANA zone for the new Personal household.
export interface SignUpInput extends Credentials {
  timeZone: string
}

// The `userId` + `token` pair an emailed link carries (confirm email, reset
// password). The page reads them from its query string and posts them back.
export interface EmailLinkToken {
  userId: string
  token: string
}

export interface PasswordReset extends EmailLinkToken {
  newPassword: string
}

// Starting a provider sign-in: where the provider sends the browser back to,
// and the browser's zone (used only if this sign-in creates the account).
// `codeChallenge` is a PKCE S256 challenge: the mobile app must send one (its
// `budget://` redirect could be claimed by another app), the web may. With
// one, finishing the sign-in needs the matching verifier. See docs/adr/0017.
export interface OAuthStart {
  redirectTo: string
  timeZone: string
  codeChallenge?: string
}
