import { household } from '@budget/ledger/testing/household'
import { describe, expect, it } from 'vitest'
import {
  householdBlurb,
  roleLabel,
  switcherLine,
} from '@/features/households/utils/household-text.util'

const mine = household({ isPersonal: true, currency: 'USD', periodStartDay: 1 })
const flat = household({ isPersonal: false, currency: 'NZD', role: 'admin' })

describe('household text', () => {
  it('names the roles', () => {
    expect(roleLabel('admin')).toBe('Admin')
    expect(roleLabel('contributor')).toBe('Contributor')
  })

  it('says who is in a Household', () => {
    expect(switcherLine(mine)).toBe('Just you')
    expect(switcherLine(flat, 3)).toBe('3 members · you are Admin')
    expect(switcherLine(flat, 1)).toBe('1 member · you are Admin')
    expect(switcherLine(flat)).toBe('Shared ledger · you are Admin')
  })

  it('describes the active one', () => {
    expect(householdBlurb(mine)).toBe(
      'Just you · USD · Period starts on the 1st',
    )
    expect(householdBlurb(flat, 2)).toBe('2 members · NZD · shared ledger')
  })
})
