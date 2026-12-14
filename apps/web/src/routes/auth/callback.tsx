import { createFileRoute } from '@tanstack/react-router'
import { oauthCallbackSearchSchema } from '#/features/auth/schemas/auth.schema'
import { OAuthCallback } from '#/features/auth/components/OAuthCallback'

// Where the API's Google flow returns the browser: `?code=` to exchange for
// tokens, or `?error=` (ADR 0013).
export const Route = createFileRoute('/auth/callback')({
  validateSearch: (search) => oauthCallbackSearchSchema.parse(search),
  component: AuthCallbackPage,
})

function AuthCallbackPage() {
  const { code, error } = Route.useSearch()
  return <OAuthCallback code={code} error={error} />
}
