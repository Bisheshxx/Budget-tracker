import { describe, expect, it } from 'vitest'
import { postedEntryPermissions } from '#/features/recurring/posted-permissions.ts'
import { defaultPermissions, household } from '../../helpers/household.ts'

describe('postedEntryPermissions', () => {
  it('lets the Admin edit and undo auto-posted entries', () => {
    expect(postedEntryPermissions(household({ role: 'admin' }))).toEqual({
      canEdit: true,
      canUndo: true,
    })
  })

  it("follows the Admin's toggles for a Contributor", () => {
    const contributor = (edit: boolean, del: boolean) =>
      household({
        role: 'contributor',
        permissions: {
          ...defaultPermissions,
          contributorsCanEditOthers: edit,
          contributorsCanDeleteOthers: del,
        },
      })

    expect(postedEntryPermissions(contributor(false, false))).toEqual({
      canEdit: false,
      canUndo: false,
    })
    expect(postedEntryPermissions(contributor(true, false))).toEqual({
      canEdit: true,
      canUndo: false,
    })
    expect(postedEntryPermissions(contributor(false, true))).toEqual({
      canEdit: false,
      canUndo: true,
    })
  })

  it('allows nothing until the household has loaded', () => {
    expect(postedEntryPermissions(null)).toEqual({
      canEdit: false,
      canUndo: false,
    })
  })
})
