import { useState } from 'react'
import { View } from 'react-native'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { AuthTitle } from '@/features/auth/components/AuthScreen'
import { showError } from '@/lib/notify-error'
import { showToast } from '@/lib/toast-store'
import { Icon } from '@/shared/components/Icon'

// Shown once an email has gone out. Its link opens the web app, which
// finishes the job; then they sign in here.
export function InboxNotice({
  email,
  children,
  resend,
  onBack,
}: {
  email: string
  /** What was sent and what to do with it. */
  children: ReactNode
  resend: () => Promise<void>
  onBack: () => void
}) {
  const [sending, setSending] = useState(false)

  const sendAgain = async () => {
    setSending(true)
    try {
      await resend()
      showToast(`Sent again to ${email}`)
    } catch (err) {
      showError(err, 'Could not send the email')
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <View className="h-14 w-14 items-center justify-center rounded-[18px] bg-income-bg">
        <Icon name="mail" size={28} tone="income" />
      </View>
      <AuthTitle title="Check your inbox">{children}</AuthTitle>
      <Button onPress={onBack}>
        <Text>Back to sign in</Text>
      </Button>
      <Button
        variant="link"
        disabled={sending}
        onPress={() => void sendAgain()}
      >
        <Text>Didn't get it? Send again</Text>
      </Button>
    </>
  )
}

/** The address inside the notice's text. */
export function InboxAddress({ email }: { email: string }) {
  return <Text className="font-bold">{email}</Text>
}
