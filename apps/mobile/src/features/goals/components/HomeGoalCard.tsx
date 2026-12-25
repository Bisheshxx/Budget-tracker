import { useCurrentGoals } from '@budget/ledger/goals/use-goals'
import { Pressable, View } from 'react-native'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { GoalIcon } from '@/features/goals/components/GoalIcon'
import { homeGoal } from '@/features/goals/utils/goal-screen.util'
import { Icon } from '@/shared/components/Icon'
import { SkeletonRows } from '@/shared/components/Skeleton'
import { ProgressBar } from '@/shared/components/ProgressBar'

/** The nearest goal on Home, or a nudge to set one. */
export function HomeGoalCard({ onPress }: { onPress: () => void }) {
  const { windows, loading } = useCurrentGoals()
  if (loading) return <SkeletonRows count={1} />
  // Never a nudge to set a goal when there may be one.
  if (windows.length === 0) return null
  const { cadence, title, line, progress } = homeGoal(windows)
  return (
    <Card>
      <Pressable
        role="button"
        className="flex-row items-center gap-3.5 p-4 active:opacity-70"
        onPress={onPress}
      >
        <GoalIcon cadence={cadence} />
        <View className="flex-1 gap-1.5">
          <Text className="font-bold text-[14px]" numberOfLines={1}>
            {title}
          </Text>
          <Text variant="caption" numberOfLines={1}>
            {line}
          </Text>
          <ProgressBar value={progress} />
        </View>
        <Icon name="chevron-right" tone="muted-foreground" />
      </Pressable>
    </Card>
  )
}
