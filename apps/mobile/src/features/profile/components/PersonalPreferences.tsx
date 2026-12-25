import { useHouseholds } from '@budget/ledger/households/use-households'
import { useUpdateHouseholdSettings } from '@budget/ledger/households/use-update-household-settings'
import type { Household } from '@budget/domain/types/household.type'
import type { UserProfile } from '@budget/domain/types/user-profile.type'
import { deviceTimeZone } from '@budget/domain/lib/period'
import type { CurrencyCode } from '@/shared/constants/currency.constant'
import { useSaveProfile } from '@/features/profile/hooks/use-save-profile'
import { LedgerPreferences } from '@/shared/components/LedgerPreferences'

/**
 * The Personal household's settings, whichever Household is active. A group's
 * are on its own screen.
 */
export function PersonalPreferences({ profile }: { profile: UserProfile }) {
  const { households } = useHouseholds()
  const personal = households.find((household) => household.isPersonal)
  return personal ? <Rows profile={profile} personal={personal} /> : null
}

function Rows({
  profile,
  personal,
}: {
  profile: UserProfile
  personal: Household
}) {
  const saveProfile = useSaveProfile()
  const updateHousehold = useUpdateHouseholdSettings(personal.id)
  const settings = {
    currency: personal.currency as CurrencyCode,
    periodStartDay: personal.periodStartDay,
    timeZone: personal.timeZone ?? deviceTimeZone(),
  }

  return (
    <LedgerPreferences
      hasMore
      name="your Personal household"
      settings={settings}
      // The currency and Period are the profile's, which the API copies onto
      // the Personal household; only the time zone is the household's own.
      onSave={async ({ timeZone, currency, periodStartDay }) => {
        if (timeZone) {
          await updateHousehold.mutateAsync({
            ...settings,
            name: personal.name,
            permissions: personal.permissions,
            timeZone,
          })
          return
        }
        await saveProfile(profile, {
          currency: currency ?? settings.currency,
          budgetPeriodStartDay: periodStartDay ?? settings.periodStartDay,
        })
      }}
    />
  )
}
