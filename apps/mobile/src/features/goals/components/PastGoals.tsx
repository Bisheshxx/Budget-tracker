import { useGoalHistory } from '@budget/ledger/goals/use-goals'
import { useState } from 'react'
import { View } from 'react-native'
import type { Goal } from '@budget/domain/types/goal.type'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { GoalIcon } from '@/features/goals/components/GoalIcon'
import { RewardExpenseForm } from '@/features/goals/components/RewardExpenseForm'
import {
  GOAL_STATUS_LABELS,
  goalHeading,
  goalView,
} from '@/features/goals/utils/goal-screen.util'
import { cn } from '@/lib/utils'
import { ListRow } from '@/shared/components/ListRow'
import { SectionTitle } from '@/shared/components/SectionTitle'
import { Sheet } from '@/shared/components/Sheet'

// Goals whose window is over, absent until there are any. The status is live:
// a late expense can turn a met goal into a missed one.
export function PastGoals() {
  const history = useGoalHistory()
  const [rewardGoal, setRewardGoal] = useState<Goal | null>(null)
  const past = history.goals.filter((goal) => goal.status !== 'active')
  if (past.length === 0) return null

  return (
    <View className="gap-3">
      <SectionTitle title="Past goals" />
      {past.map((goal) => (
        <PastGoal
          key={goal.id}
          goal={goal}
          onAddReward={() => setRewardGoal(goal)}
        />
      ))}
      {history.hasNextPage ? (
        <Button
          variant="outline"
          disabled={history.isFetchingNextPage}
          onPress={() => history.fetchNextPage()}
        >
          <Text>{history.isFetchingNextPage ? 'Loading…' : 'Show more'}</Text>
        </Button>
      ) : null}
      <Sheet
        open={rewardGoal !== null}
        label="Add reward expense"
        onClose={() => setRewardGoal(null)}
      >
        {rewardGoal ? <RewardExpenseForm goal={rewardGoal} /> : null}
      </Sheet>
    </View>
  )
}

function PastGoal({
  goal,
  onAddReward,
}: {
  goal: Goal
  onAddReward: () => void
}) {
  const met = goal.status === 'met'
  return (
    <Card className="px-4 py-1">
      <ListRow
        leading={<GoalIcon cadence={goal.cadence} />}
        title={goal.rewardName}
        subtitle={goalHeading(goal)}
        trailing={
          <Text
            variant="caption"
            className={cn('font-bold', met && 'text-income')}
          >
            {GOAL_STATUS_LABELS[goal.status]}
          </Text>
        }
      />
      <View className="flex-row items-center justify-between gap-3 pb-2.5">
        <Text variant="caption">{goalView(goal).spentLine}</Text>
        {met ? (
          <Button variant="ghost" hitSlop={8} onPress={onAddReward}>
            <Text>Add reward expense</Text>
          </Button>
        ) : null}
      </View>
    </Card>
  )
}
