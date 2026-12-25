import { describe, expect, it } from 'vitest'
import { household as makeHousehold } from '@budget/ledger/testing/household'
import type { UserProfile } from '@budget/domain/types/user-profile.type'
import {
  groupSettingsValues,
  newGroupValues,
} from '@/features/households/utils/group-form.util'

describe('newGroupValues', () => {
  it("starts from the user's own settings", () => {
    const profile = { currency: 'NZD', budgetPeriodStartDay: 5 } as UserProfile
    expect(newGroupValues(profile, 'Pacific/Auckland')).toEqual({
      name: '',
      currency: 'NZD',
      periodStartDay: '5',
      timeZone: 'Pacific/Auckland',
    })
  })

  it('falls back when there is no usable setting', () => {
    expect(newGroupValues(null, 'UTC')).toMatchObject({
      currency: 'USD',
      periodStartDay: '1',
    })
    expect(
      newGroupValues({ currency: 'XXX' } as UserProfile, 'UTC').currency,
    ).toBe('USD')
  })
})

describe('groupSettingsValues', () => {
  it("uses the group's zone, or the phone's when it has none", () => {
    const group = makeHousehold({ name: 'Flat', timeZone: 'Asia/Kathmandu' })
    expect(groupSettingsValues(group, 'UTC')).toMatchObject({
      name: 'Flat',
      timeZone: 'Asia/Kathmandu',
      permissions: group.permissions,
    })
    expect(
      groupSettingsValues({ ...group, timeZone: null }, 'UTC').timeZone,
    ).toBe('UTC')
  })
})
