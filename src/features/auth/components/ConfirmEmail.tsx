import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useAuth } from '#/features/auth/contexts/auth-context'
import { useRunOnce } from '#/features/auth/hooks/use-run-once'
import {
  errorMessage,
  removeQueryFromUrl,
} from '#/features/auth/utils/auth.util'
import { AuthCard } from '#/features/auth/components/AuthCard'
import type { EmailLinkToken } from '#/features/auth/types/auth.type'

// The page the confirmation email links to. It POSTs the link's userId and
// token back once; success signs the user in and goes on to the app (which
// sends a new account to Onboarding).
export function ConfirmEmail({ userId, token }: EmailLinkToken) {
  const { confirmEmail } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const incomplete = !userId || !token

  useRunOnce(() => {
    if (incomplete) return
    removeQueryFromUrl()
    confirmEmail({ userId, token })
      .then(() => navigate({ to: '/dashboard', replace: true }))
      .catch((err: unknown) => {
        setError(errorMessage(err, 'Could not confirm your email'))
      })
  })

  if (incomplete || error) {
    return (
      <AuthCard title="Confirm your email">
        <p className="text-sm text-destructive">
          {error ??
            'This confirmation link is incomplete. Open the link from the email again.'}
        </p>
        <p className="text-sm text-muted-foreground">
          Links expire after a day.{' '}
          <Link to="/login" className="underline">
            Log in
          </Link>{' '}
          to get a new one.
        </p>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Confirm your email">
      <p className="text-sm text-muted-foreground">Confirming your email…</p>
    </AuthCard>
  )
}
