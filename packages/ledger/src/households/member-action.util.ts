import type { HouseholdMember } from '@budget/domain/types/household-member.type'
import type { Household } from '@budget/domain/types/household.type'

/** A membership change that is confirmed before it happens. */
export type MemberAction =
  | { kind: 'leave' }
  | { kind: 'remove'; member: HouseholdMember }
  | { kind: 'transfer'; member: HouseholdMember }

export function memberName(
  member: Pick<HouseholdMember, 'displayName'>,
): string {
  return member.displayName?.trim() || 'Unnamed member'
}

// What the confirmation says, per action. Leaving as the only member deletes
// the group, so that case spells out the consequence.
export function memberActionCopy(
  action: MemberAction,
  household: Household,
  isLastMember: boolean,
): { title: string; description: string; confirm: string } {
  if (action.kind === 'remove') {
    return {
      title: `Remove ${memberName(action.member)}?`,
      description: `They lose access to ${household.name}. Entries they added stay in the group.`,
      confirm: 'Remove',
    }
  }
  if (action.kind === 'transfer') {
    return {
      title: `Make ${memberName(action.member)} the admin?`,
      description:
        'A group has one admin. You become a contributor and can no longer change group settings or remove people.',
      confirm: 'Make admin',
    }
  }
  if (isLastMember) {
    return {
      title: `Delete ${household.name}?`,
      description:
        'You are the only member, so leaving deletes this group and every entry, category and recurring item in it. This cannot be undone.',
      confirm: 'Leave and delete group',
    }
  }
  return {
    title: `Leave ${household.name}?`,
    description:
      household.role === 'admin'
        ? 'Entries you added stay in the group. The longest-standing member becomes the admin.'
        : 'Entries you added stay in the group. You need a new invite to come back.',
    confirm: 'Leave group',
  }
}
