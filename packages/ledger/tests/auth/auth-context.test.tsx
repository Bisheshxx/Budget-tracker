// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { createElement } from 'react'
import type { ReactNode } from 'react'
import type { AuthSession } from '@budget/domain/types/auth.type'
import { deviceTimeZone } from '@budget/domain/lib/period'
import { withServices } from '../helpers/services.ts'

// The provider is exercised against a fake service — no repository, no
// backend.
const service = {
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signUp: vi.fn(),
  signIn: vi.fn(),
  signInWithOAuth: vi.fn(),
  exchangeOAuthCode: vi.fn(),
  signOut: vi.fn(),
}
const Services = withServices({ auth: service })

const { AuthProvider, useAuth } = await import('#/auth/auth-context.ts')

const session: AuthSession = { user: { id: 'auth-1', email: 'a@b.com' } }
const creds = { email: 'a@b.com', password: 'secret123' }

function wrapper({ children }: { children: ReactNode }) {
  return createElement(Services, {
    children: createElement(AuthProvider, {
      oauthRedirectUrl: () => `${window.location.origin}/auth/callback`,
      children,
    }),
  })
}

// Wire the fake service; returns the unsubscribe spy and a way to push a
// session change through the subscription the provider registered.
function arrange(initial: Promise<AuthSession | null>) {
  const unsubscribe = vi.fn()
  let listener: (s: AuthSession | null) => void = () => {}
  service.getSession.mockReturnValue(initial)
  service.onAuthStateChange.mockImplementation((callback) => {
    listener = callback
    return unsubscribe
  })
  return { unsubscribe, emit: (s: AuthSession | null) => listener(s) }
}

afterEach(() => vi.clearAllMocks())

describe('AuthProvider', () => {
  it('is loading until the initial session resolves, then exposes it', async () => {
    arrange(Promise.resolve(session))

    const { result } = renderHook(() => useAuth(), { wrapper })

    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.session).toEqual(session)
  })

  it('resolves to signed-out when the initial session lookup fails', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {})
    arrange(Promise.reject(new Error('offline')))

    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.session).toBeNull()
    expect(logged).toHaveBeenCalled()
    logged.mockRestore()
  })

  it('follows session changes pushed by the auth service', async () => {
    const { emit } = arrange(Promise.resolve(null))
    const { result } = renderHook(() => useAuth(), { wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => emit(session))
    expect(result.current.session).toEqual(session)

    act(() => emit(null))
    expect(result.current.session).toBeNull()
  })

  it('unsubscribes on unmount', async () => {
    const { unsubscribe } = arrange(Promise.resolve(null))
    const { result, unmount } = renderHook(() => useAuth(), { wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    unmount()

    expect(unsubscribe).toHaveBeenCalledTimes(1)
  })

  it('delegates sign up, sign in and sign out to the auth service', async () => {
    arrange(Promise.resolve(null))
    service.signIn.mockResolvedValue(session)
    service.signUp.mockResolvedValue(undefined)
    service.signOut.mockResolvedValue(undefined)
    const { result } = renderHook(() => useAuth(), { wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    await expect(result.current.signIn(creds)).resolves.toEqual(session)
    await expect(result.current.signUp(creds)).resolves.toBeUndefined()
    await result.current.signOut()

    expect(service.signIn).toHaveBeenCalledWith(creds)
    // Sign-up also sends the browser's zone for the Personal household.
    expect(service.signUp).toHaveBeenCalledWith({
      ...creds,
      timeZone: deviceTimeZone(),
    })
    expect(service.signOut).toHaveBeenCalledTimes(1)
  })

  it('starts Google OAuth with a redirect back to /auth/callback', async () => {
    arrange(Promise.resolve(null))
    service.signInWithOAuth.mockResolvedValue(undefined)
    const { result } = renderHook(() => useAuth(), { wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    await result.current.signInWithGoogle()

    expect(service.signInWithOAuth).toHaveBeenCalledWith('google', {
      redirectTo: `${window.location.origin}/auth/callback`,
      timeZone: deviceTimeZone(),
    })
  })

  it('carries a PKCE challenge and verifier through Google sign-in', async () => {
    arrange(Promise.resolve(null))
    service.signInWithOAuth.mockResolvedValue(undefined)
    service.exchangeOAuthCode.mockResolvedValue(session)
    const { result } = renderHook(() => useAuth(), { wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    await result.current.signInWithGoogle({ codeChallenge: 'challenge-1' })
    await result.current.exchangeOAuthCode('code-1', 'verifier-1')

    expect(service.signInWithOAuth).toHaveBeenCalledWith(
      'google',
      expect.objectContaining({ codeChallenge: 'challenge-1' }),
    )
    expect(service.exchangeOAuthCode).toHaveBeenCalledWith(
      'code-1',
      'verifier-1',
    )
  })
})

describe('useAuth', () => {
  it('throws when used outside an AuthProvider', () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => renderHook(() => useAuth())).toThrow(
      'useAuth must be used within an AuthProvider',
    )
    logged.mockRestore()
  })
})
