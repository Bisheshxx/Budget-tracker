import { useQuery } from '@tanstack/react-query'
import { defaultLocaleWeekStartDay } from '@budget/domain/lib/period'
import { rangeToBounds } from '@budget/domain/utils/range.util'
import type { ReportView } from '@budget/domain/types/report.type'
import type { Range } from '@budget/domain/utils/range.util'
import { queryKeys } from '../query-keys'
import { useServices } from '../services-context'
import { useLedger } from '../use-ledger'
import { reportWindows, trendCutoff } from './report-window.util'

/**
 * Whether the window before a report's has enough history to compare with, so
 * a change against it means something. False in the Household's first Period,
 * and until it is known. `customRange` is required by the custom view.
 */
export function useHasTrend(
  view: ReportView,
  customRange?: Range | null,
): boolean {
  const { transactions: transactionService } = useServices()
  const { ledger, today } = useLedger()
  const id = ledger?.householdId ?? ''
  const { previous } = reportWindows({
    view,
    today,
    startDay: ledger?.periodStartDay ?? 1,
    weekStartDay: defaultLocaleWeekStartDay(),
    customRange: customRange ? rangeToBounds(customRange) : undefined,
  })
  const before = trendCutoff(previous)

  const query = useQuery({
    queryKey: queryKeys.reports.history(id, before),
    queryFn: () => transactionService.hasEntriesBefore(id, before),
    enabled: !!id,
  })
  return query.data ?? false
}
