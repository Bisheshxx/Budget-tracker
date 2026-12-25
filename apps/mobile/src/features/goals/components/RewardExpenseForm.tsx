import { useHouseholds } from '@budget/ledger/households/use-households'
import { PinLedger } from '@budget/ledger/use-ledger'
import type { Goal } from '@budget/domain/types/goal.type'
import { Text } from '@/components/ui/text'
import { rewardExpenseDefaults } from '@/features/goals/utils/goal-screen.util'
import { QuickAddForm } from '@/shared/components/QuickAddForm'

// "Add reward expense": the ordinary entry form, prefilled with the Reward.
// It always writes to the Personal household, the ledger Goals measure, even
// while a group is active. Nothing links it to the goal (docs/adr/0015).
export function RewardExpenseForm({
  goal,
  onDone,
}: {
  goal: Goal
  onDone: () => void
}) {
  const { households, loading } = useHouseholds()
  const personal = households.find((household) => household.isPersonal)

  if (!personal) {
    return loading ? null : (
      <Text className="text-sm text-destructive">
        Your personal ledger couldn't be loaded. Try again.
      </Text>
    )
  }
  return (
    <PinLedger householdId={personal.id}>
      <QuickAddForm
        defaults={rewardExpenseDefaults(goal)}
        submitLabel="Add expense"
        onDone={onDone}
      />
    </PinLedger>
  )
}
