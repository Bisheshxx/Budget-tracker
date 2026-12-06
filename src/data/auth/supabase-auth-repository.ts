import { supabase } from '#/lib/supabase'
import type { Session } from '@supabase/supabase-js'
import type {
  AuthSession,
  Credentials,
  EmailLinkToken,
  OAuthStart,
  PasswordReset,
  SignUpInput,
} from '#/features/auth/types/auth.type'
import { DataError } from '#/data/data-error'
import { toDataError } from '#/data/supabase-error'
import type { IAuthRepository } from './IAuthRepository'

/**
 * Convert a Supabase `Session` into the application's `AuthSession` shape.
 *
 * @param session - The Supabase session to convert, or `null`.
 * @returns The mapped `AuthSession` with `user.id` and `user.email` (email set to `null` if absent), or `null` if `session` is `null`.
 */
function toAuthSession(session: Session | null): AuthSession | null {
  if (!session) return null
  return {
    user: {
      id: session.user.id,
      email: session.user.email ?? null,
    },
  }
}

// The emailed-token flows (confirm, reset) belong to the API; Supabase handles
// its own links on its side. Removed with Supabase (ADR 0013).
function notOnSupabase(): never {
  throw new DataError(
    'unknown',
    'This is not available on the Supabase backend.',
  )
}

export class SupabaseAuthRepository implements IAuthRepository {
  // `timeZone` is ignored: Supabase's signup trigger creates the Personal
  // household without one (read as the device zone).
  async signUp({ email, password }: SignUpInput): Promise<void> {
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) throw toDataError(error)
  }

  async confirmEmail(_input: EmailLinkToken): Promise<AuthSession> {
    return notOnSupabase()
  }

  async resendConfirmation(email: string): Promise<void> {
    const { error } = await supabase.auth.resend({ type: 'signup', email })
    if (error) throw toDataError(error)
  }

  async signIn(credentials: Credentials): Promise<AuthSession> {
    const { data, error } = await supabase.auth.signInWithPassword(credentials)
    if (error) throw toDataError(error)
    const session = toAuthSession(data.session)
    if (!session) {
      throw new DataError(
        'unknown',
        'Sign in succeeded but no session returned',
      )
    }
    return session
  }

  async requestPasswordReset(email: string): Promise<void> {
    const { error } = await supabase.auth.resetPasswordForEmail(email)
    if (error) throw toDataError(error)
  }

  async resetPassword(_input: PasswordReset): Promise<void> {
    return notOnSupabase()
  }

  async signInWithOAuth(
    provider: 'google',
    { redirectTo }: OAuthStart,
  ): Promise<void> {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo },
    })
    if (error) throw toDataError(error)
  }

  async exchangeOAuthCode(code: string): Promise<AuthSession> {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    if (error) throw toDataError(error)
    const session = toAuthSession(data.session)
    if (!session) {
      throw new DataError(
        'unknown',
        'Sign in succeeded but no session returned',
      )
    }
    return session
  }

  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut()
    if (error) throw toDataError(error)
  }

  async getSession(): Promise<AuthSession | null> {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw toDataError(error)
    return toAuthSession(data.session)
  }

  onAuthStateChange(
    callback: (session: AuthSession | null) => void,
  ): () => void {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      callback(toAuthSession(session))
    })
    return () => data.subscription.unsubscribe()
  }
}
