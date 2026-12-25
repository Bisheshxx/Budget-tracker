import type {
  AuthSession,
  Credentials,
  EmailLinkToken,
  OAuthStart,
  PasswordReset,
  SignUpInput,
} from '@budget/domain/types/auth.type'

// The auth persistence port. Services depend on THIS, never on a backend SDK.
// The implementation owns the session's tokens (the app never sees them) and
// keeps them fresh. It speaks the auth feature's domain types. See
// docs/adr/0001, docs/adr/0004 and docs/adr/0013.
export interface IAuthRepository {
  /**
   * Create an account. Email confirmation is required, so this never signs
   * the user in: they confirm through the emailed link (`confirmEmail`).
   */
  signUp: (input: SignUpInput) => Promise<void>
  /** Confirm an email from the emailed link's token; signs the user in. */
  confirmEmail: (input: EmailLinkToken) => Promise<AuthSession>
  /** Send the confirmation email again. Succeeds whether or not the account exists. */
  resendConfirmation: (email: string) => Promise<void>
  signIn: (credentials: Credentials) => Promise<AuthSession>
  /** Email a reset link. Succeeds whether or not the account exists. */
  requestPasswordReset: (email: string) => Promise<void>
  /** Set a new password from the emailed link's token. Ends every session. */
  resetPassword: (input: PasswordReset) => Promise<void>
  /**
   * Start an OAuth flow. Triggers a full-page redirect to the provider; the
   * promise resolves once the redirect has been kicked off, not on return.
   */
  signInWithOAuth: (provider: 'google', options: OAuthStart) => Promise<void>
  /**
   * Finish an OAuth flow: trade the one-time `code` the provider round-trip
   * returned (on the callback page) for a session. Single use, short-lived.
   * `codeVerifier` is required when the flow started with a `codeChallenge`.
   */
  exchangeOAuthCode: (
    code: string,
    codeVerifier?: string,
  ) => Promise<AuthSession>
  signOut: () => Promise<void>
  getSession: () => Promise<AuthSession | null>
  /** Subscribe to session changes. Returns an unsubscribe function. */
  onAuthStateChange: (
    callback: (session: AuthSession | null) => void,
  ) => () => void
}
