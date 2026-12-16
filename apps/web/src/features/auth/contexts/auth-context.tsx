import { useServices } from '@budget/ledger/services-context'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { deviceTimeZone } from '@budget/domain/lib/period'
import type { ReactNode } from 'react'
import type {
  AuthSession,
  Credentials,
  EmailLinkToken,
  PasswordReset,
} from '@budget/domain/types/auth.type'

interface AuthContextValue {
  session: AuthSession | null
  /** True until the initial session has been resolved. */
  loading: boolean
  /**
   * Create an account (with the browser's zone for the Personal household).
   * Never signs in: the user confirms from the emailed link first.
   */
  signUp: (credentials: Credentials) => Promise<void>
  /** Confirm from the emailed link; signs the user in. */
  confirmEmail: (link: EmailLinkToken) => Promise<AuthSession>
  resendConfirmation: (email: string) => Promise<void>
  signIn: (credentials: Credentials) => Promise<AuthSession>
  /** Email a reset link (always succeeds, so accounts can't be probed). */
  requestPasswordReset: (email: string) => Promise<void>
  resetPassword: (input: PasswordReset) => Promise<void>
  /** Kick off the Google OAuth redirect, returning to /auth/callback. */
  signInWithGoogle: () => Promise<void>
  /** Finish Google sign-in with the code from the redirect. */
  exchangeOAuthCode: (code: string) => Promise<AuthSession>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { auth: authService } = useServices()
  const [session, setSession] = useState<AuthSession | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    authService
      .getSession()
      .then((s) => {
        if (active) setSession(s)
      })
      .catch((err) => {
        console.error('Failed to resolve initial session', err)
        if (active) setSession(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    const unsubscribe = authService.onAuthStateChange((s) => {
      if (active) setSession(s)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [authService])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      loading,
      signUp: (c) => authService.signUp({ ...c, timeZone: deviceTimeZone() }),
      confirmEmail: (link) => authService.confirmEmail(link),
      resendConfirmation: (email) => authService.resendConfirmation(email),
      signIn: (c) => authService.signIn(c),
      requestPasswordReset: (email) => authService.requestPasswordReset(email),
      resetPassword: (input) => authService.resetPassword(input),
      signInWithGoogle: () =>
        authService.signInWithOAuth('google', {
          redirectTo: `${window.location.origin}/auth/callback`,
          timeZone: deviceTimeZone(),
        }),
      exchangeOAuthCode: (code) => authService.exchangeOAuthCode(code),
      signOut: () => authService.signOut(),
    }),
    [authService, session, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
