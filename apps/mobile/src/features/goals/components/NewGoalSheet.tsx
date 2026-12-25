import {
  fitWarnings,
  goalToFormValues,
  lastGoalOf,
} from '@budget/ledger/goals/goal.util'
import { GOAL_CADENCE_LABELS } from '@budget/ledger/goals/goals.constant'
import { useCreateGoal } from '@budget/ledger/goals/use-goals'
import { useProfile } from '@budget/ledger/profile/use-profile'
import { useState } from 'react'
import { View } from 'react-native'
import type { ReactNode } from 'react'
import type { CurrentGoalWindow, Goal } from '@budget/domain/types/goal.type'
import type { GoalTermsInput } from '@budget/ledger/goals/goals.schema'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { GoalTermsForm } from '@/features/goals/components/GoalTermsForm'
import { showToast } from '@/lib/toast-store'
import { OptionChips } from '@/shared/components/OptionChips'
import { Sheet, SheetHeader, useCloseSheet } from '@/shared/components/Sheet'

interface NewGoalProps {
  /** All three current windows; a goal goes in one that has none. */
  windows: readonly CurrentGoalWindow[]
  /** The goals loaded so far, newest first, for "Repeat last goal". */
  history: readonly Goal[]
}

export function NewGoalSheet({
  open,
  onClose,
  ...props
}: NewGoalProps & { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} label="New goal" onClose={onClose}>
      <SheetHeader title="New goal" />
      <NewGoal {...props} />
    </Sheet>
  )
}

function NewGoal({ windows, history }: NewGoalProps) {
  // As they were on opening: saving fills the chosen window, and the form
  // must not jump to another one while the sheet slides away.
  const [free] = useState(() => windows.filter((window) => !window.goal))
  const [window, setWindow] = useState(free.at(0))

  if (!window) {
    return (
      <Text variant="muted">
        Each window already has a goal. Open one to change it.
      </Text>
    )
  }
  return (
    <GoalForWindow
      window={window}
      windows={windows}
      history={history}
      windowPicker={
        <View className="gap-1.5">
          <Text variant="label" nativeID="goal-window">
            Window
          </Text>
          <OptionChips
            labelId="goal-window"
            options={free.map(({ cadence }) => ({
              value: cadence,
              label: GOAL_CADENCE_LABELS[cadence],
            }))}
            value={window.cadence}
            onChange={(cadence) =>
              setWindow(free.find((option) => option.cadence === cadence))
            }
          />
        </View>
      }
    />
  )
}

function GoalForWindow({
  window,
  windows,
  history,
  windowPicker,
}: NewGoalProps & { window: CurrentGoalWindow; windowPicker: ReactNode }) {
  const { profile } = useProfile()
  const createGoal = useCreateGoal()
  const close = useCloseSheet()
  // Remounts the form with the last goal's terms.
  const [repeating, setRepeating] = useState<Goal | null>(null)
  const last = lastGoalOf(history, window.cadence, window.windowStart)

  const onSave = async (input: GoalTermsInput) => {
    await createGoal.mutateAsync({ cadence: window.cadence, input })
    showToast(`Goal “${input.rewardName}” created`)
    close()
  }

  return (
    <GoalTermsForm
      key={repeating?.id}
      defaultValues={repeating ? goalToFormValues(repeating) : undefined}
      submitLabel="Create goal"
      window={window}
      currency={profile?.currency ?? 'USD'}
      checkFit={(cents) => fitWarnings(windows, window.cadence, cents)}
      onSave={onSave}
    >
      {windowPicker}
      {last && last !== repeating ? (
        <Button
          variant="ghost"
          className="self-start"
          hitSlop={8}
          onPress={() => setRepeating(last)}
        >
          <Text>Repeat last goal: {last.rewardName}</Text>
        </Button>
      ) : null}
    </GoalTermsForm>
  )
}
