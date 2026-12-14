import { createFileRoute } from '@tanstack/react-router'
import { emailLinkSearchSchema } from '#/features/auth/schemas/auth.schema'
import { ResetPasswordForm } from '#/features/auth/components/ResetPasswordForm'

// Landing page for the reset email's link
// (`/reset-password?userId=…&token=…`, ADR 0013).
export const Route = createFileRoute('/reset-password')({
  validateSearch: (search) => emailLinkSearchSchema.parse(search),
  component: ResetPasswordPage,
})

function ResetPasswordPage() {
  const { userId, token } = Route.useSearch()
  return <ResetPasswordForm userId={userId} token={token} />
}
