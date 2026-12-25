import { describe, expect, it } from 'vitest'
import {
  formatMomentDate,
  inviteTokenFrom,
  inviteUrl,
} from '#/households/invite.util.ts'

describe('inviteUrl', () => {
  it('builds the join link from the site origin and token', () => {
    expect(inviteUrl('https://budget.example', 'abc123')).toBe(
      'https://budget.example/join/abc123',
    )
  })

  it('escapes a token that is not URL-safe', () => {
    expect(inviteUrl('https://budget.example', 'a/b?c')).toBe(
      'https://budget.example/join/a%2Fb%3Fc',
    )
  })
})

describe('formatMomentDate', () => {
  it("shows a moment as a short date in the device's zone", () => {
    // Noon local time, so the expected day holds whatever zone the tests run in.
    const noonLocal = new Date(2026, 10, 20, 12).toISOString()

    expect(formatMomentDate(noonLocal, 'en-GB')).toBe('20 Nov')
  })
})

describe('inviteTokenFrom', () => {
  it('reads the token back out of a link', () => {
    const token = 'a/b?c-d_e'
    expect(inviteTokenFrom(inviteUrl('https://budget.example', token))).toBe(
      token,
    )
  })

  it('ignores space around the link and a query after it', () => {
    expect(inviteTokenFrom('  https://x.test/join/abc123?ref=1 ')).toBe(
      'abc123',
    )
  })

  it('takes a bare token', () => {
    expect(inviteTokenFrom('abcdefghijklmnop_-12')).toBe('abcdefghijklmnop_-12')
  })

  it.each([
    '',
    'hello',
    'https://x.test/login',
    'https://x.test/join/%E0%A4%A',
  ])('rejects %j', (text) => {
    expect(inviteTokenFrom(text)).toBeNull()
  })
})
