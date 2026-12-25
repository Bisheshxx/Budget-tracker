// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API, createTestApi, tokens } from '../helpers/api.ts'
import { ApiAuthRepository } from '#/auth/api-auth-repository.ts'

const KEY = 'budget-tracker.refresh-token'
const SESSION = { user: { id: 'user-1', email: 'sam@example.com' } }

let api: ReturnType<typeof createTestApi>
let navigate: ReturnType<typeof vi.fn<(url: string) => void>>
let repo: ApiAuthRepository

beforeEach(() => {
  localStorage.clear()
  api = createTestApi()
  navigate = vi.fn<(url: string) => void>()
  repo = new ApiAuthRepository(api.client, api.session, API, navigate)
})

afterEach(() => {
  api.session.clear()
})

describe('ApiAuthRepository', () => {
  it('signs up with the time zone and returns no session (email confirmation first)', async () => {
    api.net.reply(202, { confirmationRequired: true })

    await expect(
      repo.signUp({
        email: 'sam@example.com',
        password: 'long-enough',
        timeZone: 'Australia/Sydney',
      }),
    ).resolves.toBeUndefined()

    expect(api.net.last).toMatchObject({
      method: 'POST',
      path: '/v1/auth/register',
      body: {
        email: 'sam@example.com',
        password: 'long-enough',
        timeZone: 'Australia/Sydney',
      },
    })
    await expect(api.session.restore()).resolves.toBeNull()
  })

  it('signs in and starts the session', async () => {
    const listener = vi.fn()
    repo.onAuthStateChange(listener)
    api.net.reply(200, tokens())

    await expect(
      repo.signIn({ email: 'sam@example.com', password: 'long-enough' }),
    ).resolves.toEqual(SESSION)

    expect(api.net.last.path).toBe('/v1/auth/login')
    expect(localStorage.getItem(KEY)).toBe('refresh-1')
    expect(listener).toHaveBeenCalledWith(SESSION)
  })

  it('surfaces an unconfirmed email as `forbidden` with its reason', async () => {
    api.net.fail(403, 'auth.email-unconfirmed', 'Confirm your email first.')

    await expect(
      repo.signIn({ email: 'sam@example.com', password: 'long-enough' }),
    ).rejects.toMatchObject({
      code: 'forbidden',
      reason: 'auth.email-unconfirmed',
      message: 'Confirm your email first.',
    })
  })

  it('confirms an email from the link and signs in', async () => {
    api.net.reply(200, tokens())

    await expect(
      repo.confirmEmail({ userId: 'user-1', token: 'tok' }),
    ).resolves.toEqual(SESSION)
    expect(api.net.last).toMatchObject({
      path: '/v1/auth/confirm-email',
      body: { userId: 'user-1', token: 'tok' },
    })
  })

  it('posts the email-only flows', async () => {
    api.net.reply(204).reply(204).reply(204)

    await repo.resendConfirmation('sam@example.com')
    await repo.requestPasswordReset('sam@example.com')
    await repo.resetPassword({
      userId: 'user-1',
      token: 'tok',
      newPassword: 'new-password',
    })

    expect(api.net.requests.map((r) => [r.path, r.body])).toEqual([
      ['/v1/auth/resend-confirmation', { email: 'sam@example.com' }],
      ['/v1/auth/forgot-password', { email: 'sam@example.com' }],
      [
        '/v1/auth/reset-password',
        { userId: 'user-1', token: 'tok', newPassword: 'new-password' },
      ],
    ])
  })

  it('starts Google sign-in with a full-page navigation to the API', async () => {
    await repo.signInWithOAuth('google', {
      redirectTo: 'http://localhost:3000/auth/callback',
      timeZone: 'Europe/London',
    })

    const url = new URL(navigate.mock.calls[0][0])
    expect(url.origin + url.pathname).toBe(`${API}/v1/auth/google/start`)
    expect(Object.fromEntries(url.searchParams)).toEqual({
      redirectTo: 'http://localhost:3000/auth/callback',
      timeZone: 'Europe/London',
    })
    expect(api.net.requests).toHaveLength(0)
  })

  it('sends the PKCE challenge when the app starts Google sign-in', async () => {
    await repo.signInWithOAuth('google', {
      redirectTo: 'budget://auth/callback',
      timeZone: 'Asia/Kathmandu',
      codeChallenge: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    })

    const url = new URL(navigate.mock.calls[0][0])
    expect(url.searchParams.get('redirectTo')).toBe('budget://auth/callback')
    expect(url.searchParams.get('codeChallenge')).toBe(
      'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    )
  })

  it('exchanges a PKCE-bound code with its verifier', async () => {
    api.net.reply(200, tokens())

    await expect(
      repo.exchangeOAuthCode('code-1', 'verifier-1'),
    ).resolves.toEqual(SESSION)
    expect(api.net.last).toMatchObject({
      path: '/v1/auth/exchange',
      body: { code: 'code-1', codeVerifier: 'verifier-1' },
    })
  })

  it('exchanges the Google code for a session', async () => {
    api.net.reply(200, tokens())

    await expect(repo.exchangeOAuthCode('code-1')).resolves.toEqual(SESSION)
    expect(api.net.last).toMatchObject({
      path: '/v1/auth/exchange',
      body: { code: 'code-1' },
    })
  })

  it('signs out locally and revokes the refresh token', async () => {
    api.signIn()
    api.net.reply(204)

    await repo.signOut()

    expect(api.net.last).toMatchObject({
      path: '/v1/auth/logout',
      body: { refreshToken: 'refresh-1' },
    })
    await expect(api.session.restore()).resolves.toBeNull()
    expect(localStorage.getItem(KEY)).toBeNull()
  })

  it('still signs out locally when the API is unreachable', async () => {
    api.signIn()
    api.net.disconnect()

    await expect(repo.signOut()).resolves.toBeUndefined()
    await expect(api.session.restore()).resolves.toBeNull()
  })

  it('restores the session from the stored refresh token', async () => {
    localStorage.setItem(KEY, 'refresh-stored')
    api.net.reply(200, tokens(2))

    await expect(repo.getSession()).resolves.toEqual(SESSION)
  })
})
