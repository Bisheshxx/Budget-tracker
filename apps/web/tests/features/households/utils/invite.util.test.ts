// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import {
  clearPendingInvite,
  readPendingInvite,
  writePendingInvite,
} from '#/features/households/utils/invite.util.ts'

afterEach(() => window.localStorage.clear())

describe('pending invite', () => {
  it('is empty until an invite is parked', () => {
    expect(readPendingInvite()).toBeNull()
  })

  it('remembers the parked token until cleared', () => {
    writePendingInvite('abc123')
    expect(readPendingInvite()).toBe('abc123')

    clearPendingInvite()
    expect(readPendingInvite()).toBeNull()
  })
})
