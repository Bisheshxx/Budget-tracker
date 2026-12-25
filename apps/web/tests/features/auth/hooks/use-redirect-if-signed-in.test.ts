// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, renderHook } from '@testing-library/react'
import { navigate } from '../../../helpers/router.tsx'

const { auth } = vi.hoisted(() => ({
  auth: {
    session: null as { user: { id: string } } | null,
    loading: false,
  },
}))

vi.mock(
  '@tanstack/react-router',
  async () => (await import('../../../helpers/router.tsx')).routerMock,
)
vi.mock('@budget/ledger/auth/auth-context', () => ({
  useAuth: () => auth,
}))

const { useRedirectIfSignedIn } =
  await import('#/features/auth/hooks/use-redirect-if-signed-in.ts')

afterEach(() => {
  cleanup()
  navigate.mockClear()
  auth.session = null
  auth.loading = false
})

describe('useRedirectIfSignedIn', () => {
  it('sends a signed-in visitor to the Dashboard', () => {
    auth.session = { user: { id: 'user-1' } }
    renderHook(() => useRedirectIfSignedIn())
    expect(navigate).toHaveBeenCalledWith({ to: '/dashboard', replace: true })
  })

  it('leaves a signed-out visitor where they are', () => {
    renderHook(() => useRedirectIfSignedIn())
    expect(navigate).not.toHaveBeenCalled()
  })

  it('waits while the session is still resolving', () => {
    auth.session = { user: { id: 'user-1' } }
    auth.loading = true
    renderHook(() => useRedirectIfSignedIn())
    expect(navigate).not.toHaveBeenCalled()
  })
})
