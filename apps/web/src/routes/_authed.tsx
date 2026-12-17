import {
  Outlet,
  createFileRoute,
  useLocation,
  useNavigate,
} from '@tanstack/react-router'
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { useAuth } from '@budget/ledger/auth/auth-context'
import { useProfile } from '@budget/ledger/profile/use-profile'
import { useHouseholdEvents } from '@budget/ledger/households/use-household-events'
import { readPendingInvite } from '#/features/households/utils/invite.util'
import { readPendingOAuth } from '#/features/auth/utils/pending-oauth.util'
import { DashboardSkeleton } from '#/shared/components/skeleton-loaders/DashboardSkeleton'
import { RecurringSkeleton } from '#/shared/components/skeleton-loaders/RecurringSkeleton'
import { ReportsSkeleton } from '#/shared/components/skeleton-loaders/ReportsSkeleton'
import { SettingsSkeleton } from '#/shared/components/skeleton-loaders/SettingsSkeleton'
import { GoalCelebration } from '#/features/goals/components/GoalCelebration'

const AUTHED_ROUTE_SKELETONS: Partial<Record<string, () => ReactNode>> = {
  '/dashboard': DashboardSkeleton,
  '/reports': ReportsSkeleton,
  '/recurring': RecurringSkeleton,
  '/settings': SettingsSkeleton,
}

// Pathless protected layout. Any route nested under `_authed` requires a
// session AND a completed Onboarding. The guard runs client-side (SSR deferred
// per ADR 0001): while auth/profile resolve we render nothing; unauthenticated
// users go to /login and authenticated-but-unconfigured users go to /onboarding.
// RLS remains the server-side backstop, not the source of truth here.
export const Route = createFileRoute('/_authed')({
  component: AuthedLayout,
})

function AuthedLayout() {
  const { session, loading: authLoading } = useAuth()
  const { isOnboarded, loading: profileLoading } = useProfile()
  const navigate = useNavigate()
  const pathname = useLocation({ select: (location) => location.pathname })
  const loading = authLoading || profileLoading
  // Live updates from other members of the active Household.
  useHouseholdEvents()

  useEffect(() => {
    if (loading) return
    if (!session) {
      navigate({ to: '/login', replace: true })
    } else if (!isOnboarded) {
      navigate({ to: '/onboarding', replace: true })
    } else {
      // An app (e.g. Claude over MCP) asked for consent while signed out: go
      // back to it. A full-page load, not the router, so the OAuth query string
      // arrives unchanged. The consent page clears the parked request.
      const pendingOAuth = readPendingOAuth()
      if (pendingOAuth) {
        window.location.replace(`/oauth/consent${pendingOAuth}`)
        return
      }
      // Arrived via an invite link while signed out: finish that first. The
      // join page clears the parked token, so this redirects only once.
      const token = readPendingInvite()
      if (token) {
        navigate({ to: '/join/$token', params: { token }, replace: true })
      }
    }
  }, [loading, session, isOnboarded, navigate])

  if (loading) {
    const Skeleton = AUTHED_ROUTE_SKELETONS[pathname]
    return Skeleton ? <Skeleton /> : null
  }

  if (!session || !isOnboarded) return null

  return (
    <>
      <Outlet />
      {/* Congratulations for goals met in windows that just ended. */}
      <GoalCelebration />
    </>
  )
}
