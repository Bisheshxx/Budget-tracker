import { router } from 'expo-router'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { AuthScreen } from '@/features/auth/components/AuthScreen'
import { ForgotPasswordForm } from '@/features/auth/components/ForgotPasswordForm'

// The API answers the same whether or not the account exists, so nobody can
// probe for accounts, and so does this screen.
export default function ForgotPasswordScreen() {
  const [sentTo, setSentTo] = useState<string | null>(null)
  return (
    <AuthScreen
      title={sentTo ? 'Check your email' : 'Reset your password'}
      description="Enter your email and we'll send you a link to choose a new one."
    >
      {sentTo ? (
        <Text>
          If there's an account for {sentTo}, we've sent it a link to reset the
          password. The link works for an hour. Then sign in here with the new
          one.
        </Text>
      ) : (
        <ForgotPasswordForm onSent={setSentTo} />
      )}
      <Button variant="link" onPress={() => router.back()}>
        <Text>Back to sign in</Text>
      </Button>
    </AuthScreen>
  )
}
