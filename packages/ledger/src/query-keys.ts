import type { QueryClient } from '@tanstack/react-query'
import type { HouseholdResource } from '@budget/domain/types/realtime.type'
import type { TransactionFilters } from '@budget/domain/types/transaction.type'

// Query Key Factory: the single definition of every TanStack Query cache key in
// the app. Hooks build keys here instead of writing array literals, so a query
// and the mutations that invalidate it can never drift apart (a mistyped
// literal fails silently — the invalidation just matches nothing).
//
// Ledger keys (categories, transactions, recurring, reports) are scoped by
// Household id, so switching the active Household reads a separate cache.
//
// Keys are hierarchical: a function that takes fewer arguments returns a prefix
// of the fuller key, which is what `invalidateQueries` matches on. E.g.
// `transactions.infinite(householdId)` invalidates every cached date window of
// `transactions.infinite(householdId, { from, to })`.
export const queryKeys = {
  profile: {
    /** Prefix covering the profile cache of every signed-in user. */
    all: () => ['profile'] as const,
    byAuthUser: (authUserId: string) => ['profile', authUserId] as const,
  },
  households: {
    /** Prefix covering every profile's Household list. */
    all: () => ['households'] as const,
    /** The Households a profile is an active member of. */
    list: (profileId: string) => ['households', profileId] as const,
    /** Current and former members of one Household. */
    people: (householdId: string) => ['household-people', householdId] as const,
    /** Invite links that can still be used. */
    invites: (householdId: string) =>
      ['household-invites', householdId] as const,
    invitePreview: (token: string) =>
      ['household-invite-preview', token] as const,
  },
  categories: {
    list: (householdId: string) => ['categories', householdId] as const,
    infinite: (householdId: string) =>
      ['categories', 'infinite', householdId] as const,
  },
  transactions: {
    /**
     * Omit the window to get the prefix covering every cached window and
     * filter.
     */
    infinite: (
      householdId: string,
      window?: { from: string; to: string } & TransactionFilters,
    ) =>
      window
        ? ([
            'transactions',
            'infinite',
            householdId,
            window.from,
            window.to,
            {
              type: window.type,
              categoryId: window.categoryId,
              search: window.search,
            },
          ] as const)
        : (['transactions', 'infinite', householdId] as const),
    /** Omit the range to get the prefix covering every cached range. */
    periodSummary: (
      householdId: string,
      range?: { start: string; end: string },
    ) =>
      range
        ? ([
            'transactions',
            'period-summary',
            householdId,
            range.start,
            range.end,
          ] as const)
        : (['transactions', 'period-summary', householdId] as const),
  },
  recurring: {
    list: (householdId: string) => ['recurring', householdId] as const,
    /** Omit the id to get the prefix covering every template. */
    confirmedHistory: (id?: string) =>
      id === undefined
        ? (['recurring', 'confirmed-history'] as const)
        : (['recurring', 'confirmed-history', id] as const),
    /** Omit the period key to get the prefix covering every Period. */
    recent: (householdId: string, periodKey?: string) =>
      periodKey === undefined
        ? (['recurring', 'recent', householdId] as const)
        : (['recurring', 'recent', householdId, periodKey] as const),
  },
  goals: {
    /** Prefix covering every goal query of every signed-in user. */
    all: () => ['goals'] as const,
    /** The three current windows (monthly, half-yearly, yearly). */
    current: (profileId: string) => ['goals', profileId, 'current'] as const,
    /** Every goal, newest window first (infinite). */
    history: (profileId: string) => ['goals', profileId, 'history'] as const,
    /** Met goals whose congratulation dialog hasn't been dismissed. */
    pendingCelebrations: (profileId: string) =>
      ['goals', profileId, 'pending-celebrations'] as const,
  },
  oauth: {
    /** Who is asking, for the consent page: keyed by the request's query string. */
    authorization: (search: string) => ['oauth-authorization', search] as const,
  },
  reports: {
    all: (householdId: string) => ['reports', householdId] as const,
    report: (householdId: string, view: string, windowKey: string) =>
      ['reports', householdId, view, windowKey] as const,
    /** Whether anything was entered before a day. */
    history: (householdId: string, before: string) =>
      ['reports', householdId, 'history', before] as const,
    /** Spending per day over a half-open date range. */
    daily: (householdId: string, range: { start: string; end: string }) =>
      ['reports', householdId, 'daily', range.start, range.end] as const,
  },
}

// Refresh everything derived from a Household's transactions: the infinite list,
// the Period summary and the reports, across every cached window.
// Goals too: their spending and met/missed status are worked out live from the
// Personal household's expenses, and there is no realtime event for them
// (docs/adr/0015). They refresh on a change in any Household, which is
// simpler than checking which one is Personal and costs only a refetch.
// Returns the promise so `mutateAsync` resolves only after the caches refresh.
export function invalidateTransactionViews(
  queryClient: QueryClient,
  householdId: string,
) {
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: queryKeys.transactions.infinite(householdId),
    }),
    queryClient.invalidateQueries({
      queryKey: queryKeys.transactions.periodSummary(householdId),
    }),
    queryClient.invalidateQueries({
      queryKey: queryKeys.reports.all(householdId),
    }),
    invalidateGoalViews(queryClient),
  ])
}

// Refresh every goal query: the current windows, the history and the pending
// congratulations.
export function invalidateGoalViews(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: queryKeys.goals.all() })
}

// Refresh both category caches (the full lookup and the paged management list).
export function invalidateCategoryViews(
  queryClient: QueryClient,
  householdId: string,
) {
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: queryKeys.categories.list(householdId),
    }),
    queryClient.invalidateQueries({
      queryKey: queryKeys.categories.infinite(householdId),
    }),
  ])
}

// What each kind of realtime hint refreshes (ADR 0012, 0013). A hint is never
// data, only "this changed", so the matching queries refetch. Only queries in
// use refetch; the rest are just marked stale.
const RESOURCE_KEYS: Record<
  HouseholdResource,
  (householdId: string) => ReadonlyArray<readonly unknown[]>
> = {
  transactions: (id) => [
    queryKeys.transactions.infinite(id),
    queryKeys.transactions.periodSummary(id),
    queryKeys.reports.all(id),
    // Recently posted shows each posted transaction.
    queryKeys.recurring.recent(id),
    // Goals measure the Personal household's expenses, recurring auto-posts
    // included, and have no realtime event of their own.
    queryKeys.goals.all(),
  ],
  categories: (id) => [
    queryKeys.categories.list(id),
    queryKeys.categories.infinite(id),
  ],
  recurring: (id) => [
    queryKeys.recurring.list(id),
    queryKeys.recurring.recent(id),
    queryKeys.recurring.confirmedHistory(),
  ],
  members: (id) => [
    queryKeys.households.people(id),
    queryKeys.households.invites(id),
  ],
  // Name, currency, Period, zone and toggles live on the Household list; a
  // Personal household's currency and Period also show on the profile.
  // Goal windows follow the Personal household's Period, and amounts its
  // currency.
  settings: () => [
    queryKeys.households.all(),
    queryKeys.profile.all(),
    queryKeys.goals.all(),
  ],
}

export function invalidateHouseholdResources(
  queryClient: QueryClient,
  householdId: string,
  resources: readonly HouseholdResource[],
) {
  const keys = resources.flatMap((resource) =>
    RESOURCE_KEYS[resource](householdId),
  )
  return Promise.all(
    keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  )
}
