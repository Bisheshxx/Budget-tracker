import { useLedger } from '@budget/ledger/use-ledger'
import { router, useLocalSearchParams } from 'expo-router'
import type { PeriodRange } from '@budget/domain/lib/period'
import type { ActivityParams } from '@/features/transactions/utils/activity.util'
import {
  NO_ACTIVITY_PARAMS,
  activityParams,
  parseActivityParams,
} from '@/features/transactions/utils/activity.util'

/** Open Activity on what one category (null: none) was spent on. */
export function useOpenCategory() {
  const { ledger } = useLedger()
  return (categoryId: string | null, days: PeriodRange) =>
    router.navigate({
      pathname: '/activity',
      params: activityParams(categoryId, days, ledger?.householdId ?? ''),
    })
}

/** The category Activity was opened on, and going back to everything. */
export function useCategoryFilter() {
  const { ledger } = useLedger()
  const params = useLocalSearchParams<ActivityParams>()
  return {
    filter: parseActivityParams(params, ledger?.householdId ?? ''),
    clear: () => router.setParams(NO_ACTIVITY_PARAMS),
  }
}
