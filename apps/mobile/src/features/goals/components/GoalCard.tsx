import { formatGoalWindow } from '@budget/ledger/goals/goal.util'
import { GOAL_CADENCE_LABELS } from '@budget/ledger/goals/goals.constant'
import { View } from 'react-native'
import type { CurrentGoalWindow, Goal } from '@budget/domain/types/goal.type'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import {
  goalProgress,
  goalStanding,
} from '@/features/goals/utils/goal-screen.util'
import { cn } from '@/lib/utils'
import { Money } from '@/shared/components/Money'
import { ProgressBar } from '@/shared/components/ProgressBar'

/** A current window: its goal and how it's going, or a way to set one. */
export function GoalCard({
  window,
  onOpen,
}: {
  window: CurrentGoalWindow
  onOpen: () => void
}) {
  return (
    <Card>
      <CardContent className="gap-4">
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1 gap-1">
            <CardTitle>{GOAL_CADENCE_LABELS[window.cadence]}</CardTitle>
            <Text variant="muted">{formatGoalWindow(window)}</Text>
          </View>
          <Button variant="secondary" size="sm" onPress={onOpen}>
            <Text>{window.goal ? 'Edit' : 'Set a goal'}</Text>
          </Button>
        </View>
        {window.goal ? (
          <GoalDetails goal={window.goal} />
        ) : (
          <Text variant="muted">No goal for this window.</Text>
        )}
      </CardContent>
    </Card>
  )
}

function GoalDetails({ goal }: { goal: Goal }) {
  const standing = goalStanding(goal)
  return (
    <View className="gap-3">
      <View className="flex-row items-baseline gap-2">
        <Money
          cents={goal.spentCents}
          currency={goal.currency}
          className="text-2xl font-semibold"
        />
        <Text variant="muted">of</Text>
        <Money
          cents={goal.limitCents}
          currency={goal.currency}
          className="text-muted-foreground"
        />
      </View>
      <ProgressBar
        value={goalProgress(goal)}
        className={cn(standing.over && 'bg-expense')}
      />
      <Text className={cn('text-sm', standing.over && 'text-expense')}>
        {standing.text}
      </Text>
    </View>
  )
}
