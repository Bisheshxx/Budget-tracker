import type { Household } from '@budget/domain/types/household.type'

// What the viewer may do with an auto-posted entry. The server posts them with
// no author (`createdBy` null), so the "your own entry" rule never applies:
// only the Admin, or a Contributor when the Admin has turned on the matching
// toggle, may edit or undo one (the API's endpoints.md §1, ADR 0012). The API
// enforces this; the Dashboard hides what would be refused.
export interface PostedEntryPermissions {
  canEdit: boolean
  canUndo: boolean
}

export function postedEntryPermissions(
  household: Pick<Household, 'role' | 'permissions'> | null,
): PostedEntryPermissions {
  if (!household) return { canEdit: false, canUndo: false }
  const isAdmin = household.role === 'admin'
  return {
    canEdit: isAdmin || household.permissions.contributorsCanEditOthers,
    canUndo: isAdmin || household.permissions.contributorsCanDeleteOthers,
  }
}
