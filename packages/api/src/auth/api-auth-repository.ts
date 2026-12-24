import { unwrap, unwrapVoid } from '../api/api-error'
import type { ApiClient } from '../api/api-client'
import type { ApiSession } from '../api/api-session'
import type { IAuthRepository } from './IAuthRepository'
import type {
  AuthSession,
  Credentials,
  EmailLinkToken,
  OAuthStart,
  PasswordReset,
  SignUpInput,
} from '@budget/domain/types/auth.type'

// IAuthRepository against the .NET API (ADR 0013). Every call that returns
// tokens hands them to the ApiSession, which owns storage, refresh and the
// "signed in / signed out" events.
export class ApiAuthRepository implements IAuthRepository {
  constructor(
    private readonly client: ApiClient,
    private readonly session: ApiSession,
    private readonly baseUrl: string,
    // Leaves the app for Google's sign-in page: Platform.openUrl (a full-page
    // navigation on the web, the system browser on mobile).
    private readonly navigate: (url: string) => void,
  ) {}

  // 202 { confirmationRequired: true } and no tokens: the user confirms from
  // the emailed link first.
  async signUp({ email, password, timeZone }: SignUpInput): Promise<void> {
    await unwrapVoid(
      this.client.POST('/v1/auth/register', {
        body: { email, password, timeZone },
      }),
    )
  }

  async confirmEmail(input: EmailLinkToken): Promise<AuthSession> {
    const tokens = await unwrap(
      this.client.POST('/v1/auth/confirm-email', { body: input }),
    )
    return this.session.start(tokens)
  }

  async resendConfirmation(email: string): Promise<void> {
    await unwrapVoid(
      this.client.POST('/v1/auth/resend-confirmation', { body: { email } }),
    )
  }

  async signIn({ email, password }: Credentials): Promise<AuthSession> {
    const tokens = await unwrap(
      this.client.POST('/v1/auth/login', { body: { email, password } }),
    )
    return this.session.start(tokens)
  }

  async requestPasswordReset(email: string): Promise<void> {
    await unwrapVoid(
      this.client.POST('/v1/auth/forgot-password', { body: { email } }),
    )
  }

  async resetPassword(input: PasswordReset): Promise<void> {
    await unwrapVoid(
      this.client.POST('/v1/auth/reset-password', { body: input }),
    )
  }

  // A full-page navigation, not fetch: the API runs the OAuth dance with
  // Google and redirects back to `redirectTo?code=…` (or `?error=…`).
  async signInWithOAuth(
    _provider: 'google',
    { redirectTo, timeZone, codeChallenge }: OAuthStart,
  ): Promise<void> {
    const url = new URL(`${this.baseUrl}/v1/auth/google/start`)
    url.searchParams.set('redirectTo', redirectTo)
    url.searchParams.set('timeZone', timeZone)
    if (codeChallenge) url.searchParams.set('codeChallenge', codeChallenge)
    this.navigate(url.toString())
  }

  async exchangeOAuthCode(
    code: string,
    codeVerifier?: string,
  ): Promise<AuthSession> {
    const tokens = await unwrap(
      this.client.POST('/v1/auth/exchange', {
        body: codeVerifier ? { code, codeVerifier } : { code },
      }),
    )
    return this.session.start(tokens)
  }

  // Local tokens go first, whether or not the API hears about it; logout is
  // always 204 and safe to retry, so a failure is ignored.
  async signOut(): Promise<void> {
    const refreshToken = await this.session.readRefreshToken()
    this.session.clear()
    if (!refreshToken) return
    await unwrapVoid(
      this.client.POST('/v1/auth/logout', { body: { refreshToken } }),
    ).catch(() => undefined)
  }

  getSession(): Promise<AuthSession | null> {
    return this.session.restore()
  }

  onAuthStateChange(
    callback: (session: AuthSession | null) => void,
  ): () => void {
    return this.session.subscribe(callback)
  }
}
