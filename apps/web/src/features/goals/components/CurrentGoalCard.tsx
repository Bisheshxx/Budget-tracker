import { useState } from 'react'
import {
  goalErrorMessage,
  staleGoalNotice,
  useCreateGoal,
  useDeleteGoal,
  useUpdateGoal,
} from '#/features/goals/hooks/use-goals'
import {
  fitWarnings,
  formatGoalWindow,
  goalToFormValues,
  lastGoalOf,
  leftBeforeRewardCents,
} from '#/features/goals/utils/goal.util'
import { GOAL_CADENCE_LABELS } from '#/features/goals/constants/goals.constant'
import { GoalTermsForm } from '#/features/goals/components/GoalTermsForm'
import { Money } from '#/shared/components/Money'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import type { GoalTermsFormValues } from '#/features/goals/schema'
import type { CurrentGoalWindow, Goal } from '@budget/domain/types/goal.type'

// One of the three current windows: its goal, with Edit and Delete, or a
// "Set a goal" form with "Repeat last goal" when there is an earlier one of the
// same cadence in the history.
export function CurrentGoalCard({
  window,
  allWindows,
  history,
  onAddReward,
}: {
  window: CurrentGoalWindow
  /** All three current windows, for the fit warning. */
  allWindows: readonly CurrentGoalWindow[]
  /** The goals loaded so far, newest first, for "Repeat last goal". */
  history: readonly Goal[]
  onAddReward: (goal: Goal) => void
}) {
  const { goal } = window
  const checkFit = (limitCents: number) =>
    fitWarnings(allWindows, window.cadence, limitCents)
  // Kept here, not in the form: the refetch after a stale save swaps the form
  // out, and the user still needs to know why.
  const [notice, setNotice] = useState<string | null>(null)
  const reportStale = (err: unknown) => {
    const message = staleGoalNotice(err)
    if (message) setNotice(message)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{GOAL_CADENCE_LABELS[window.cadence]}</CardTitle>
        <CardDescription>{formatGoalWindow(window)}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {notice && (
          <div
            role="status"
            className="flex items-start justify-between gap-2 rounded-md border border-border p-3 text-sm"
          >
            <p>{notice}</p>
            <Button variant="ghost" size="xs" onClick={() => setNotice(null)}>
              Dismiss
            </Button>
          </div>
        )}
        {goal ? (
          <GoalDetails
            key={goal.id}
            goal={goal}
            checkFit={checkFit}
            onAddReward={onAddReward}
            onStale={reportStale}
          />
        ) : (
          <SetGoal
            window={window}
            checkFit={checkFit}
            last={lastGoalOf(history, window.cadence, window.windowStart)}
            onStale={reportStale}
          />
        )}
      </CardContent>
    </Card>
  )
}

function GoalDetails({
  goal,
  checkFit,
  onAddReward,
  onStale,
}: {
  goal: Goal
  checkFit: (limitCents: number) => string[]
  onAddReward: (goal: Goal) => void
  onStale: (err: unknown) => void
}) {
  const updateGoal = useUpdateGoal()
  const deleteGoal = useDeleteGoal()
  const [mode, setMode] = useState<'view' | 'edit' | 'confirm-delete'>('view')
  const [error, setError] = useState<string | null>(null)

  if (mode === 'edit') {
    return (
      <GoalTermsForm
        defaultValues={goalToFormValues(goal)}
        submitLabel="Save changes"
        checkFit={checkFit}
        onCancel={() => setMode('view')}
        onSave={async (input) => {
          try {
            await updateGoal.mutateAsync({ id: goal.id, input })
          } catch (err) {
            onStale(err)
            throw err
          }
          setMode('view')
        }}
      />
    )
  }

  const left = leftBeforeRewardCents(goal)

  return (
    <div className="flex flex-col gap-3 text-sm">
      <GoalAmounts goal={goal} />
      <p>
        {left >= 0 ? (
          <>
            <Money cents={left} currency={goal.currency} /> left before{' '}
            {goal.rewardName} is out of reach.
          </>
        ) : (
          <>
            <Money cents={-left} currency={goal.currency} tone="expense" /> over
            what leaves room for {goal.rewardName}.
          </>
        )}
      </p>

      {error && <p className="text-destructive">{error}</p>}

      {mode === 'confirm-delete' ? (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <span className="mr-auto">Delete this goal?</span>
          <Button variant="outline" size="sm" onClick={() => setMode('view')}>
            Keep it
          </Button>
          <Button
            variant="destructive"
            size="sm"
            disabled={deleteGoal.isPending}
            onClick={() => {
              setError(null)
              deleteGoal.mutate(goal.id, {
                onError: (err) => {
                  onStale(err)
                  setError(goalErrorMessage(err))
                  setMode('view')
                },
              })
            }}
          >
            Delete
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap justify-end gap-2">
          {goal.status === 'met' && (
            <Button size="sm" onClick={() => onAddReward(goal)}>
              Add reward expense
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => setMode('edit')}>
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMode('confirm-delete')}
          >
            Delete
          </Button>
        </div>
      )}
    </div>
  )
}

function SetGoal({
  window,
  checkFit,
  last,
  onStale,
}: {
  window: CurrentGoalWindow
  checkFit: (limitCents: number) => string[]
  last: Goal | null
  onStale: (err: unknown) => void
}) {
  const createGoal = useCreateGoal()
  // Bumped to remount the form with new defaults ("Repeat last goal").
  const [prefill, setPrefill] = useState<{
    key: number
    values?: GoalTermsFormValues
  }>({ key: 0 })

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          No goal for this window.
        </p>
        {last && (
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setPrefill((p) => ({
                key: p.key + 1,
                values: goalToFormValues(last),
              }))
            }
          >
            Repeat last goal
          </Button>
        )}
      </div>
      <GoalTermsForm
        key={prefill.key}
        defaultValues={prefill.values}
        submitLabel="Set goal"
        checkFit={checkFit}
        onSave={async (input) => {
          try {
            await createGoal.mutateAsync({ cadence: window.cadence, input })
          } catch (err) {
            onStale(err)
            throw err
          }
        }}
      />
    </div>
  )
}

/** Limit, spent and Reward, as the current list and the history show them. */
export function GoalAmounts({ goal }: { goal: Goal }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
      <dt className="text-muted-foreground">Limit</dt>
      <dd className="text-right">
        <Money cents={goal.limitCents} currency={goal.currency} />
      </dd>
      <dt className="text-muted-foreground">Spent</dt>
      <dd className="text-right">
        <Money cents={goal.spentCents} currency={goal.currency} />
      </dd>
      <dt className="text-muted-foreground">Reward</dt>
      <dd className="text-right">
        {goal.rewardName} (
        <Money cents={goal.rewardCents} currency={goal.currency} />)
      </dd>
    </dl>
  )
}
