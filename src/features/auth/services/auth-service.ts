import { parseOrThrow } from '#/shared/utils/validation.util'
import { credentialsSchema } from '#/features/auth/schemas/auth.schema'
import type {
  AuthSession,
  Credentials,
  OAuthStart,
  SignUpInput,
} from '#/features/auth/types/auth.type'
import type { IAuthRepository } from '#/data/auth/IAuthRepository'

// Thin service over the auth repository. Holds app-level auth rules (e.g. input
// validation) so UI components stay declarative. Inject a fake IAuthRepository
// in tests. See docs/adr/0001.
export class AuthService {
  constructor(private readonly repo: IAuthRepository) {}

  // Never signs in: the account must be confirmed from the emailed link first.
  async signUp(input: SignUpInput): Promise<void> {
    this.validate(input)
    return this.repo.signUp(input)
  }

  async signIn(credentials: Credentials): Promise<AuthSession> {
    this.validate(credentials)
    return this.repo.signIn(credentials)
  }

  signInWithOAuth(provider: 'google', options: OAuthStart): Promise<void> {
    return this.repo.signInWithOAuth(provider, options)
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
