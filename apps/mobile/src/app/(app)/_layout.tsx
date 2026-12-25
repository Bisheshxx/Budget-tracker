import { useProfile } from '@budget/ledger/profile/use-profile'
import { Slot } from 'expo-router'
import { GoalCelebration } from '@/features/goals/components/GoalCelebration'
import { HouseholdEvents } from '@/features/households/components/HouseholdEvents'
import { Onboarding } from '@/features/profile/components/Onboarding'

// Everything behind sign-in. A new account finishes Onboarding first.
export default function AppLayout() {
  const { isOnboarded, loading } = useProfile()

  if (loading) return null
  if (!isOnboarded) return <Onboarding />

  return (
    <>
      <HouseholdEvents />
      <Slot />
      <GoalCelebration />
    </>
  )
}
