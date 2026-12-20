import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect } from 'react'
import { useAuth } from '@budget/ledger/auth/auth-context'
import { useProfile } from '@budget/ledger/profile/use-profile'
import { OnboardingForm } from '#/features/profile/components/OnboardingForm'
import { readPendingInvite } from '#/features/households/utils/invite.util'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'

export const Route = createFileRoute('/onboarding')({
  component: OnboardingPage,
})

function OnboardingPage() {
  const { session, loading: authLoading } = useAuth()
  const { isOnboarded, loading: profileLoading } = useProfile()
  const navigate = useNavigate()
  const loading = authLoading || profileLoading

  // Where a set-up user goes: back to the invite they arrived with, if any,
  // else the Dashboard. Both exits below use it; if either went straight to
  // /dashboard it could land after `_authed`'s own redirect to the invite and
  // override it.
  const leave = useCallback(() => {
    const token = readPendingInvite()
    if (token) {
      navigate({ to: '/join/$token', params: { token }, replace: true })
    } else {
      navigate({ to: '/dashboard', replace: true })
    }
  }, [navigate])

  // Gate: unauthenticated → login; already onboarded → leave.
  useEffect(() => {
    if (loading) return
    if (!session) {
      navigate({ to: '/login', replace: true })
    } else if (isOnboarded) {
      leave()
    }
  }, [loading, session, isOnboarded, navigate, leave])

  // Avoid a flash of the form while we resolve auth/profile or redirect away.
  if (loading || !session || isOnboarded) return null

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-lg flex-col justify-center px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Set up your space</CardTitle>
          <CardDescription>
            Two quick required fields and you're in. The rest is optional — you
            can change any of it later in Settings.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <OnboardingForm onComplete={leave} />
        </CardContent>
      </Card>
    </main>
  )
}
