import { useServices } from '@budget/ledger/services-context'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@budget/ledger/query-keys'
import type { HouseholdSettingsInput } from '@budget/ledger/households/household.schema'

// Save a group's settings. The Household list carries them (currency, Period
// start day and time zone drive every ledger screen through useLedger), so
// refreshing it re-points the whole app.
export function useUpdateHouseholdSettings(householdId: string) {
  const { households: householdService } = useServices()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: HouseholdSettingsInput) =>
      householdService.updateSettings(householdId, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.households.all() }),
  })
}
