import { useServices } from '../services-context'
import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { invalidateTransactionViews, queryKeys } from '../query-keys'
import { useLedger } from '../use-ledger'
import { resolvePeriod } from '@budget/domain/lib/period'
import type { RecentlyPostedItem } from '@budget/api/recurring/IRecurringTransactionRepository'
import type { RecurringInput } from './recurring.schema'
import type { RecurringService } from './recurring-service'
import type {
  RecurringOccurrence,
  RecurringTransaction,
} from '@budget/domain/types/recurring.type'

const recurringQueryOptions = (
  recurringService: RecurringService,
  householdId: string,
) =>
  queryOptions({
    queryKey: queryKeys.recurring.list(householdId),
    queryFn: () => recurringService.listAll(householdId),
  })

interface RecurringResult {
  recurringTransactions: RecurringTransaction[]
  loading: boolean
  isError: boolean
  error: unknown
}

// All of the active Household's recurring templates (active + deactivated), for
// the management screen. Disabled until the Household resolves.
export function useRecurringTransactions(): RecurringResult {
  const { recurring: recurringService } = useServices()
  const { ledger, loading: ledgerLoading } = useLedger()
  const householdId = ledger?.householdId ?? null

  const query = useQuery({
    ...recurringQueryOptions(recurringService, householdId ?? ''),
    enabled: !!householdId,
  })

  return {
    recurringTransactions: query.data ?? [],
    loading: ledgerLoading || query.isLoading,
    isError: query.isError,
    error: query.error,
  }
}

function useInvalidateRecurring() {
  const { ledger } = useLedger()
  const householdId = ledger?.householdId ?? null
  const queryClient = useQueryClient()
  return () => {
    if (!householdId) return
    return queryClient.invalidateQueries({
      queryKey: queryKeys.recurring.list(householdId),
    })
  }
}

export function useCreateRecurring() {
  const { recurring: recurringService } = useServices()
  const { ledger, today } = useLedger()
  const invalidate = useInvalidateRecurring()

  return useMutation({
    mutationFn: (input: RecurringInput) => {
      if (!ledger) throw new Error('No group loaded')
      return recurringService.create(ledger, input, today)
    },
    onSuccess: invalidate,
  })
}

export function useUpdateRecurring() {
  const { recurring: recurringService } = useServices()
  const { today } = useLedger()
  const invalidate = useInvalidateRecurring()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: RecurringInput }) =>
      recurringService.update(id, input, today),
    onSuccess: invalidate,
  })
}

export function useDeactivateRecurring() {
  const { recurring: recurringService } = useServices()
  const invalidate = useInvalidateRecurring()

  return useMutation({
    mutationFn: (id: string) => recurringService.deactivate(id),
    onSuccess: invalidate,
  })
}

export function useDeleteRecurring() {
  const { recurring: recurringService } = useServices()
  const invalidate = useInvalidateRecurring()

  return useMutation({
    mutationFn: (id: string) => recurringService.delete(id),
    onSuccess: invalidate,
  })
}

// Whether a template has confirmed history — drives the delete confirm
// dialog's copy only, not delete's actual (always-safe) behavior.
export function useHasConfirmedHistory(id: string) {
  const { recurring: recurringService } = useServices()
  return useQuery({
    queryKey: queryKeys.recurring.confirmedHistory(id),
    queryFn: () => recurringService.hasConfirmedHistory(id),
  })
}

// Skip the next (not-yet-posted) occurrence of a template ahead of time, e.g.
// "don't post rent this month". Invalidates the recurring list so any shown
// "next occurrence" recomputes.
export function useSkipUpcoming() {
  const { recurring: recurringService } = useServices()
  const invalidate = useInvalidateRecurring()

  return useMutation({
    mutationFn: ({
      recurringTransactionId,
      occurrenceDate,
    }: {
      recurringTransactionId: string
      occurrenceDate: string
    }) => recurringService.skipUpcoming(recurringTransactionId, occurrenceDate),
    onSuccess: invalidate,
  })
}

// Invalidate everything an undo touches: the recently-posted list plus the
// Cashflow totals the affected transaction feeds.
function useInvalidateAfterResolve() {
  const { ledger } = useLedger()
  const householdId = ledger?.householdId ?? null
  const queryClient = useQueryClient()

  return () => {
    if (!householdId) return
    return Promise.all([
      queryClient.invalidateQueries({
        queryKey: queryKeys.recurring.recent(householdId),
      }),
      invalidateTransactionViews(queryClient, householdId),
      queryClient.invalidateQueries({
        queryKey: queryKeys.reports.all(householdId),
      }),
    ])
  }
}

interface RecentlyPostedResult {
  items: RecentlyPostedItem[]
  loading: boolean
  isError: boolean
  error: unknown
}

// Occurrences the server auto-posted in the current Period, joined with their
// template and the transaction they created — the Dashboard's "Recently
// posted" list.
export function useRecentlyPosted(): RecentlyPostedResult {
  const { recurring: recurringService } = useServices()
  const { ledger, today, loading: ledgerLoading } = useLedger()
  const id = ledger?.householdId ?? ''
  const periodKey = resolvePeriod(today, ledger?.periodStartDay ?? 1).start

  const query = useQuery({
    queryKey: queryKeys.recurring.recent(id, periodKey),
    queryFn: () => recurringService.listRecentlyPosted(id, periodKey),
    enabled: !!id,
  })

  return {
    items: query.data ?? [],
    loading: ledgerLoading || query.isLoading,
    isError: query.isError,
    error: query.error,
  }
}

// Undo an auto-posted transaction: the backend deletes it and marks its
// occurrence skipped.
export function useUndoOccurrence() {
  const { recurring: recurringService } = useServices()
  const invalidate = useInvalidateAfterResolve()

  return useMutation({
    mutationFn: (occurrence: RecurringOccurrence) =>
      recurringService.undo(occurrence),
    onSuccess: invalidate,
  })
}
