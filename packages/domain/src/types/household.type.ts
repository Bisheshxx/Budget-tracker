// Domain types for Households (shared ledgers) — see CONTEXT.md and
// docs/adr/0012. Shared rather than feature-owned because the active Household
// scopes every ledger feature (transactions, categories, recurring, reports)
// and the app chrome. The persistence port is @budget/api/households/IHouseholdRepository.

export type HouseholdRole = 'admin' | 'contributor'

/**
 * What Contributors may do, switched by the Admin (who can always do all of
 * it). Adding entries and editing or deleting your own are never restricted.
 */
export interface HouseholdPermissions {
  contributorsCanEditOthers: boolean
  contributorsCanDeleteOthers: boolean
  contributorsCanManageCategories: boolean
  contributorsCanInvite: boolean
}

/** A Household the current user is an active member of, with their role in it. */
export interface Household {
  id: string
  name: string
  /** The user's own household of one, created at signup. */
  isPersonal: boolean
  currency: string
  /** Anchors the monthly Period (1–28). */
  periodStartDay: number
  /**
   * IANA zone that decides what "today" is. The API always sets one; null is
   * read as the device zone, as a defensive fallback only.
   */
  timeZone: string | null
  /** The current user's role in this Household. */
  role: HouseholdRole
  permissions: HouseholdPermissions
}

/**
 * Where a new ledger row goes, and who the signed-in writer is. Only
 * `householdId` is sent: the backend takes the author from the token. The
 * `profileId` is for the UI (e.g. labelling the user's own entries "You").
 */
export interface LedgerScope {
  householdId: string
  profileId: string
}

/** The active Household as the ledger screens need it. */
export interface Ledger extends LedgerScope {
  currency: string
  /** Anchors the monthly Period (1–28). */
  periodStartDay: number
  /** Always set: a Household without a recorded zone uses the device's. */
  timeZone: string
}

/** What creating a group needs. The creator becomes its Admin. */
export interface NewHousehold {
  name: string
  currency: string
  periodStartDay: number
  timeZone: string
}
