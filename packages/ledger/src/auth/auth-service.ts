import { parseOrThrow } from '@budget/domain/utils/validation.util'
import {
  credentialsSchema,
  emailLinkSchema,
  emailSchema,
  newPasswordSchema,
} from './auth.schema'
import type {
  AuthSession,
  Credentials,
  EmailLinkToken,
  OAuthStart,
  PasswordReset,
  SignUpInput,
} from '@budget/domain/types/auth.type'
import type { IAuthRepository } from '@budget/api/auth/IAuthRepository'

// Thin service over the auth repository. Holds app-level auth rules (input
// validation) so UI components stay declarative. Inject a fake IAuthRepository
// in tests. See docs/adr/0001 and docs/adr/0013 for the flows.
export class AuthService {
  constructor(private readonly repo: IAuthRepository) {}

  // Never signs in: the account must be confirmed from the emailed link first.
  async signUp(input: SignUpInput): Promise<void> {
    this.validate(input)
    return this.repo.signUp(input)
  }

  // Opening the emailed link confirms the account and signs the user in.
  async confirmEmail(input: EmailLinkToken): Promise<AuthSession> {
    parseOrThrow(emailLinkSchema, input)
    return this.repo.confirmEmail(input)
  }

  async resendConfirmation(email: string): Promise<void> {
    parseOrThrow(emailSchema, { email })
    return this.repo.resendConfirmation(email)
  }

  async signIn(credentials: Credentials): Promise<AuthSession> {
    this.validate(credentials)
    return this.repo.signIn(credentials)
  }

  async requestPasswordReset(email: string): Promise<void> {
    parseOrThrow(emailSchema, { email })
    return this.repo.requestPasswordReset(email)
  }

  // Every session of that user is revoked; they sign in again afterwards.
  async resetPassword(input: PasswordReset): Promise<void> {
    parseOrThrow(emailLinkSchema, input)
    parseOrThrow(newPasswordSchema, {
      newPassword: input.newPassword,
      confirmPassword: input.newPassword,
    })
    return this.repo.resetPassword(input)
  }

  signInWithOAuth(provider: 'google', options: OAuthStart): Promise<void> {
    return this.repo.signInWithOAuth(provider, options)
  }

  // The single-use code Google's redirect brings back (valid 60 seconds), and
  // the PKCE verifier when the sign-in started with a challenge (mobile).
  async exchangeOAuthCode(
    code: string,
    codeVerifier?: string,
  ): Promise<AuthSession> {
    parseOrThrow(emailLinkSchema.shape.token, code)
    return this.repo.exchangeOAuthCode(code, codeVerifier)
  }

  signOut(): Promise<void> {
    return this.repo.signOut()
  }

  getSession(): Promise<AuthSession | null> {
    return this.repo.getSession()
  }

  onAuthStateChange(
    callback: (session: AuthSession | null) => void,
  ): () => void {
    return this.repo.onAuthStateChange(callback)
  }

  private validate({ email, password }: Credentials): void {
    parseOrThrow(credentialsSchema, { email, password })
  }
}
