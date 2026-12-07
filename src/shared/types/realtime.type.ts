// Realtime hints about a Household (ADR 0012, 0013). An event never carries
// data: it says which kinds of data changed, and the client refetches them.

export type HouseholdResource =
  | 'transactions'
  | 'categories'
  | 'recurring'
  | 'members'
  | 'settings'

export interface HouseholdChange {
  householdId: string
  /** The kinds of data that changed (and are committed). */
  resources: HouseholdResource[]
}
