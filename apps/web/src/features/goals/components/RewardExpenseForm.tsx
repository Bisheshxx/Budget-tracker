import { fromCents } from '@budget/domain/lib/money'
import { QuickAddForm } from '#/shared/components/QuickAddForm'
import { useHouseholds } from '@budget/ledger/households/use-households'
import { PinLedger, useLedger } from '@budget/ledger/use-ledger'
import type { Goal } from '@budget/domain/types/goal.type'

// "Add reward expense": the ordinary add-transaction form, prefilled with the
// Reward. It always writes to the Personal household, even while a group is
// active, because that is the ledger Goals measure; PinLedger points the form,
// its category picker and its cache refreshes there. The user picks the
// category and saves. Nothing links the expense to the goal (docs/adr/0015).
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
      <p className="text-sm text-destructive">
        Your personal ledger couldn&apos;t be loaded. Try again.
      </p>
    )
  }

  return (
    <PinLedger householdId={personal.id}>
      <PrefilledForm goal={goal} onDone={onDone} />
    </PinLedger>
  )
}

function PrefilledForm({ goal, onDone }: { goal: Goal; onDone: () => void }) {
  // Today in the Personal household's zone (useLedger is pinned to it).
  const { today } = useLedger()
  return (
    <QuickAddForm
      defaultValues={{
        amount: String(fromCents(goal.rewardCents)),
        type: 'expense',
        categoryId: '',
        transactionDate: today,
        note: goal.rewardName,
      }}
      submitLabel="Add expense"
      onSuccess={onDone}
    />
  )
}
