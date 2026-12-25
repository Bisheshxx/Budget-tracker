import { DataError } from '@budget/api/data-error'
import { afterEach, describe, expect, it } from 'vitest'
import { notifyUnexpected, showError } from '@/lib/notify-error'
import { getToast, hideToast } from '@/lib/toast-store'

const refused = new DataError('conflict', 'That name is taken')

afterEach(hideToast)

describe('error notifications', () => {
  it('tell of any unexpected failure', () => {
    notifyUnexpected(new Error('boom'))
    expect(getToast()).toEqual({
      text: 'Something went wrong. Please try again.',
      isError: true,
    })
  })

  it("leave the API's refusals to the screen that asked", () => {
    notifyUnexpected(refused)
    expect(getToast()).toBeNull()
    showError(refused, 'Could not save')
    expect(getToast()?.text).toBe('That name is taken')
  })
})
