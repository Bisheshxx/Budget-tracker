import { useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useAuth } from '#/features/auth/contexts/auth-context'
import {
  useOAuthAuthorization,
  useOAuthDecision,
} from '#/features/auth/hooks/use-oauth-consent'
import {
  clearPendingOAuth,
  writePendingOAuth,
} from '#/features/auth/utils/pending-oauth.util'
import { AuthCard } from '#/features/auth/components/AuthCard'
import { Button } from '#/components/ui/button'
import { Skeleton } from '#/components/ui/skeleton'

const INVALID_LINK =
  'This sign-in link is invalid or has expired. Start again from Claude.'

/** The host a URL points at, or the URL itself when it can't be parsed. */
function hostOf(url: string): string {
  try {
    return new URL(url).host
  } catch {
    return url
  }
}

function leave(url: string): void {
  window.location.assign(url)
}

// The one screen of the API's OAuth server: a client such as Claude (over MCP)
// asks to act for the user, who allows or denies it. `search` is the request's
// query string, opaque here: it is relayed to the API, never built or edited.
// The browser only ever goes to the `redirectTo` the API returns, never to the
// query's `redirect_uri`, and never on an error. See docs/adr/0014.
export function OAuthConsent({
  search,
  // A full-page navigation; injectable because tests can't replace it.
  onRedirect = leave,
}: {
  search: string
  onRedirect?: (url: string) => void
}) {
  const { session, loading, signOut } = useAuth()
  const navigate = useNavigate()
  const signedIn = !!session
  const details = useOAuthAuthorization(search, signedIn)
  const decision = useOAuthDecision(search)
  // Stays set once a decision succeeds: the page is on its way out.
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (loading) return
    if (signedIn) {
      clearPendingOAuth()
      return
    }
    // Signed out (or just switched account): keep the request for after login.
    writePendingOAuth(search)
    navigate({ to: '/login', replace: true })
  }, [loading, signedIn, search, navigate])

  if (loading || !signedIn) return null

  if (details.isError || decision.isError) {
    return (
      <AuthCard title="Connect an app">
        <p className="text-sm text-destructive">{INVALID_LINK}</p>
      </AuthCard>
    )
  }

  if (!details.data) {
    return (
      <AuthCard title="Connect an app">
        <div aria-label="Loading" className="flex flex-col gap-3">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-9 w-full" />
        </div>
      </AuthCard>
    )
  }

  const { clientName, redirectUri } = details.data
  const busy = decision.isPending || sent

  const decide = (approve: boolean) => {
    decision.mutate(approve, {
      onSuccess: (redirectTo) => {
        setSent(true)
        onRedirect(redirectTo)
      },
    })
  }

  return (
    <AuthCard
      title={`${clientName ?? 'An app'} wants to access your Budget Tracker`}
      description={`You will be returned to ${hostOf(redirectUri)}.`}
    >
      <div className="text-sm">
        <p>It will be able to:</p>
        <ul className="mt-1 list-disc pl-5 text-muted-foreground">
          <li>see your households and their categories</li>
          <li>add transactions as you</li>
        </ul>
      </div>
      <p className="text-sm text-muted-foreground">
        Signed in as{' '}
        <span className="font-medium text-foreground">
          {session.user.email ?? 'your account'}
        </span>
        . Not you?{' '}
        <Button
          variant="link"
          className="h-auto p-0"
          disabled={busy}
          // Signing out flips this page to "signed out", which parks the
          // request and goes to /login.
          onClick={() => void signOut()}
        >
          Switch account
        </Button>
      </p>
      <div className="flex justify-end gap-2">
        <Button variant="outline" disabled={busy} onClick={() => decide(false)}>
          Deny
        </Button>
        <Button disabled={busy} onClick={() => decide(true)}>
          Allow
        </Button>
      </div>
    </AuthCard>
  )
}
