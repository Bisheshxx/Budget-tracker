import { useServices } from '../services-context'
import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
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
  /**
   * Kick off the Google OAuth redirect, returning to `oauthRedirectUrl`. The
   * mobile app passes a PKCE `codeChallenge` (ADR 0017).
   */
  signInWithGoogle: (options?: { codeChallenge?: string }) => Promise<void>
  /**
   * Finish Google sign-in with the code from the redirect, and the PKCE
   * verifier when the sign-in started with a challenge.
   */
  exchangeOAuthCode: (
    code: string,
    codeVerifier?: string,
  ) => Promise<AuthSession>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({
  oauthRedirectUrl,
  children,
}: {
  /**
   * Where the OAuth provider sends the user back to (the web app's
   * /auth/callback, a deep link on mobile). Called when sign-in starts.
   */
  oauthRedirectUrl: () => string
  children: ReactNode
}) {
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
      signInWithGoogle: (options) =>
        authService.signInWithOAuth('google', {
          redirectTo: oauthRedirectUrl(),
          timeZone: deviceTimeZone(),
          ...(options?.codeChallenge
            ? { codeChallenge: options.codeChallenge }
            : {}),
        }),
      exchangeOAuthCode: (code, codeVerifier) =>
        authService.exchangeOAuthCode(code, codeVerifier),
      signOut: () => authService.signOut(),
    }),
    [authService, oauthRedirectUrl, session, loading],
  )

  return createElement(AuthContext.Provider, { value }, children)
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
