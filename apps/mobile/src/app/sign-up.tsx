import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { AuthScreen } from '@/features/auth/components/AuthScreen'
import { CheckEmailNotice } from '@/features/auth/components/CheckEmailNotice'
import { GoogleButton } from '@/features/auth/components/GoogleButton'
import { OrDivider } from '@/features/auth/components/OrDivider'
import { SignUpForm } from '@/features/auth/components/SignUpForm'

export default function SignUpScreen() {
  // The address the confirmation link went to, once sign-up succeeds.
  const [sentTo, setSentTo] = useState<string | null>(null)
  return (
    <AuthScreen
      title={sentTo ? 'Check your email' : 'Create your account'}
      description="Start staying on top of your cashflow."
    >
      {sentTo ? (
        <CheckEmailNotice email={sentTo} />
      ) : (
        <View className="gap-4">
          <GoogleButton />
          <OrDivider />
          <SignUpForm onSent={setSentTo} />
        </View>
      )}
      <Button variant="link" onPress={() => router.back()}>
        <Text>Already have an account? Sign in</Text>
      </Button>
    </AuthScreen>
  )
}
