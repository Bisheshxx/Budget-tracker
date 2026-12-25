import { useHouseholds } from '@budget/ledger/households/use-households'
import { PinLedger } from '@budget/ledger/use-ledger'
import type { Goal } from '@budget/domain/types/goal.type'
import { rewardExpenseDefaults } from '@/features/goals/utils/goal-screen.util'
import { FormError } from '@/shared/components/FormError'
import { QuickAddForm } from '@/shared/components/QuickAddForm'
import { SheetHeader } from '@/shared/components/Sheet'

// "Add reward expense": the ordinary entry form, prefilled with the Reward.
// It always writes to the Personal household, the ledger Goals measure, even
// while a group is active. Nothing links it to the goal (docs/adr/0015).
export function RewardExpenseForm({
  goal,
  onDone,
}: {
  goal: Goal
  /** Called once it is saved, instead of closing the sheet. */
  onDone?: () => void
}) {
  const { households, loading } = useHouseholds()
  const personal = households.find((household) => household.isPersonal)

  return (
    <>
      <SheetHeader
        title="Add reward expense"
        description="Saved to your Personal household."
      />
      {personal ? (
        <PinLedger householdId={personal.id}>
          <QuickAddForm
            defaults={rewardExpenseDefaults(goal)}
            onDone={onDone}
          />
        </PinLedger>
      ) : null}
      {!personal && !loading ? (
        <FormError message="Your Personal household couldn't be loaded. Try again." />
      ) : null}
    </>
  )
}
