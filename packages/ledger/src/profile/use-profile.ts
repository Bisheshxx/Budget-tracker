import { useServices } from '../services-context'
import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../query-keys'
import { useAuth } from '../auth/auth-context'
import type { UserProfile } from '@budget/domain/types/user-profile.type'
import type { ProfileService } from './profile-service'

interface ProfileResult {
  profile: UserProfile | null
  /** True until the profile has been resolved for the current session. */
  loading: boolean
  /** It couldn't be loaded, so `isOnboarded` says nothing. */
  isError: boolean
  /** Whether the user has finished Onboarding (display name set). */
  isOnboarded: boolean
  /** Re-fetch the profile (e.g. right after completing Onboarding). */
  refresh: () => Promise<void>
}

// Single source of truth for the profile query key + fetcher. Kept as a factory
// so it can be promoted to an export and reused in route loaders later
// (context.queryClient.ensureQueryData(...)) per ADR 0001's deferred-SSR note.
const profileQueryOptions = (
  profileService: ProfileService,
  authUserId: string,
) =>
  queryOptions({
    queryKey: queryKeys.profile.byAuthUser(authUserId),
    queryFn: () => profileService.getProfile(),
  })

// The profile is server state (a row the API owns), so it lives in the TanStack
// Query cache — which dedupes by query key, so every caller shares one fetch
// without a React Context. This hook is a thin, typed wrapper over that query.
// Lives in shared (not the profile feature) because transactions, categories,
// recurring, and reports all read it. See docs/adr/0009.
export function useProfile(): ProfileResult {
  const { profile: profileService } = useServices()
  const { session, loading: authLoading } = useAuth()
  const authUserId = session?.user.id ?? null

  const queryClient = useQueryClient()

  const query = useQuery({
    ...profileQueryOptions(profileService, authUserId ?? ''),
    enabled: !authLoading && !!authUserId,
  })

  const profile = query.data ?? null

  return {
    profile,
    // authLoading covers the "session not resolved yet" window; query.isLoading
    // is false while disabled (logged out), so this resolves to false there.
    loading: authLoading || query.isLoading,
    isError: query.isError && profile === null,
    isOnboarded: profileService.isOnboarded(profile),
    refresh: async () => {
      // refetch() resolves (doesn't reject) on a failed fetch, so surface the
      // error explicitly — callers like OnboardingForm await this and must fail
      // fast rather than route on as if the refresh succeeded.
      const result = await query.refetch()
      if (result.error) throw result.error
      // Until Household settings have their own screen, the profile's currency
      // and Period start day are mirrored onto the Personal household
      // (docs/adr/0012), so a profile save can change what useLedger reads.
      // Goal windows and amounts follow the Personal household's Period and
      // currency (docs/adr/0015).
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.households.all(),
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.goals.all() }),
      ])
    },
  }
}
