import { useProfile } from '@budget/ledger/profile/use-profile'
import { Stack } from 'expo-router'
import { FinishOnboarding } from '@/features/auth/components/FinishOnboarding'

// Everything behind sign-in. Onboarding isn't on the phone yet: a new account
// finishes it on the web app first.
export default function AppLayout() {
  const { isOnboarded, loading } = useProfile()

  if (loading) return null
  if (!isOnboarded) return <FinishOnboarding />

  return <Stack screenOptions={{ headerShown: false }} />
}
