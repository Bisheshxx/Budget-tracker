import { onboardingSchema } from '@budget/ledger/profile/profile.schema'
import { useProfile } from '@budget/ledger/profile/use-profile'
import { useServices } from '@budget/ledger/services-context'
import { parseOrThrow } from '@budget/domain/utils/validation.util'
import type { OnboardingInput } from '@budget/ledger/profile/profile.schema'
import type { UserProfile } from '@budget/domain/types/user-profile.type'
import { profileFormValues } from '@/features/profile/utils/profile-form.util'

/** Change part of the profile, keeping the rest as it is. */
export function useSaveProfile() {
  const { profile: profileService } = useServices()
  const { refresh } = useProfile()
  return async (profile: UserProfile, change: Partial<OnboardingInput>) => {
    const current = parseOrThrow(onboardingSchema, profileFormValues(profile))
    await profileService.updateProfile({ ...current, ...change })
    await refresh()
  }
}
