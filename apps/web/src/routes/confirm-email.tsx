import { createFileRoute } from '@tanstack/react-router'
import { emailLinkSearchSchema } from '#/features/auth/schemas/auth.schema'
import { ConfirmEmail } from '#/features/auth/components/ConfirmEmail'

// Landing page for the confirmation email's link
// (`/confirm-email?userId=…&token=…`, ADR 0013).
export const Route = createFileRoute('/confirm-email')({
  validateSearch: (search) => emailLinkSearchSchema.parse(search),
  component: ConfirmEmailPage,
})

function ConfirmEmailPage() {
  const { userId, token } = Route.useSearch()
  return <ConfirmEmail userId={userId} token={token} />
}
