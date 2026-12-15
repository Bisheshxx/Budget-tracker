// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { createQueryHarness } from '../../../helpers/query-client.ts'
import { navigate } from '../../../helpers/router.tsx'
import { DataError } from '@budget/api/data-error'
import {
  readPendingOAuth,
  writePendingOAuth,
} from '#/features/auth/utils/pending-oauth.util.ts'

const { auth, getAuthorization, decide } = vi.hoisted(() => ({
  auth: {
    session: null as { user: { id: string; email: string | null } } | null,
    loading: false,
    signOut: vi.fn(async () => {}),
  },
  getAuthorization: vi.fn(),
  decide: vi.fn(),
}))

vi.mock(
  '@tanstack/react-router',
  async () => (await import('../../../helpers/router.tsx')).routerMock,
)
vi.mock('#/features/auth/contexts/auth-context', () => ({
  useAuth: () => auth,
}))
vi.mock('#/features/auth', () => ({
  oauthConsentService: { getAuthorization, decide },
}))

const { OAuthConsent } =
  await import('#/features/auth/components/OAuthConsent.tsx')

const SEARCH = '?response_type=code&client_id=client-1&state=abc123'
const DETAILS = {
  clientId: 'client-1',
  clientName: 'Claude',
  redirectUri: 'https://claude.ai/api/mcp/auth_callback',
  resource: 'https://api.example.com/mcp',
}
const INVALID = /invalid or has expired/i

const onRedirect = vi.fn()

function show() {
  const { wrapper } = createQueryHarness()
  return render(<OAuthConsent search={SEARCH} onRedirect={onRedirect} />, {
    wrapper,
  })
}

function signIn() {
  auth.session = { user: { id: 'user-1', email: 'sam@example.com' } }
}

beforeEach(() => {
  auth.session = null
  auth.loading = false
  getAuthorization.mockResolvedValue(DETAILS)
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  window.sessionStorage.clear()
})

describe('OAuthConsent', () => {
  it('renders nothing and calls nothing while auth is loading', () => {
    auth.loading = true

    const { container } = show()

    expect(container.innerHTML).toBe('')
    expect(navigate).not.toHaveBeenCalled()
    expect(getAuthorization).not.toHaveBeenCalled()
  })

  it('parks the request and goes to login when signed out', () => {
    show()

    expect(readPendingOAuth()).toBe(SEARCH)
    expect(navigate).toHaveBeenCalledWith({ to: '/login', replace: true })
    expect(getAuthorization).not.toHaveBeenCalled()
  })

  it('shows who is asking once signed in, and clears the parked request', async () => {
    signIn()
    writePendingOAuth(SEARCH)

    show()

    expect(screen.getByLabelText('Loading')).toBeTruthy()
    expect(
      await screen.findByText('Claude wants to access your Budget Tracker'),
    ).toBeTruthy()
    expect(screen.getByText(/returned to claude\.ai/i)).toBeTruthy()
    expect(screen.getByText('sam@example.com')).toBeTruthy()
    expect(getAuthorization).toHaveBeenCalledWith(SEARCH)
    expect(readPendingOAuth()).toBeNull()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('names an unnamed client generically', async () => {
    signIn()
    getAuthorization.mockResolvedValue({ ...DETAILS, clientName: null })

    show()

    expect(
      await screen.findByText('An app wants to access your Budget Tracker'),
    ).toBeTruthy()
  })

  it('goes to the URL the API returns when the user allows', async () => {
    signIn()
    const redirectTo = `${DETAILS.redirectUri}?code=c1&state=abc123`
    decide.mockResolvedValue(redirectTo)
    show()

    fireEvent.click(await screen.findByRole('button', { name: 'Allow' }))

    await waitFor(() => expect(onRedirect).toHaveBeenCalledWith(redirectTo))
    expect(decide).toHaveBeenCalledWith(SEARCH, true)
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Allow' }).disabled,
    ).toBe(true)
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Deny' }).disabled,
    ).toBe(true)
  })

  it('goes to the URL the API returns when the user denies', async () => {
    signIn()
    const redirectTo = `${DETAILS.redirectUri}?error=access_denied`
    decide.mockResolvedValue(redirectTo)
    show()

    fireEvent.click(await screen.findByRole('button', { name: 'Deny' }))

    await waitFor(() => expect(onRedirect).toHaveBeenCalledWith(redirectTo))
    expect(decide).toHaveBeenCalledWith(SEARCH, false)
  })

  it('disables both buttons while the decision is being sent', async () => {
    signIn()
    decide.mockReturnValue(new Promise(() => {}))
    show()

    fireEvent.click(await screen.findByRole('button', { name: 'Allow' }))

    await waitFor(() =>
      expect(
        screen.getByRole<HTMLButtonElement>('button', { name: 'Deny' })
          .disabled,
      ).toBe(true),
    )
  })

  it('shows the invalid-link message for a tampered link, and never redirects', async () => {
    signIn()
    getAuthorization.mockRejectedValue(
      new DataError('invalid', 'Unknown client.', {
        reason: 'oauth.invalid-client',
      }),
    )

    show()

    expect(await screen.findByText(INVALID)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Allow' })).toBeNull()
    expect(onRedirect).not.toHaveBeenCalled()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('shows the invalid-link message when the decision fails, and never redirects', async () => {
    signIn()
    decide.mockRejectedValue(
      new DataError('invalid', 'Bad redirect.', {
        reason: 'oauth.invalid-redirect-uri',
      }),
    )
    show()

    fireEvent.click(await screen.findByRole('button', { name: 'Allow' }))

    expect(await screen.findByText(INVALID)).toBeTruthy()
    expect(onRedirect).not.toHaveBeenCalled()
  })

  it('switches account by signing out (the signed-out state parks the request)', async () => {
    signIn()
    show()

    fireEvent.click(
      await screen.findByRole('button', { name: 'Switch account' }),
    )

    expect(auth.signOut).toHaveBeenCalledOnce()
  })
})
