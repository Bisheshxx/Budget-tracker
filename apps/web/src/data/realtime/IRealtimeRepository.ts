import type { HouseholdChange } from '@budget/domain/types/realtime.type'

export interface IRealtimeRepository {
  /**
   * Listen for changes to one Household until the returned function is called.
   * The connection is kept up on its own (reconnecting after drops and token
   * refreshes); `onChange` only hears committed changes. Nothing is delivered
   * while signed out.
   */
  subscribe: (
    householdId: string,
    onChange: (change: HouseholdChange) => void,
  ) => () => void
}
