import {
  fitWarnings,
  formatGoalWindow,
  goalToFormValues,
  lastGoalOf,
} from '@budget/ledger/goals/goal.util'
import { GOAL_CADENCE_LABELS } from '@budget/ledger/goals/goals.constant'
import {
  useCreateGoal,
  useDeleteGoal,
  useUpdateGoal,
} from '@budget/ledger/goals/use-goals'
import { useState } from 'react'
import type { CurrentGoalWindow, Goal } from '@budget/domain/types/goal.type'
import type { GoalTermsInput } from '@budget/ledger/goals/goals.schema'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { GoalTermsForm } from '@/features/goals/components/GoalTermsForm'
import { confirmAction } from '@/lib/dialogs'
import { Sheet } from '@/shared/components/Sheet'

interface GoalSheetProps {
  /** The goals of all three current windows, for the fit warning. */
  windows: readonly CurrentGoalWindow[]
  /** The goals loaded so far, newest first, for "Repeat last goal". */
  history: readonly Goal[]
  onClose: () => void
}

/** Set the goal of a current window, or edit or delete the one it has. */
export function GoalSheet({
  window,
  ...props
}: GoalSheetProps & {
  /** The window being worked on; null when closed. */
  window: CurrentGoalWindow | null
}) {
  return (
    <Sheet
      open={window !== null}
      title={window ? `${GOAL_CADENCE_LABELS[window.cadence]} goal` : ''}
      description={window ? formatGoalWindow(window) : undefined}
      onClose={props.onClose}
    >
      {window?.goal ? (
        <EditGoal key={window.goal.id} goal={window.goal} {...props} />
      ) : null}
      {window && !window.goal ? (
        <SetGoal key={window.windowStart} window={window} {...props} />
      ) : null}
    </Sheet>
  )
}

function EditGoal({ goal, windows, onClose }: GoalSheetProps & { goal: Goal }) {
  const updateGoal = useUpdateGoal()
  const deleteGoal = useDeleteGoal()

  const askDelete = () =>
    confirmAction({
      title: 'Delete this goal?',
      confirm: 'Delete',
      failure: 'Could not delete the goal',
      run: async () => {
        await deleteGoal.mutateAsync(goal.id)
        onClose()
      },
    })

  return (
    <>
      <GoalTermsForm
        defaultValues={goalToFormValues(goal)}
        submitLabel="Save changes"
        checkFit={(cents) => fitWarnings(windows, goal.cadence, cents)}
        onSave={async (input) => {
          await updateGoal.mutateAsync({ id: goal.id, input })
          onClose()
        }}
      />
      <Button variant="ghost" onPress={askDelete}>
        <Text className="text-destructive">Delete goal</Text>
      </Button>
    </>
  )
}

function SetGoal({
  window,
  windows,
  history,
  onClose,
}: GoalSheetProps & { window: CurrentGoalWindow }) {
  const createGoal = useCreateGoal()
  const last = lastGoalOf(history, window.cadence, window.windowStart)
  // Remounts the form with the last goal's terms.
  const [repeating, setRepeating] = useState(false)

  const onSave = async (input: GoalTermsInput) => {
    await createGoal.mutateAsync({ cadence: window.cadence, input })
    onClose()
  }

  return (
    <>
      {last && !repeating ? (
        <Button variant="outline" onPress={() => setRepeating(true)}>
          <Text>Repeat last goal</Text>
        </Button>
      ) : null}
      <GoalTermsForm
        key={repeating ? 'repeat' : 'blank'}
        defaultValues={last && repeating ? goalToFormValues(last) : undefined}
        submitLabel="Set goal"
        checkFit={(cents) => fitWarnings(windows, window.cadence, cents)}
        onSave={onSave}
      />
    </>
  )
}
