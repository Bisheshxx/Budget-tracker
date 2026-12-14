import { useEffect, useState } from 'react'
import {
  useMarkCelebrated,
  usePendingCelebrations,
} from '#/features/goals/hooks/use-goals'
import { spareCents } from '#/features/goals/utils/goal.util'
import { RewardExpenseForm } from '#/features/goals/components/RewardExpenseForm'
import { Dialog } from '#/shared/components/Dialog'
import { Money } from '#/shared/components/Money'
import { useDialog } from '#/shared/hooks/use-dialog'
import { DIALOG, useUiStore } from '#/shared/stores/ui-store'
import { Button } from '#/components/ui/button'
import type { Goal } from '@budget/domain/types/goal.type'

// The congratulation for goals met in windows that have just ended (ADR 0015).
// Mounted once in the signed-in layout. One dialog lists every pending goal,
// since the monthly, half-yearly and yearly windows can end together. Closing
// it, by "Nice!" or by dismissing it, stamps them all as celebrated, so it
// never shows them again on any device. "Add reward expense" swaps to the
// prefilled expense form and comes back here; it doesn't dismiss anything.
// Missed goals never get a message.
export function GoalCelebration() {
  const { goals: pending } = usePendingCelebrations()
  // Dismissed here, hidden at once: the stamp is still in flight when the
  // dialog closes, and the list must not reopen it meanwhile. If the stamp
  // fails, they show again on the next load.
  const [dismissed, setDismissed] = useState<ReadonlySet<string>>(new Set())
  const goals = pending.filter((goal) => !dismissed.has(goal.id))
  const markCelebrated = useMarkCelebrated()
  const celebration = useDialog(DIALOG.goalCelebration)
  const reward = useDialog(DIALOG.celebrationRewardExpense)
  const anyDialogOpen = useUiStore((s) => s.activeDialog !== null)
  const openDialog = useUiStore((s) => s.openDialog)
  // The goal whose reward is being added, while the swap is open.
  const [rewardGoal, setRewardGoal] = useState<Goal | null>(null)
  // Goals whose reward expense was saved from here, to say so. The button
  // stays: nothing tracks whether the reward was bought (docs/adr/0015).
  const [added, setAdded] = useState<ReadonlySet<string>>(new Set())

  // Show it when there is something to celebrate, without covering a dialog
  // the user already has open.
  const shouldOpen = goals.length > 0 && !anyDialogOpen && !rewardGoal
  useEffect(() => {
    if (shouldOpen) openDialog(DIALOG.goalCelebration)
  }, [shouldOpen, openDialog])

  function dismiss() {
    const ids = goals.map((goal) => goal.id)
    if (ids.length === 0) return
    setDismissed((before) => new Set([...before, ...ids]))
    markCelebrated.mutate(ids)
  }

  function addReward(goal: Goal) {
    setRewardGoal(goal)
    reward.open()
  }

  function backFromReward() {
    setRewardGoal(null)
    celebration.open()
  }

  function rewardSaved() {
    if (rewardGoal) {
      const id = rewardGoal.id
      setAdded((before) => new Set([...before, id]))
    }
    backFromReward()
  }

  return (
    <>
      <Dialog
        name={DIALOG.goalCelebration}
        title={
          goals.length > 1 ? '🎉 You met your goals!' : '🎉 You met your goal!'
        }
        onClose={dismiss}
      >
        <ul className="flex flex-col gap-4">
          {goals.map((goal) => (
            <li key={goal.id} className="flex flex-col gap-2">
              <p className="text-sm">
                You kept your {goal.cadence} spending under{' '}
                <Money
                  cents={goal.limitCents}
                  currency={goal.currency}
                  className="font-semibold"
                />
                , with{' '}
                <Money
                  cents={spareCents(goal)}
                  currency={goal.currency}
                  className="font-semibold"
                />{' '}
                to spare for <strong>{goal.rewardName}</strong> (
                <Money cents={goal.rewardCents} currency={goal.currency} />
                ).
              </p>
              <Button
                variant="outline"
                size="sm"
                className="self-start"
                onClick={() => addReward(goal)}
              >
                Add reward expense
              </Button>
              {added.has(goal.id) && (
                <p className="text-sm text-primary">
                  Added to your personal ledger.
                </p>
              )}
            </li>
          ))}
        </ul>
        <div className="flex justify-end">
          <Button
            onClick={() => {
              dismiss()
              celebration.close()
            }}
          >
            Nice!
          </Button>
        </div>
      </Dialog>

      <Dialog
        name={DIALOG.celebrationRewardExpense}
        title="Add reward expense"
        description="Saved to your personal ledger."
        onClose={backFromReward}
      >
        {rewardGoal && (
          <RewardExpenseForm goal={rewardGoal} onDone={rewardSaved} />
        )}
      </Dialog>
    </>
  )
}
