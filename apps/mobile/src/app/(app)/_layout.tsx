import { useProfile } from '@budget/ledger/profile/use-profile'
import { Stack } from 'expo-router'
import { GoalCelebration } from '@/features/goals/components/GoalCelebration'
import { HouseholdEvents } from '@/features/households/components/HouseholdEvents'
import { Onboarding } from '@/features/profile/components/Onboarding'
import { useThemeColors } from '@/lib/use-theme-colors'

// The tabs stay underneath anything that opens straight onto a pushed screen.
export const unstable_settings = { anchor: '(tabs)' }

// Everything behind sign-in. A new account finishes Onboarding first.
export default function AppLayout() {
  const { isOnboarded, loading } = useProfile()
  const colors = useThemeColors()

  if (loading) return null
  if (!isOnboarded) return <Onboarding />

  return (
    <>
      <HouseholdEvents />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="add" options={{ presentation: 'modal' }} />
      </Stack>
      <GoalCelebration />
    </>
  )
}
