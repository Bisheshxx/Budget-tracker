import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { OAuthConsent } from '#/features/auth/components/OAuthConsent'

// Where the API's OAuth server (`/oauth/authorize`, for Claude over MCP) sends
// the browser for the user's consent. Deliberately outside `_authed`, like
// /join/$token: a signed-out visitor must not lose the request, so it is parked
// and `_authed` brings them back here once they are in. See docs/adr/0014.
export const Route = createFileRoute('/oauth/consent')({
  component: OAuthConsentPage,
})

function OAuthConsentPage() {
  // The query string exactly as the API sent it. Read from the address bar on
  // the first client render, before the router rewrites it into its own
  // canonical form: the request is relayed to the API byte for byte.
  const [search] = useState(() =>
    typeof window === 'undefined' ? '' : window.location.search,
  )
  return <OAuthConsent search={search} />
}
