import { useAuth } from '@budget/ledger/auth/auth-context'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { alertError } from '@/lib/dialogs'

// Shown after sign-up, and when someone signs in before confirming. The link
// opens the web app, which finishes the confirmation; then they sign in here.
export function CheckEmailNotice({ email }: { email: string }) {
  const { resendConfirmation } = useAuth()
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')

  const resend = async () => {
    setStatus('sending')
    try {
      await resendConfirmation(email)
      setStatus('sent')
    } catch (err) {
      setStatus('idle')
      alertError(err, 'Could not resend the email')
    }
  }

  return (
    <Card>
      <CardContent className="gap-3">
        <Text>
          We sent a confirmation link to {email}. Open it to finish setting up
          your account, then sign in here.
        </Text>
        <Button
          variant="outline"
          disabled={status === 'sending'}
          onPress={() => void resend()}
        >
          <Text>{status === 'sending' ? 'Sending…' : 'Resend email'}</Text>
        </Button>
        {status === 'sent' ? (
          <Text variant="muted">
            Sent again. If it isn't there in a minute, check your spam folder.
          </Text>
        ) : null}
      </CardContent>
    </Card>
  )
}
