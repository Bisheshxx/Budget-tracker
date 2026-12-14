import { GoalAmounts } from '#/features/goals/components/CurrentGoalCard'
import { formatGoalWindow } from '#/features/goals/utils/goal.util'
import { GOAL_CADENCE_LABELS } from '#/features/goals/constants/goals.constant'
import { useInfiniteScrollSentinel } from '#/shared/hooks/use-infinite-scroll-sentinel'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Skeleton } from '#/components/ui/skeleton'
import type { Goal, GoalStatus } from '@budget/domain/types/goal.type'

const STATUS: Record<
  GoalStatus,
  { label: string; variant: 'default' | 'secondary' | 'outline' }
> = {
  met: { label: 'Met', variant: 'default' },
  missed: { label: 'Missed', variant: 'secondary' },
  active: { label: 'Active', variant: 'outline' },
}

// Every goal, newest window first, loading more as the end scrolls into view.
// The status is live: a late expense can turn a met goal into a missed one.
export function GoalHistory({
  goals,
  loading,
  isError,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  onAddReward,
}: {
  goals: readonly Goal[]
  loading: boolean
  isError: boolean
  hasNextPage: boolean
  isFetchingNextPage: boolean
  fetchNextPage: () => void
  onAddReward: (goal: Goal) => void
}) {
  const sentinelRef = useInfiniteScrollSentinel<HTMLLIElement>(
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  )

  if (loading) {
    return (
      <div aria-label="Loading" className="flex flex-col gap-3">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    )
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Your past goals couldn&apos;t be loaded.
      </p>
    )
  }

  if (goals.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Goals you set show up here, with whether you met them.
      </p>
    )
  }

  return (
    <ul className="flex flex-col divide-y divide-border">
      {goals.map((goal) => (
        <li key={goal.id} className="flex flex-col gap-2 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium">
              {GOAL_CADENCE_LABELS[goal.cadence]} · {formatGoalWindow(goal)}
            </span>
            <Badge variant={STATUS[goal.status].variant}>
              {STATUS[goal.status].label}
            </Badge>
          </div>
          <GoalAmounts goal={goal} />
          {goal.status === 'met' && (
            <Button
              variant="outline"
              size="sm"
              className="self-end"
              onClick={() => onAddReward(goal)}
            >
              Add reward expense
            </Button>
          )}
        </li>
      ))}
      <li ref={sentinelRef} aria-hidden="true">
        {isFetchingNextPage && <Skeleton className="mt-3 h-16 w-full" />}
      </li>
    </ul>
  )
}
