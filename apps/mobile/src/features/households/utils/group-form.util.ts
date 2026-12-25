import { CURRENCIES } from '@budget/domain/constants/currency.constant'
import type { Household } from '@budget/domain/types/household.type'
import type { UserProfile } from '@budget/domain/types/user-profile.type'
import type {
  CreateHouseholdFormValues,
  HouseholdSettingsInput,
} from '@budget/ledger/households/household.schema'

type Currency = (typeof CURRENCIES)[number]

function isCurrency(value: string | undefined): value is Currency {
  return (CURRENCIES as readonly string[]).includes(value ?? '')
}

/** A new group starts from the user's own settings (docs/adr/0012). */
export function newGroupValues(
  profile: UserProfile | null,
  timeZone: string,
): CreateHouseholdFormValues {
  return {
    name: '',
    currency: isCurrency(profile?.currency) ? profile.currency : 'USD',
    periodStartDay: String(profile?.budgetPeriodStartDay ?? 1),
    timeZone,
  }
}

/** A Household's settings as they are, to change one of them. */
export function settingsOf(
  household: Household,
  deviceZone: string,
): HouseholdSettingsInput {
  return {
    name: household.name,
    // A free string in the row; the service checks it on save.
    currency: household.currency as Currency,
    periodStartDay: household.periodStartDay,
    timeZone: household.timeZone ?? deviceZone,
    permissions: household.permissions,
  }
}
