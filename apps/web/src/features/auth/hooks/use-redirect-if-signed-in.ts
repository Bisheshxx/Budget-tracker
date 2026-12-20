import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useAuth } from '@budget/ledger/auth/auth-context'

// For the signed-out screens (log in, sign up): someone already signed in has
// nothing to do there, so send them on to the Dashboard. The signed-in layout
// takes it from there (Onboarding, a parked invite or OAuth request).
export function useRedirectIfSignedIn(): void {
  const { session, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && session) navigate({ to: '/dashboard', replace: true })
  }, [loading, session, navigate])
}
