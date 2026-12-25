import { useServices } from '../services-context'
import { useEffect } from 'react'
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { isDataError } from '@budget/api/data-error'
import { invalidateGoalViews, queryKeys } from '../query-keys'
import { useProfile } from '../profile/use-profile'
import type { GoalTermsInput } from './goals.schema'
import type {
  CurrentGoalWindow,
  Goal,
  GoalCadence,
} from '@budget/domain/types/goal.type'

// Goals are the user's own, not the active Household's (docs/adr/0015), so
// their keys are scoped by profile and nothing here reads useLedger: switching
// Household changes no goal screen.

function useProfileId(): string | null {
  return useProfile().profile?.id ?? null
}

const NO_WINDOWS: CurrentGoalWindow[] = []
const NO_GOALS: Goal[] = []

/** The three current windows (monthly, half-yearly, yearly). */
export function useCurrentGoals() {
  const { goals: goalService } = useServices()
  const profileId = useProfileId()
  const query = useQuery({
    queryKey: queryKeys.goals.current(profileId ?? ''),
    queryFn: () => goalService.listCurrent(),
    enabled: !!profileId,
  })
  return {
    windows: query.data ?? NO_WINDOWS,
    loading: !profileId || query.isLoading,
    isError: query.isError,
    error: query.error,
  }
}

/** Every goal, newest window first, a page at a time. */
export function useGoalHistory() {
  const { goals: goalService } = useServices()
  const profileId = useProfileId()
  const queryClient = useQueryClient()

  const query = useInfiniteQuery({
    queryKey: queryKeys.goals.history(profileId ?? ''),
    queryFn: ({ pageParam }) => goalService.listPage(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: !!profileId,
  })

  // A cursor the API no longer accepts: start again from the first page.
  const staleCursor =
    isDataError(query.error) && query.error.reason === 'request.invalid-cursor'
  useEffect(() => {
    if (!staleCursor) return
    void queryClient.resetQueries({
      queryKey: queryKeys.goals.history(profileId ?? ''),
    })
  }, [staleCursor, queryClient, profileId])

  return {
    goals: query.data?.pages.flatMap((page) => page.items) ?? NO_GOALS,
    loading: !profileId || query.isLoading,
    isError: query.isError && !staleCursor,
    error: query.error,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
  }
}

/**
 * The message for a failed goal save or delete. A goal set in another tab, or
 * one deleted elsewhere, also means the list on screen is out of date, so the
 * hooks below refetch on those errors.
 */
export function goalErrorMessage(err: unknown): string {
  if (isDataError(err) && err.reason === 'goal.already-exists') {
    return 'You already have a goal for this window.'
  }
  if (isDataError(err) && err.code === 'not-found') {
    return 'That goal no longer exists.'
  }
  return err instanceof Error ? err.message : 'Could not save your goal.'
}

/**
 * What to tell the user when a save or delete failed because the goal on
 * screen is out of date: one was set for the window elsewhere, or this one was
 * deleted elsewhere. The lists refetch on those errors, which replaces the
 * form, so the card shows this instead. Null for any other failure.
 */
export function staleGoalNotice(err: unknown): string | null {
  if (isDataError(err) && err.reason === 'goal.already-exists') {
    return 'A goal was already set for this window somewhere else, so that one is shown here.'
  }
  if (isDataError(err) && err.code === 'not-found') {
    return 'That goal was deleted somewhere else.'
  }
  return null
}

function useGoalMutation<TVars, TData>(
  mutationFn: (vars: TVars) => Promise<TData>,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    // The form or card shows the error (goalErrorMessage / staleGoalNotice).
    meta: { showsOwnErrors: true },
    // Return the promise so mutateAsync resolves once the lists are fresh.
    onSuccess: () => invalidateGoalViews(queryClient),
    onError: (err) => {
      if (
        isDataError(err) &&
        (err.code === 'conflict' || err.code === 'not-found')
      ) {
        void invalidateGoalViews(queryClient)
      }
    },
  })
}

export function useCreateGoal() {
  const { goals: goalService } = useServices()
  return useGoalMutation(
    ({ cadence, input }: { cadence: GoalCadence; input: GoalTermsInput }) =>
      goalService.create(cadence, input),
  )
}

export function useUpdateGoal() {
  const { goals: goalService } = useServices()
  return useGoalMutation(
    ({ id, input }: { id: string; input: GoalTermsInput }) =>
      goalService.update(id, input),
  )
}

export function useDeleteGoal() {
  const { goals: goalService } = useServices()
  return useGoalMutation((id: string) => goalService.remove(id))
}

/** Met goals whose congratulation dialog hasn't been dismissed yet. */
export function usePendingCelebrations() {
  const { goals: goalService } = useServices()
  const profileId = useProfileId()
  const query = useQuery({
    queryKey: queryKeys.goals.pendingCelebrations(profileId ?? ''),
    queryFn: () => goalService.listPendingCelebrations(),
    enabled: !!profileId,
  })
  return { goals: query.data ?? NO_GOALS }
}

/**
 * Stamp goals as celebrated, so the dialog never shows them again on any
 * device. They leave the pending list at once, so the dialog doesn't reopen
 * while the call is in flight; a failure refetches and shows them again.
 */
export function useMarkCelebrated() {
  const { goals: goalService } = useServices()
  const profileId = useProfileId()
  const queryClient = useQueryClient()
  const queryKey = queryKeys.goals.pendingCelebrations(profileId ?? '')

  return useMutation({
    mutationFn: (ids: string[]) => goalService.markCelebrated(ids),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData<Goal[]>(queryKey, (pending) =>
        pending?.filter((goal) => !ids.includes(goal.id)),
      )
    },
    onSettled: () => invalidateGoalViews(queryClient),
  })
}
