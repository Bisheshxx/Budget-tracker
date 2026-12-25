import { useCurrentGoals, useGoalHistory } from '@budget/ledger/goals/use-goals'
import { useState } from 'react'
import { FlatList, RefreshControl, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { CurrentGoalWindow, Goal } from '@budget/domain/types/goal.type'
import { Text } from '@/components/ui/text'
import { GoalCard } from '@/features/goals/components/GoalCard'
import { GoalHistoryRow } from '@/features/goals/components/GoalHistoryRow'
import { GoalSheet } from '@/features/goals/components/GoalSheet'
import { RewardExpenseForm } from '@/features/goals/components/RewardExpenseForm'
import { ScreenHeader } from '@/shared/components/ScreenHeader'
import { Sheet } from '@/shared/components/Sheet'
import { useBottomSpace } from '@/shared/hooks/use-bottom-space'
import { usePullToRefresh } from '@/shared/hooks/use-pull-to-refresh'

// Goals are the user's own and always measure the Personal household, so
// there is no Household switcher here (docs/adr/0015).
export default function GoalsScreen() {
  const current = useCurrentGoals()
  const history = useGoalHistory()
  const refresh = usePullToRefresh()
  const paddingBottom = useBottomSpace()
  const [open, setOpen] = useState<CurrentGoalWindow | null>(null)
  const [rewardGoal, setRewardGoal] = useState<Goal | null>(null)

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <FlatList
        data={history.goals}
        keyExtractor={(goal) => goal.id}
        contentContainerStyle={{
          gap: 12,
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom,
        }}
        refreshControl={<RefreshControl {...refresh} />}
        ListHeaderComponent={
          <View className="gap-4 pb-2">
            <ScreenHeader title="Goals" />
            <Text variant="muted">
              Keep your personal spending under a limit, and enjoy the reward.
            </Text>
            {current.isError ? (
              <Text className="text-sm text-destructive">
                Your goals couldn't be loaded. Pull to try again.
              </Text>
            ) : null}
            {current.windows.map((window) => (
              <GoalCard
                key={window.cadence}
                window={window}
                onOpen={() => setOpen(window)}
              />
            ))}
            <Text variant="h4" className="pt-2">
              Past and current
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <GoalHistoryRow goal={item} onAddReward={() => setRewardGoal(item)} />
        )}
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (history.hasNextPage && !history.isFetchingNextPage) {
            history.fetchNextPage()
          }
        }}
        ListEmptyComponent={
          <Text variant="muted">
            {history.isError
              ? "Your past goals couldn't be loaded."
              : 'Goals you set show up here, with whether you met them.'}
          </Text>
        }
      />
      <GoalSheet
        window={open}
        windows={current.windows}
        history={history.goals}
        onClose={() => setOpen(null)}
      />
      <Sheet
        open={rewardGoal !== null}
        title="Add reward expense"
        description="Saved to your personal ledger."
        onClose={() => setRewardGoal(null)}
      >
        {rewardGoal ? (
          <RewardExpenseForm
            goal={rewardGoal}
            onDone={() => setRewardGoal(null)}
          />
        ) : null}
      </Sheet>
    </SafeAreaView>
  )
}
