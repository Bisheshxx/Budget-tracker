import { router } from 'expo-router'
import { useState } from 'react'
import { AuthScreen, AuthTitle } from '@/features/auth/components/AuthScreen'
import { ConfirmEmailNotice } from '@/features/auth/components/ConfirmEmailNotice'
import { GoogleButton } from '@/features/auth/components/GoogleButton'
import { OrDivider } from '@/features/auth/components/OrDivider'
import { SignUpForm } from '@/features/auth/components/SignUpForm'
import { SwitchPrompt } from '@/features/auth/components/SwitchPrompt'
import { BackButton } from '@/shared/components/ScreenHeader'

export default function SignUpScreen() {
  // The address the confirmation link went to, once sign-up succeeds.
  const [sentTo, setSentTo] = useState<string | null>(null)
  return (
    <AuthScreen>
      <BackButton label="Back to sign in" />
      {sentTo ? (
        <ConfirmEmailNotice email={sentTo} onBack={() => router.back()} />
      ) : (
        <>
          <AuthTitle title="Create your account">
            Track spending on your own or with the people you live with.
          </AuthTitle>
          <SignUpForm onSent={setSentTo} />
          <OrDivider />
          <GoogleButton label="Sign up with Google" />
          <SwitchPrompt
            question="Already have an account?"
            action="Sign in"
            onPress={() => router.back()}
          />
        </>
      )}
    </AuthScreen>
  )
}
