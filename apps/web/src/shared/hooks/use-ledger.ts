import { createContext, createElement, useContext, useMemo } from 'react'
import type { ReactNode } from 'react'
import { useHouseholds } from '#/shared/hooks/use-households'
import { useProfile } from '#/shared/hooks/use-profile'
import { deviceTimeZone, todayInZone } from '@budget/domain/lib/period'
import type { Ledger } from '@budget/domain/types/household.type'

interface LedgerResult {
  /** The active Household's scope and settings, or null until it has loaded. */
  ledger: Ledger | null
  /**
   * Today ('YYYY-MM-DD') in the active Household's time zone — the date every
   * Period and "due" calculation starts from, so all members agree on it.
   */
  today: string
  loading: boolean
}

// A Household that a part of the tree works on instead of the active one.
const PinnedHousehold = createContext<string | null>(null)

/**
 * Makes `useLedger` inside `children` answer for `householdId` rather than the
 * active Household, so the ordinary ledger components (the transaction form,
 * its category picker, its mutations and their cache refreshes) write there.
 * Used where a flow must target a fixed Household whatever the header shows,
 * e.g. a Goal's Reward expense always goes to the Personal household
 * (docs/adr/0015).
 */
export function PinLedger({
  householdId,
  children,
}: {
  householdId: string
  children: ReactNode
}) {
  return createElement(
    PinnedHousehold.Provider,
    { value: householdId },
    children,
  )
}

// The one place a ledger screen learns which Household it is showing and that
// Household's currency, Period start day and "today". Every ledger hook scopes
// its queries and cache keys by `ledger.householdId`, so switching the active
// Household (HouseholdSwitcher) re-points the whole app, except under a
// `PinLedger`, which fixes the Household for its subtree. See docs/adr/0012.
export function useLedger(): LedgerResult {
  const { profile, loading: profileLoading } = useProfile()
  const { households, active, loading: householdsLoading } = useHouseholds()
  const pinnedId = useContext(PinnedHousehold)
  const profileId = profile?.id ?? null
  // A pinned Household that isn't (or is no longer) the user's reads as none,
  // never silently as the active one.
  const current = pinnedId
    ? (households.find((h) => h.id === pinnedId) ?? null)
    : active

  const ledger = useMemo<Ledger | null>(() => {
    if (!current || !profileId) return null
    return {
      householdId: current.id,
      profileId,
      currency: current.currency,
      periodStartDay: current.periodStartDay,
      timeZone: current.timeZone ?? deviceTimeZone(),
    }
  }, [current, profileId])

  return {
    ledger,
    today: todayInZone(ledger?.timeZone ?? deviceTimeZone()),
    loading: profileLoading || householdsLoading,
  }
}
