import { useQuery } from '@tanstack/react-query'
import type { PeriodRange } from '@budget/domain/lib/period'
import { queryKeys } from '../query-keys'
import { useServices } from '../services-context'
import { useLedger } from '../use-ledger'

/**
 * What the active Household spent on each day of a range, in cents by
 * 'YYYY-MM-DD'; a day with no spending has no entry. `enabled` lets a screen
 * that only sometimes draws days skip the fetch.
 */
export function useDailySpending(range: PeriodRange, enabled = true) {
  const { transactions: transactionService } = useServices()
  const { ledger } = useLedger()
  const id = ledger?.householdId ?? ''

  const query = useQuery({
    queryKey: queryKeys.reports.daily(id, range),
    queryFn: () => transactionService.getDailySpending(id, range),
    enabled: enabled && !!id,
  })
  return { days: query.data ?? null, isError: query.isError }
}
