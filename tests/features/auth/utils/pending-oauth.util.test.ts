// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  PENDING_OAUTH_MAX_AGE_MS,
  clearPendingOAuth,
  readPendingOAuth,
  writePendingOAuth,
} from '#/features/auth/utils/pending-oauth.util.ts'

afterEach(() => {
  vi.useRealTimers()
  window.sessionStorage.clear()
  window.localStorage.clear()
})

describe('pending OAuth request', () => {
  it('is empty until a request is parked', () => {
    expect(readPendingOAuth()).toBeNull()
  })

  it('remembers the parked query string until cleared', () => {
    writePendingOAuth('?client_id=c1&state=s1')
    expect(readPendingOAuth()).toBe('?client_id=c1&state=s1')

    clearPendingOAuth()
    expect(readPendingOAuth()).toBeNull()
  })

  it('is kept for this tab only, not on the device', () => {
    writePendingOAuth('?client_id=c1')

    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(1)
  })

  it('is dropped once it is older than ten minutes', () => {
    vi.useFakeTimers()
    writePendingOAuth('?client_id=c1')

    vi.advanceTimersByTime(PENDING_OAUTH_MAX_AGE_MS)
    expect(readPendingOAuth()).toBe('?client_id=c1')

    vi.advanceTimersByTime(1)
    expect(readPendingOAuth()).toBeNull()
    expect(window.sessionStorage.length).toBe(0)
  })

  it('ignores a corrupt entry', () => {
    window.sessionStorage.setItem('budget:pending-oauth', 'not json')
    expect(readPendingOAuth()).toBeNull()

    window.sessionStorage.setItem('budget:pending-oauth', '{"search":1}')
    expect(readPendingOAuth()).toBeNull()
  })
})
