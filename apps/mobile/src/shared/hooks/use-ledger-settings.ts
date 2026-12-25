import { useLedger } from '@budget/ledger/use-ledger'

/** The active Household's settings, with the usual ones until it has loaded. */
export function useLedgerSettings() {
  const { ledger, today } = useLedger()
  return {
    today,
    currency: ledger?.currency ?? 'USD',
    periodStartDay: ledger?.periodStartDay ?? 1,
    profileId: ledger?.profileId ?? null,
  }
}
