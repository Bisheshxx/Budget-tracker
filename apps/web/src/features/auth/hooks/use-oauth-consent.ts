import { useServices } from '@budget/ledger/services-context'
import { useMutation, useQuery } from '@tanstack/react-query'
import { queryKeys } from '@budget/ledger/query-keys'

/** Who is asking, for the consent page. Only runs once the user is signed in. */
export function useOAuthAuthorization(search: string, enabled: boolean) {
  const { oauthConsent: oauthConsentService } = useServices()
  return useQuery({
    queryKey: queryKeys.oauth.authorization(search),
    queryFn: () => oauthConsentService.getAuthorization(search),
    enabled,
    // An invalid or expired request stays that way; don't retry or refetch.
    retry: false,
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
  })
}

/** Allow (`true`) or deny (`false`); resolves to the URL to navigate to. */
export function useOAuthDecision(search: string) {
  const { oauthConsent: oauthConsentService } = useServices()
  return useMutation({
    mutationFn: (approve: boolean) =>
      oauthConsentService.decide(search, approve),
  })
}
