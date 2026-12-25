import { View } from 'react-native'
import type { Goal } from '@budget/domain/types/goal.type'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import {
  GOAL_STATUS_LABELS,
  goalHeading,
} from '@/features/goals/utils/goal-screen.util'
import { Money } from '@/shared/components/Money'

// The status is live: a late expense can turn a met goal into a missed one.
export function GoalHistoryRow({
  goal,
  onAddReward,
}: {
  goal: Goal
  onAddReward: () => void
}) {
  return (
    <View className="gap-2 rounded-[22px] bg-card p-5">
      <View className="flex-row justify-between gap-3">
        <Text className="flex-1 text-sm font-medium">{goalHeading(goal)}</Text>
        <Text
          className={
            goal.status === 'met'
              ? 'text-sm font-medium text-income'
              : 'text-sm text-muted-foreground'
          }
        >
          {GOAL_STATUS_LABELS[goal.status]}
        </Text>
      </View>
      <View className="flex-row flex-wrap items-baseline gap-1">
        <Money
          cents={goal.spentCents}
          currency={goal.currency}
          className="text-sm"
        />
        <Text variant="muted">spent of</Text>
        <Money
          cents={goal.limitCents}
          currency={goal.currency}
          className="text-sm"
        />
        <Text variant="muted">· {goal.rewardName}</Text>
      </View>
      {goal.status === 'met' ? (
        <Button
          variant="secondary"
          size="sm"
          className="self-start"
          onPress={onAddReward}
        >
          <Text>Add reward expense</Text>
        </Button>
      ) : null}
    </View>
  )
}
