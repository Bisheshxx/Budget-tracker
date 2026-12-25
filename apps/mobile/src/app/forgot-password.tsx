import { useAuth } from '@budget/ledger/auth/auth-context'
import { router } from 'expo-router'
import { useState } from 'react'
import { AuthScreen, AuthTitle } from '@/features/auth/components/AuthScreen'
import { ForgotPasswordForm } from '@/features/auth/components/ForgotPasswordForm'
import {
  InboxAddress,
  InboxNotice,
} from '@/features/auth/components/InboxNotice'
import { BackButton } from '@/shared/components/ScreenHeader'

// The API answers the same whether or not the account exists, so nobody can
// probe for accounts, and so does this screen.
export default function ForgotPasswordScreen() {
  const { requestPasswordReset } = useAuth()
  const [sentTo, setSentTo] = useState<string | null>(null)
  return (
    <AuthScreen>
      <BackButton label="Back to sign in" />
      {sentTo ? (
        <InboxNotice
          email={sentTo}
          resend={() => requestPasswordReset(sentTo)}
          onBack={() => router.back()}
        >
          If an account uses <InboxAddress email={sentTo} />, a reset link is on
          its way. It works for one hour.
        </InboxNotice>
      ) : (
        <>
          <AuthTitle title="Reset your password">
            Enter the email you signed up with and we'll send you a link to
            choose a new password.
          </AuthTitle>
          <ForgotPasswordForm onSent={setSentTo} />
        </>
      )}
    </AuthScreen>
  )
}
