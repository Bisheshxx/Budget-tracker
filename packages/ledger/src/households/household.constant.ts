import type { HouseholdPermissions } from '@budget/domain/types/household.type'

/** The Contributor toggles an Admin sees, in order. */
export const CONTRIBUTOR_PERMISSIONS: readonly {
  name: keyof HouseholdPermissions
  label: string
  description: string
}[] = [
  {
    name: 'contributorsCanEditOthers',
    label: "Edit other people's entries",
    description: 'Everyone can always edit their own.',
  },
  {
    name: 'contributorsCanDeleteOthers',
    label: "Delete other people's entries",
    description: 'Everyone can always delete their own.',
  },
  {
    name: 'contributorsCanManageCategories',
    label: 'Add and edit categories',
    description: "Applies to this group's custom categories.",
  },
  {
    name: 'contributorsCanInvite',
    label: 'Invite people',
    description: 'Lets contributors create invite links.',
  },
]
