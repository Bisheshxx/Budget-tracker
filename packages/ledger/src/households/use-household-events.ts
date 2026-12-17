import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useServices } from '../services-context'
import { useLedger } from '../use-ledger'
import { invalidateHouseholdResources } from '../query-keys'

// Keeps the active Household's screens current while others change it: listens
// to the realtime stream and refetches what each hint names (ADR 0012). Mounted
// once, in the signed-in layout. Switching Household reconnects.
export function useHouseholdEvents(): void {
  const { realtime } = useServices()
  const queryClient = useQueryClient()
  const householdId = useLedger().ledger?.householdId

  useEffect(() => {
    if (!householdId) return
    return realtime.subscribe(householdId, (change) => {
      void invalidateHouseholdResources(
        queryClient,
        change.householdId,
        change.resources,
      )
    })
  }, [householdId, queryClient, realtime])
}
