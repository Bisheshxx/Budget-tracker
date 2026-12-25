import { describe, expect, it } from 'vitest'
import type { UserProfile } from '@budget/domain/types/user-profile.type'
import { profileFormValues } from '@/features/profile/utils/profile-form.util'

const profile = {
  displayName: null,
  currency: 'NZD',
  budgetPeriodStartDay: 5,
  monthlyBudgetTargetCents: 0,
} as UserProfile

describe('profileFormValues', () => {
  it('seeds the form as strings, blank where nothing is set', () => {
    expect(profileFormValues(profile)).toEqual({
      currency: 'NZD',
      budgetPeriodStartDay: '5',
      displayName: '',
      monthlyBudgetTarget: '',
    })
  })

  it('keeps a stored budget target', () => {
    expect(
      profileFormValues({ ...profile, monthlyBudgetTargetCents: 12_300 })
        .monthlyBudgetTarget,
    ).toBe('123')
  })
})
