import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { AuthScreen, AuthTitle } from '@/features/auth/components/AuthScreen'
import { ConfirmEmailNotice } from '@/features/auth/components/ConfirmEmailNotice'
import { GoogleButton } from '@/features/auth/components/GoogleButton'
import { OrDivider } from '@/features/auth/components/OrDivider'
import { SignInForm } from '@/features/auth/components/SignInForm'
import { SwitchPrompt } from '@/features/auth/components/SwitchPrompt'
import { ThemeToggle } from '@/features/auth/components/ThemeToggle'
import { Icon } from '@/shared/components/Icon'

export default function SignInScreen() {
  // Someone who signed up but never opened the confirmation link.
  const [unconfirmed, setUnconfirmed] = useState<string | null>(null)
  if (unconfirmed) {
    return (
      <AuthScreen top={44}>
        <ConfirmEmailNotice
          email={unconfirmed}
          onBack={() => setUnconfirmed(null)}
        />
      </AuthScreen>
    )
  }
  return (
    <AuthScreen>
      {/* The toggle floats at the top corner, level with other headers. */}
      <View className="-mb-[30px] -mr-1 self-end">
        <ThemeToggle />
      </View>
      <View className="h-14 w-14 items-center justify-center rounded-[18px] bg-ink">
        <Icon name="chart" size={28} tone="ink-foreground" />
      </View>
      <AuthTitle title="Welcome back">Sign in to see your budget.</AuthTitle>
      <SignInForm
        onUnconfirmed={setUnconfirmed}
        onForgot={() => router.push('/forgot-password')}
      />
      <OrDivider />
      <GoogleButton label="Continue with Google" />
      <SwitchPrompt
        question="New here?"
        action="Create an account"
        onPress={() => router.push('/sign-up')}
      />
    </AuthScreen>
  )
}
