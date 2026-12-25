import { DataError } from '@budget/api/data-error'
import { describe, expect, it } from 'vitest'
import { errorMessage, isUnexpected, unexpectedMessage } from '@/lib/errors'

const refused = new DataError('conflict', 'That name is taken')
const offline = new DataError('network', 'fetch failed')
const crash = new ReferenceError("Property 'crypto' doesn't exist")

describe('errorMessage', () => {
  it("passes on the API's own words", () => {
    expect(errorMessage(refused, 'Could not save')).toBe('That name is taken')
  })

  it('never shows a technical message', () => {
    expect(errorMessage(crash, 'Could not save')).toBe('Could not save')
    expect(errorMessage(offline, 'Could not save')).toBe('Could not save')
    expect(errorMessage('boom', 'Could not save')).toBe('Could not save')
  })
})

describe('an unexpected failure', () => {
  it('is one the user can do nothing about', () => {
    expect(isUnexpected(refused)).toBe(false)
    expect(isUnexpected(offline)).toBe(true)
    expect(isUnexpected(new DataError('unknown', '500'))).toBe(true)
    expect(isUnexpected(crash)).toBe(true)
  })

  it('is told plainly', () => {
    expect(unexpectedMessage(crash)).toBe(
      'Something went wrong. Please try again.',
    )
    expect(unexpectedMessage(offline)).toMatch(/internet/)
  })
})
