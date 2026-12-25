import {
  useMarkCelebrated,
  usePendingCelebrations,
} from '@budget/ledger/goals/use-goals'
import { useState } from 'react'
import { View } from 'react-native'
import type { Goal } from '@budget/domain/types/goal.type'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { RewardExpenseForm } from '@/features/goals/components/RewardExpenseForm'
import { celebrationText } from '@/features/goals/utils/goal-screen.util'
import { Icon } from '@/shared/components/Icon'
import { Sheet, useCloseSheet } from '@/shared/components/Sheet'

const NONE: ReadonlySet<string> = new Set()

// The congratulation for goals met in windows that have just ended (ADR
// 0015), mounted once in the signed-in layout. Closing it stamps every goal
// it lists as celebrated, so no device shows them again.
export function GoalCelebration() {
  const { goals: pending } = usePendingCelebrations()
  const markCelebrated = useMarkCelebrated()
  // Hidden at once, while the stamp is in flight; if it fails, they show
  // again the next time the app starts.
  const [dismissed, setDismissed] = useState(NONE)
  const goals = pending.filter((goal) => !dismissed.has(goal.id))

  const dismiss = () => {
    const ids = goals.map((goal) => goal.id)
    if (ids.length === 0) return
    setDismissed(new Set([...dismissed, ...ids]))
    markCelebrated.mutate(ids)
  }

  return (
    <Sheet open={goals.length > 0} label="Goal met" onClose={dismiss}>
      <MetGoals goals={goals} />
    </Sheet>
  )
}

// "Add reward expense" swaps the sheet's content and comes back.
function MetGoals({ goals }: { goals: readonly Goal[] }) {
  const close = useCloseSheet()
  const [rewardGoal, setRewardGoal] = useState<Goal | null>(null)
  const [added, setAdded] = useState(NONE)

  if (rewardGoal) {
    return (
      <RewardExpenseForm
        goal={rewardGoal}
        onDone={() => {
          setAdded(new Set([...added, rewardGoal.id]))
          setRewardGoal(null)
        }}
      />
    )
  }
  return (
    <>
      <View className="items-center gap-2.5 py-2">
        <View className="h-14 w-14 items-center justify-center rounded-full bg-income-bg">
          <Icon name="gift" size={24} tone="income" strokeWidth={1.8} />
        </View>
        <Text variant="h2">
          {goals.length > 1 ? 'You met your goals!' : 'You met your goal!'}
        </Text>
      </View>
      {goals.map((goal) => (
        <Card key={goal.id} flat className="gap-3 px-4 py-3.5">
          <Text className="text-[14px]">{celebrationText(goal)}</Text>
          {added.has(goal.id) ? (
            <Text variant="label" className="text-income">
              Added to your Personal household.
            </Text>
          ) : (
            <Button
              variant="ghost"
              className="self-start"
              hitSlop={8}
              onPress={() => setRewardGoal(goal)}
            >
              <Text>Add reward expense</Text>
            </Button>
          )}
        </Card>
      ))}
      <Button onPress={close}>
        <Text>Nice!</Text>
      </Button>
    </>
  )
}
