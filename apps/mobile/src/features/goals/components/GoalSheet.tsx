import { fitWarnings, goalToFormValues } from '@budget/ledger/goals/goal.util'
import { useDeleteGoal, useUpdateGoal } from '@budget/ledger/goals/use-goals'
import { useState } from 'react'
import { View } from 'react-native'
import type { CurrentGoalWindow, Goal } from '@budget/domain/types/goal.type'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { GoalBar } from '@/features/goals/components/GoalBar'
import { GoalIcon } from '@/features/goals/components/GoalIcon'
import { GoalTermsForm } from '@/features/goals/components/GoalTermsForm'
import { goalView, windowLine } from '@/features/goals/utils/goal-screen.util'
import { confirmAction } from '@/lib/dialogs'
import { showToast } from '@/lib/toast-store'
import { cn } from '@/lib/utils'
import { DeleteButton } from '@/shared/components/DeleteButton'
import { Facts } from '@/shared/components/Facts'
import { Icon } from '@/shared/components/Icon'
import { Sheet, SheetHeader, useCloseSheet } from '@/shared/components/Sheet'

interface GoalSheetProps {
  goal: Goal | null
  /** The goals of all three current windows, for the fit warning. */
  windows: readonly CurrentGoalWindow[]
  onClose: () => void
}

/** A current goal: how it's going, changing its terms, and deleting it. */
export function GoalSheet({ goal, windows, onClose }: GoalSheetProps) {
  return (
    <Sheet open={goal !== null} label="Goal" onClose={onClose}>
      {goal ? <OpenGoal goal={goal} windows={windows} /> : null}
    </Sheet>
  )
}

function OpenGoal({
  goal,
  windows,
}: {
  goal: Goal
  windows: readonly CurrentGoalWindow[]
}) {
  const [editing, setEditing] = useState(false)
  const updateGoal = useUpdateGoal()
  const close = useCloseSheet()

  if (!editing) {
    return <GoalDetails goal={goal} onEdit={() => setEditing(true)} />
  }
  return (
    <>
      <SheetHeader title="Edit goal" description={windowLine(goal)} />
      <GoalTermsForm
        defaultValues={goalToFormValues(goal)}
        submitLabel="Save changes"
        window={{ ...goal, goal }}
        currency={goal.currency}
        checkFit={(cents) => fitWarnings(windows, goal.cadence, cents)}
        onSave={async (input) => {
          await updateGoal.mutateAsync({ id: goal.id, input })
          showToast(`Saved ${input.rewardName}`)
          close()
        }}
      />
    </>
  )
}

function GoalDetails({ goal, onEdit }: { goal: Goal; onEdit: () => void }) {
  const deleteGoal = useDeleteGoal()
  const close = useCloseSheet()
  const view = goalView(goal)

  const askDelete = () =>
    confirmAction({
      title: 'Delete this goal?',
      confirm: 'Delete',
      failure: 'Could not delete the goal',
      run: async () => {
        await deleteGoal.mutateAsync(goal.id)
        showToast('Goal deleted')
        close()
      },
    })

  return (
    <>
      <View className="flex-row items-center gap-3.5">
        <GoalIcon cadence={goal.cadence} />
        <View className="flex-1 gap-0.5">
          <Text variant="h2" numberOfLines={1}>
            {goal.rewardName}
          </Text>
          <Text variant="caption">{windowLine(goal)}</Text>
        </View>
        <Button variant="roundFlat" aria-label="Close" onPress={close}>
          <Icon name="close" size={18} />
        </Button>
      </View>
      <View className="gap-2.5">
        <View className="flex-row items-baseline gap-2.5">
          <Text className="font-bold text-[40px] tracking-[-1px] tabular-nums">
            {view.percent}
          </Text>
          <Text
            className={cn(
              'shrink font-bold text-[14px]',
              view.over ? 'text-expense' : 'text-muted-foreground',
            )}
          >
            {view.status}
          </Text>
        </View>
        <GoalBar goal={goal} height={10} />
      </View>
      <Facts facts={view.facts} />
      <Button onPress={onEdit}>
        <Text>Edit goal</Text>
      </Button>
      <DeleteButton
        label="Delete goal"
        disabled={deleteGoal.isPending}
        onPress={askDelete}
      />
    </>
  )
}
