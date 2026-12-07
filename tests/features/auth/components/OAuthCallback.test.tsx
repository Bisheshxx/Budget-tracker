// @vitest-environment jsdom
import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { navigate } from '../../../helpers/router.tsx'

const { exchangeOAuthCode } = vi.hoisted(() => ({
  exchangeOAuthCode: vi.fn(),
}))

vi.mock(
  '@tanstack/react-router',
  async () => (await import('../../../helpers/router.tsx')).routerMock,
)
vi.mock('#/features/auth/contexts/auth-context', () => ({
  useAuth: () => ({ exchangeOAuthCode }),
}))

const { OAuthCallback } =
  await import('#/features/auth/components/OAuthCallback.tsx')

beforeEach(() => {
  window.history.replaceState(null, '', '/auth/callback?code=code-1')
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('OAuthCallback', () => {
  it('exchanges the code exactly once, even under StrictMode, then goes to the app', async () => {
    exchangeOAuthCode.mockResolvedValue({ user: { id: 'u', email: null } })

    render(
      <StrictMode>
        <OAuthCallback code="code-1" />
      </StrictMode>,
    )

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith({
        to: '/dashboard',
        replace: true,
      }),
    )
    expect(exchangeOAuthCode).toHaveBeenCalledExactlyOnceWith('code-1')
  })

  it('removes the code from the address bar before exchanging it', () => {
    exchangeOAuthCode.mockReturnValue(new Promise(() => {}))

    render(<OAuthCallback code="code-1" />)

    expect(window.location.pathname).toBe('/auth/callback')
    expect(window.location.search).toBe('')
    expect(screen.getByText('Signing you in…')).toBeTruthy()
  })

  it('shows why when the exchange fails', async () => {
    exchangeOAuthCode.mockRejectedValue(new Error('That sign-in link expired.'))

    render(<OAuthCallback code="code-1" />)

    expect(await screen.findByText('That sign-in link expired.')).toBeTruthy()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('shows a failure redirected from Google without calling the API', () => {
    render(<OAuthCallback error="auth.external-login-failed" />)

    expect(screen.getByText(/google sign-in didn't work/i)).toBeTruthy()
    expect(screen.getByRole('link', { name: /back to log in/i })).toBeTruthy()
    expect(exchangeOAuthCode).not.toHaveBeenCalled()
  })

  it('treats a callback with no code as a failure', () => {
    render(<OAuthCallback />)

    expect(screen.getByText(/google sign-in didn't work/i)).toBeTruthy()
    expect(exchangeOAuthCode).not.toHaveBeenCalled()
  })
})
