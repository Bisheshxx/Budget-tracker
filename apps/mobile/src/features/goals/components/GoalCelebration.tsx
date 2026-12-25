import {
  useMarkCelebrated,
  usePendingCelebrations,
} from '@budget/ledger/goals/use-goals'
import { useState } from 'react'
import { View } from 'react-native'
import type { Goal } from '@budget/domain/types/goal.type'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { RewardExpenseForm } from '@/features/goals/components/RewardExpenseForm'
import { celebrationText } from '@/features/goals/utils/goal-screen.util'
import { Sheet } from '@/shared/components/Sheet'

const NONE: ReadonlySet<string> = new Set()

// The congratulation for goals met in windows that have just ended (ADR
// 0015), mounted once in the signed-in layout. Closing it stamps every goal
// it lists as celebrated, so no device shows them again. "Add reward expense"
// swaps the sheet's content and comes back; it dismisses nothing.
export function GoalCelebration() {
  const { goals: pending } = usePendingCelebrations()
  const markCelebrated = useMarkCelebrated()
  // Hidden at once, while the stamp is in flight; if it fails, they show
  // again the next time the app starts.
  const [dismissed, setDismissed] = useState(NONE)
  const [added, setAdded] = useState(NONE)
  const [rewardGoal, setRewardGoal] = useState<Goal | null>(null)
  const goals = pending.filter((goal) => !dismissed.has(goal.id))

  const dismiss = () => {
    const ids = goals.map((goal) => goal.id)
    if (ids.length === 0) return
    setDismissed(new Set([...dismissed, ...ids]))
    markCelebrated.mutate(ids)
  }

  if (rewardGoal) {
    return (
      <Sheet
        open
        title="Add reward expense"
        description="Saved to your personal ledger."
        onClose={() => setRewardGoal(null)}
      >
        <RewardExpenseForm
          goal={rewardGoal}
          onDone={() => {
            setAdded(new Set([...added, rewardGoal.id]))
            setRewardGoal(null)
          }}
        />
      </Sheet>
    )
  }

  return (
    <Sheet
      open={goals.length > 0}
      title={
        goals.length > 1 ? '🎉 You met your goals!' : '🎉 You met your goal!'
      }
      closeLabel="Close"
      onClose={dismiss}
    >
      {goals.map((goal) => (
        <View key={goal.id} className="gap-3">
          <Text>{celebrationText(goal)}</Text>
          <Button variant="outline" onPress={() => setRewardGoal(goal)}>
            <Text>Add reward expense</Text>
          </Button>
          {added.has(goal.id) ? (
            <Text className="text-sm text-primary">
              Added to your personal ledger.
            </Text>
          ) : null}
        </View>
      ))}
      <Button onPress={dismiss}>
        <Text>Nice!</Text>
      </Button>
    </Sheet>
  )
}
