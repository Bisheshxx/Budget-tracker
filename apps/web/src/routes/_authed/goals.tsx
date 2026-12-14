import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
  useCurrentGoals,
  useGoalHistory,
} from '#/features/goals/hooks/use-goals'
import { CurrentGoalCard } from '#/features/goals/components/CurrentGoalCard'
import { GoalHistory } from '#/features/goals/components/GoalHistory'
import { RewardExpenseForm } from '#/features/goals/components/RewardExpenseForm'
import { Dialog } from '#/shared/components/Dialog'
import { useDialog } from '#/shared/hooks/use-dialog'
import { DIALOG } from '#/shared/stores/ui-store'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { Skeleton } from '#/components/ui/skeleton'
import type { Goal } from '@budget/domain/types/goal.type'

// Goals (docs/adr/0015): the three current windows and every past goal. Goals
// are the user's own and always measure the Personal household, so this page
// ignores the household picker. The congratulation email links here, so the
// path must stay /goals.
export const Route = createFileRoute('/_authed/goals')({
  component: GoalsPage,
})

function GoalsPage() {
  const current = useCurrentGoals()
  const history = useGoalHistory()
  const rewardDialog = useDialog(DIALOG.goalRewardExpense)
  const [rewardGoal, setRewardGoal] = useState<Goal | null>(null)

  function addReward(goal: Goal) {
    setRewardGoal(goal)
    rewardDialog.open()
  }

  return (
    <main className="mx-auto w-full max-w-[98.5rem] px-4 py-6 lg:py-8">
      <h1 className="text-2xl font-semibold">Goals</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Keep your personal spending under a limit, and buy yourself the reward
        if there&apos;s room left. Group spending doesn&apos;t count.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        {current.loading ? (
          [0, 1, 2].map((i) => <Skeleton key={i} className="h-64 w-full" />)
        ) : current.isError ? (
          <p className="text-sm text-destructive md:col-span-3">
            Your goals couldn&apos;t be loaded.
          </p>
        ) : (
          current.windows.map((window) => (
            <CurrentGoalCard
              key={window.cadence}
              window={window}
              allWindows={current.windows}
              history={history.goals}
              onAddReward={addReward}
            />
          ))
        )}
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>All goals</CardTitle>
        </CardHeader>
        <CardContent>
          <GoalHistory
            goals={history.goals}
            loading={history.loading}
            isError={history.isError}
            hasNextPage={history.hasNextPage}
            isFetchingNextPage={history.isFetchingNextPage}
            fetchNextPage={history.fetchNextPage}
            onAddReward={addReward}
          />
        </CardContent>
      </Card>

      <Dialog
        name={DIALOG.goalRewardExpense}
        title="Add reward expense"
        description="Saved to your personal ledger."
        onClose={() => setRewardGoal(null)}
      >
        {rewardGoal && (
          <RewardExpenseForm
            goal={rewardGoal}
            onDone={() => {
              setRewardGoal(null)
              rewardDialog.close()
            }}
          />
        )}
      </Dialog>
    </main>
  )
}
