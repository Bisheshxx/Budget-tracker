import { describe, expect, it } from 'vitest'
import {
  memberActionCopy,
  memberName,
} from '#/households/member-action.util.ts'
import { household, member } from '../helpers/household.ts'

const flat = household({ name: 'Flat', isPersonal: false, role: 'admin' })
const sam = member({ displayName: 'Sam' })

describe('memberName', () => {
  it('labels someone with no display name', () => {
    expect(memberName(member({ displayName: '  ' }))).toBe('Unnamed member')
  })
})

describe('memberActionCopy', () => {
  it('names the person being removed or promoted', () => {
    expect(
      memberActionCopy({ kind: 'remove', member: sam }, flat, false).title,
    ).toBe('Remove Sam?')
    expect(
      memberActionCopy({ kind: 'transfer', member: sam }, flat, false).title,
    ).toBe('Make Sam the admin?')
  })

  it('warns that the last member leaving deletes the group', () => {
    const copy = memberActionCopy({ kind: 'leave' }, flat, true)
    expect(copy.title).toBe('Delete Flat?')
    expect(copy.description).toMatch(/cannot be undone/)
  })

  it('says who takes over when the admin leaves', () => {
    expect(
      memberActionCopy({ kind: 'leave' }, flat, false).description,
    ).toMatch(/longest-standing member/)
    expect(
      memberActionCopy(
        { kind: 'leave' },
        household({ ...flat, role: 'contributor' }),
        false,
      ).description,
    ).toMatch(/new invite/)
  })
})
