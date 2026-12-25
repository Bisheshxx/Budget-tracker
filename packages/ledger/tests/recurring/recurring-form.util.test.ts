import { describe, expect, it } from 'vitest'
import { recurringActionCopy } from '#/recurring/recurring-form.util.ts'

describe('recurringActionCopy', () => {
  it('says that posted transactions survive a delete', () => {
    const copy = recurringActionCopy('delete', 'Rent', true)
    expect(copy.title).toBe('Delete Rent?')
    expect(copy.description).toMatch(/already posted are kept/)
    expect(
      recurringActionCopy('delete', 'Rent', false).description,
    ).not.toMatch(/already posted/)
  })

  it('says that deactivating keeps the history', () => {
    expect(recurringActionCopy('deactivate', 'Rent', true).description).toMatch(
      /history is kept/,
    )
  })
})
