import { useAuth } from '@budget/ledger/auth/auth-context'
import { useHouseholds } from '@budget/ledger/households/use-households'
import { useProfile } from '@budget/ledger/profile/use-profile'
import { useQueryClient } from '@tanstack/react-query'
import { Slot } from 'expo-router'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { GoalCelebration } from '@/features/goals/components/GoalCelebration'
import { HouseholdEvents } from '@/features/households/components/HouseholdEvents'
import { Onboarding } from '@/features/profile/components/Onboarding'
import { ErrorScreen } from '@/shared/components/ErrorState'
import { SkeletonHome } from '@/shared/components/Skeleton'

// Everything behind sign-in. A new account finishes Onboarding first. Every
// screen needs the profile and the Households, so they are waited for here.
export default function AppLayout() {
  const { isOnboarded, loading, isError } = useProfile()
  const households = useHouseholds()

  if (loading) return <SkeletonHome />
  if (isError) return <CantStart />
  if (!isOnboarded) return <Onboarding />
  if (!households.active) {
    return households.isError ? <CantStart /> : <SkeletonHome />
  }

  return (
    <>
      <HouseholdEvents />
      <Slot />
      <GoalCelebration />
    </>
  )
}

function CantStart() {
  const queryClient = useQueryClient()
  const { signOut } = useAuth()
  return (
    <ErrorScreen
      onRetry={() => void queryClient.refetchQueries({ type: 'active' })}
    >
      <Button variant="link" onPress={() => void signOut()}>
        <Text>Sign out</Text>
      </Button>
    </ErrorScreen>
  )
}
