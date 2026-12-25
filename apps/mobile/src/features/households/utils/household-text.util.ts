import { ordinal } from '@budget/domain/utils/ordinal.util'
import type {
  Household,
  HouseholdRole,
} from '@budget/domain/types/household.type'

export function roleLabel(role: HouseholdRole): string {
  return role === 'admin' ? 'Admin' : 'Contributor'
}

/** "3 members"; "Shared ledger" until the people have loaded. */
function memberCount(count: number | undefined): string {
  if (count === undefined) return 'Shared ledger'
  return count === 1 ? '1 member' : `${count} members`
}

/** The line under a Household in the switcher. */
export function switcherLine(household: Household, members?: number): string {
  if (household.isPersonal) return 'Just you'
  return `${memberCount(members)} · you are ${roleLabel(household.role)}`
}

/** The line under the active Household in Settings. */
export function householdBlurb(household: Household, members?: number): string {
  return household.isPersonal
    ? `Just you · ${household.currency} · Period starts on the ${ordinal(household.periodStartDay)}`
    : `${memberCount(members)} · ${household.currency} · shared ledger`
}
