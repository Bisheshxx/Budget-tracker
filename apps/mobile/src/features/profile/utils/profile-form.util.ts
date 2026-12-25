import { fromCents } from '@budget/domain/lib/money'
import type { CURRENCIES } from '@budget/domain/constants/currency.constant'
import type { UserProfile } from '@budget/domain/types/user-profile.type'
import type { OnboardingFormValues } from '@budget/ledger/profile/profile.schema'

/**
 * The profile form's starting values. The Budget Target isn't shown any more
 * but is kept, so saving doesn't wipe a stored one.
 */
export function profileFormValues(profile: UserProfile): OnboardingFormValues {
  return {
    // A free string in the row; the schema re-validates it on save.
    currency: profile.currency as (typeof CURRENCIES)[number],
    budgetPeriodStartDay: String(profile.budgetPeriodStartDay),
    displayName: profile.displayName ?? '',
    monthlyBudgetTarget:
      profile.monthlyBudgetTargetCents > 0
        ? String(fromCents(profile.monthlyBudgetTargetCents))
        : '',
  }
}
