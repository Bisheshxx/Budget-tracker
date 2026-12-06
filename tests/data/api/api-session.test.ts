// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API, createTestApi, tokens } from '../../helpers/api.ts'

const KEY = 'budget-tracker.refresh-token'

let api: ReturnType<typeof createTestApi>

beforeEach(() => {
  localStorage.clear()
  api = createTestApi()
})

afterEach(() => {
  api.session.clear()
  vi.useRealTimers()
})

describe('ApiSession', () => {
  it('keeps the refresh token in localStorage and the access token only in memory', () => {
    const session = api.session.start(tokens())

    expect(session).toEqual({
      user: { id: 'user-1', email: 'sam@example.com' },
    })
    expect(localStorage.getItem(KEY)).toBe('refresh-1')
    expect(JSON.stringify({ ...localStorage })).not.toContain('access-1')
  })

  it('emits on sign-in and sign-out, not on every token rotation', () => {
    const listener = vi.fn()
    api.session.subscribe(listener)

    api.session.start(tokens(1))
    api.session.start(tokens(2))
    api.session.clear()

    expect(listener.mock.calls).toEqual([
      [{ user: { id: 'user-1', email: 'sam@example.com' } }],
      [null],
    ])
    expect(localStorage.getItem(KEY)).toBeNull()
  })

  it('restores nothing, without a request, when no refresh token is stored', async () => {
    await expect(api.session.restore()).resolves.toBeNull()
    expect(api.net.requests).toHaveLength(0)
  })

  it('restores after a reload by refreshing with the stored token', async () => {
    localStorage.setItem(KEY, 'refresh-stored')
    api.net.reply(200, tokens(2))

    await expect(api.session.restore()).resolves.toEqual({
      user: { id: 'user-1', email: 'sam@example.com' },
    })
    expect(api.net.last.method).toBe('POST')
    expect(api.net.last.url.href).toBe(`${API}/v1/auth/refresh`)
    expect(api.net.last.body).toEqual({ refreshToken: 'refresh-stored' })
    expect(localStorage.getItem(KEY)).toBe('refresh-2')
  })

  it('shares one refresh between concurrent callers', async () => {
    localStorage.setItem(KEY, 'refresh-stored')
    api.net.reply(200, tokens(2))

    const [a, b] = await Promise.all([
      api.session.refresh(),
      api.session.refresh(),
    ])

    expect(api.net.requests).toHaveLength(1)
    expect(a).toEqual(b)
  })

  it('ends the session when the refresh token is rejected (expired, revoked or reused)', async () => {
    api.session.start(tokens(1))
    const listener = vi.fn()
    api.session.subscribe(listener)
    api.net.fail(401, 'auth.refresh-reuse-detected')

    await expect(api.session.refresh()).resolves.toBeNull()
    await expect(api.session.restore()).resolves.toBeNull()
    expect(localStorage.getItem(KEY)).toBeNull()
    expect(listener).toHaveBeenCalledWith(null)
  })

  it('keeps the refresh token when the API is unreachable', async () => {
    localStorage.setItem(KEY, 'refresh-stored')
    api.net.disconnect()

    await expect(api.session.refresh()).rejects.toMatchObject({
      code: 'network',
    })
    expect(localStorage.getItem(KEY)).toBe('refresh-stored')
  })

  it('drops a refresh that finishes after sign-out', async () => {
    localStorage.setItem(KEY, 'refresh-stored')
    api.net.reply(200, tokens(2))

    const pending = api.session.refresh()
    api.session.clear()

    await expect(pending).resolves.toBeNull()
    await expect(api.session.restore()).resolves.toBeNull()
    expect(localStorage.getItem(KEY)).toBeNull()
  })

  it('refreshes a minute before the access token expires', async () => {
    vi.useFakeTimers()
    api.session.start(tokens(1, { expiresIn: 900 }))
    api.net.reply(200, tokens(2))

    await vi.advanceTimersByTimeAsync(839_000)
    expect(api.net.requests).toHaveLength(0)
    await vi.advanceTimersByTimeAsync(1_000)

    expect(api.net.requests).toHaveLength(1)
    expect(api.net.last.body).toEqual({ refreshToken: 'refresh-1' })
  })

  it('signs out when another tab removes the refresh token', async () => {
    api.session.start(tokens(1))
    const listener = vi.fn()
    api.session.subscribe(listener)

    localStorage.removeItem(KEY)
    window.dispatchEvent(
      new StorageEvent('storage', { key: KEY, newValue: null }),
    )

    await expect(api.session.restore()).resolves.toBeNull()
    expect(listener).toHaveBeenCalledWith(null)
  })
})
