import { useAuth } from '@budget/ledger/auth/auth-context'
import {
  InboxAddress,
  InboxNotice,
} from '@/features/auth/components/InboxNotice'

// After signing up, and when someone signs in before confirming.
export function ConfirmEmailNotice({
  email,
  onBack,
}: {
  email: string
  onBack: () => void
}) {
  const { resendConfirmation } = useAuth()
  return (
    <InboxNotice
      email={email}
      resend={() => resendConfirmation(email)}
      onBack={onBack}
    >
      We sent a confirmation link to <InboxAddress email={email} />. Open it to
      finish setting up your account, then sign in here.
    </InboxNotice>
  )
}
