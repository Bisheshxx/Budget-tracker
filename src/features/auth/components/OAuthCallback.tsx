import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useAuth } from '#/features/auth/contexts/auth-context'
import { useRunOnce } from '#/features/auth/hooks/use-run-once'
import {
  errorMessage,
  removeQueryFromUrl,
} from '#/features/auth/utils/auth.util'
import { AuthCard } from '#/features/auth/components/AuthCard'
import type { OAuthCallbackSearch } from '#/features/auth/schemas/auth.schema'

const GOOGLE_FAILED =
  "Google sign-in didn't work. Try again, or log in with your email and password."

// Where the API sends the browser back after Google: `?code=` (single use,
// valid 60 seconds) or `?error=`. The code leaves the URL first, then is
// exchanged exactly once, even under StrictMode.
export function OAuthCallback({
  code,
  error: redirectError,
}: OAuthCallbackSearch) {
  const { exchangeOAuthCode } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useRunOnce(() => {
    removeQueryFromUrl()
    if (!code || redirectError) return
    exchangeOAuthCode(code)
      .then(() => navigate({ to: '/dashboard', replace: true }))
      .catch((err: unknown) => {
        setError(errorMessage(err, GOOGLE_FAILED))
      })
  })

  const failure = redirectError || !code ? GOOGLE_FAILED : error
  if (failure) {
    return (
      <AuthCard title="Sign in with Google">
        <p className="text-sm text-destructive">{failure}</p>
        <p className="text-sm text-muted-foreground">
          <Link to="/login" className="underline">
            Back to log in
          </Link>
        </p>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Sign in with Google">
      <p className="text-sm text-muted-foreground">Signing you in…</p>
    </AuthCard>
  )
}
