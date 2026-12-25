import { useServices } from '../services-context'
import { useCallback, useSyncExternalStore } from 'react'
import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '../query-keys'
import { useProfile } from '../profile/use-profile'
import {
  readActiveHouseholdId,
  writeActiveHouseholdId,
} from './active-household'
import type { Household } from '@budget/domain/types/household.type'

const NO_HOUSEHOLDS: readonly Household[] = []

interface HouseholdsResult {
  /** Every Household the user belongs to: Personal first, then groups. */
  households: readonly Household[]
  /** The Household the app is currently showing, or null until loaded. */
  active: Household | null
  loading: boolean
  isError: boolean
  /** Switch the active Household (remembered on this device). */
  setActive: (householdId: string) => void
}

// The user's Households and which one is active. Lives in shared (like
// useProfile) because the app chrome and every ledger feature read it. The list
// is server state in the TanStack Query cache; the active id is a per-device
// preference (see ./active-household).
export function useHouseholds(): HouseholdsResult {
  const { households: householdService, preferences } = useServices()
  const { profile, loading: profileLoading } = useProfile()
  const profileId = profile?.id ?? null

  const query = useQuery({
    queryKey: queryKeys.households.list(profileId ?? ''),
    // Keyed by profile so one user's list is never served to the next; the
    // backend takes who is asking from the token.
    queryFn: () => householdService.list(),
    enabled: !!profileId,
  })

  const rememberedId = useSyncExternalStore(
    preferences.subscribe,
    () => (profileId ? readActiveHouseholdId(preferences, profileId) : null),
    () => null,
  )

  const households = query.data ?? NO_HOUSEHOLDS

  const setActive = useCallback(
    (householdId: string) => {
      if (profileId) writeActiveHouseholdId(preferences, profileId, householdId)
    },
    [preferences, profileId],
  )

  return {
    households,
    active: householdService.resolveActive(households, rememberedId),
    loading: profileLoading || query.isLoading,
    isError: query.isError,
    setActive,
  }
}
