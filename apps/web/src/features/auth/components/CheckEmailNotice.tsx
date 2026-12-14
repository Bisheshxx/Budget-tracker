import { useState } from 'react'
import { useAuth } from '#/features/auth/contexts/auth-context'
import { errorMessage } from '#/features/auth/utils/auth.util'
import { Button } from '#/components/ui/button'

// "Check your email" with a resend button: shown after sign-up, and when
// someone tries to log in before confirming.
export function CheckEmailNotice({ email }: { email: string }) {
  const { resendConfirmation } = useAuth()
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState<string | null>(null)

  async function resend() {
    setError(null)
    setStatus('sending')
    try {
      await resendConfirmation(email)
      setStatus('sent')
    } catch (err) {
      setStatus('idle')
      setError(errorMessage(err, 'Could not resend the email'))
    }
  }

  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-md border border-border bg-muted p-3 text-sm"
    >
      <p>
        We sent a confirmation link to <strong>{email}</strong>. Open it to
        finish setting up your account.
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={resend}
        disabled={status === 'sending'}
      >
        {status === 'sending' ? 'Sending…' : 'Resend email'}
      </Button>
      {status === 'sent' && (
        <p className="text-muted-foreground">
          Sent again. If it isn't there in a minute, check your spam folder.
        </p>
      )}
      {error && <p className="text-destructive">{error}</p>}
    </div>
  )
}
