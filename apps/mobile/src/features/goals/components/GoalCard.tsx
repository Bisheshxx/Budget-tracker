import { Pressable, View } from 'react-native'
import type { Goal } from '@budget/domain/types/goal.type'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { GoalBar } from '@/features/goals/components/GoalBar'
import { GoalIcon } from '@/features/goals/components/GoalIcon'
import { goalView, windowLine } from '@/features/goals/utils/goal-screen.util'
import { cn } from '@/lib/utils'

/** A current goal and how it's going; pressing it opens it. */
export function GoalCard({ goal, onOpen }: { goal: Goal; onOpen: () => void }) {
  const view = goalView(goal)
  return (
    <Card>
      <Pressable
        role="button"
        className="gap-3 p-[18px] active:opacity-70"
        onPress={onOpen}
      >
        <View className="flex-row items-center gap-3.5">
          <GoalIcon cadence={goal.cadence} />
          <View className="flex-1 gap-0.5">
            <Text className="font-bold" numberOfLines={1}>
              {goal.rewardName}
            </Text>
            <Text variant="caption">{windowLine(goal)}</Text>
          </View>
          <Text className="font-bold text-[17px] tabular-nums">
            {view.percent}
          </Text>
        </View>
        <GoalBar goal={goal} height={8} />
        <View className="gap-0.5">
          <Text className="font-semibold text-[13px]">{view.spentLine}</Text>
          <Text variant="caption" className={cn(view.over && 'text-expense')}>
            {view.status}
          </Text>
        </View>
      </Pressable>
    </Card>
  )
}
