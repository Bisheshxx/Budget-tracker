import { useHouseholdEvents } from '@budget/ledger/households/use-household-events'
import { useAppActive } from '@/lib/use-app-active'

// Live changes from the other members of the active Household (realtime
// hints that refetch what changed). The stream is open only while the app is
// in the foreground; coming back refetches stale queries anyway (see
// src/lib/query-client.ts), which covers anything missed meanwhile.
export function HouseholdEvents() {
  return useAppActive() ? <Subscription /> : null
}

function Subscription() {
  useHouseholdEvents()
  return null
}
