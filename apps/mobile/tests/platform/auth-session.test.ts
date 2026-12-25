import { describe, expect, it } from 'vitest'
import { createAuthSessionBridge } from '@/platform/auth-session'

describe('createAuthSessionBridge', () => {
  it('hands the URL the session came back to to the waiting caller', async () => {
    const bridge = createAuthSessionBridge(
      async () => 'budget://auth/callback?code=c1',
    )
    const result = bridge.nextResult()
    bridge.openUrl('https://api.test/v1/auth/google/start')
    await expect(result).resolves.toBe('budget://auth/callback?code=c1')
  })

  it('resolves null when the session is closed or fails', async () => {
    const closed = createAuthSessionBridge(async () => null)
    const first = closed.nextResult()
    closed.openUrl('https://x.test')
    await expect(first).resolves.toBeNull()

    const failing = createAuthSessionBridge(async () => {
      throw new Error('no browser')
    })
    const second = failing.nextResult()
    failing.openUrl('https://x.test')
    await expect(second).resolves.toBeNull()
  })

  it('settles an older wait with null when a new one starts', async () => {
    const bridge = createAuthSessionBridge(async () => null)
    const older = bridge.nextResult()
    void bridge.nextResult()
    await expect(older).resolves.toBeNull()
  })
})
