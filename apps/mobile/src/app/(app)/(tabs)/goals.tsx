import { useCurrentGoals, useGoalHistory } from '@budget/ledger/goals/use-goals'
import { useState } from 'react'
import type { Goal } from '@budget/domain/types/goal.type'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { GoalCard } from '@/features/goals/components/GoalCard'
import { GoalSheet } from '@/features/goals/components/GoalSheet'
import { GoalSummary } from '@/features/goals/components/GoalSummary'
import { NewGoalSheet } from '@/features/goals/components/NewGoalSheet'
import { PastGoals } from '@/features/goals/components/PastGoals'
import { LoadError } from '@/shared/components/ErrorState'
import { Fab } from '@/shared/components/Fab'
import { Bone, RowBones, Skeleton } from '@/shared/components/Skeleton'
import { Icon } from '@/shared/components/Icon'
import { IconCircle } from '@/shared/components/IconCircle'
import { Screen } from '@/shared/components/Screen'
import { ScreenHeader } from '@/shared/components/ScreenHeader'

// Goals are the user's own and always measure the Personal household, so
// there is no Household switcher here (docs/adr/0015).
export default function GoalsScreen() {
  const { windows, loading, isError } = useCurrentGoals()
  const history = useGoalHistory()
  const [open, setOpen] = useState<Goal | null>(null)
  const [creating, setCreating] = useState(false)
  const goals = windows.flatMap((window) => window.goal ?? [])

  return (
    <Screen
      fab={
        windows.length > 0 ? (
          <Fab label="New goal" onPress={() => setCreating(true)} />
        ) : null
      }
    >
      <ScreenHeader title="Goals" />
      <Text variant="muted" className="-mt-1.5">
        Goals are yours and always measure your Personal household, whichever
        group you're viewing.
      </Text>
      {windows.length === 0 ? (
        <GoalsPending loading={loading} isError={isError} />
      ) : goals.length === 0 ? (
        <NoGoals onCreate={() => setCreating(true)} />
      ) : (
        <GoalSummary windows={windows} />
      )}
      {goals.map((goal) => (
        <GoalCard key={goal.id} goal={goal} onOpen={() => setOpen(goal)} />
      ))}
      <PastGoals />
      <GoalSheet goal={open} windows={windows} onClose={() => setOpen(null)} />
      <NewGoalSheet
        open={creating}
        windows={windows}
        history={history.goals}
        onClose={() => setCreating(false)}
      />
    </Screen>
  )
}

/** In place of the goals until they arrive. */
function GoalsPending({
  loading,
  isError,
}: {
  loading: boolean
  isError: boolean
}) {
  if (isError) return <LoadError />
  if (!loading) return null
  return (
    <Skeleton gap={18}>
      <Bone className="h-[132px] rounded-[22px]" />
      <RowBones count={1} />
      <RowBones count={1} />
    </Skeleton>
  )
}

function NoGoals({ onCreate }: { onCreate: () => void }) {
  return (
    <Card className="items-center gap-2.5 px-[18px] py-6">
      <IconCircle>
        <Icon name="target" strokeWidth={1.8} />
      </IconCircle>
      <Text className="font-bold">No goals yet</Text>
      <Text variant="muted" className="text-center">
        Keep your spending under a limit and enjoy a reward.
      </Text>
      <Button className="mt-1" onPress={onCreate}>
        <Text>Create a goal</Text>
      </Button>
    </Card>
  )
}
