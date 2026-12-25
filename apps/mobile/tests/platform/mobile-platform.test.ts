import { readEventStream } from '@budget/api/event-stream'
import { describe, expect, it, vi } from 'vitest'
import { createMobilePlatform } from '@/platform/mobile-platform'

function fakeSecureStore() {
  const values = new Map<string, string>()
  return {
    values,
    getItemAsync: vi.fn(async (key: string) => values.get(key) ?? null),
    setItemAsync: vi.fn(async (key: string, value: string) => {
      values.set(key, value)
    }),
    deleteItemAsync: vi.fn(async (key: string) => {
      values.delete(key)
    }),
  }
}

describe('createMobilePlatform', () => {
  it('keeps the refresh token in the secure store and deletes it on null', async () => {
    const secureStore = fakeSecureStore()
    const { storage } = createMobilePlatform({
      secureStore,
      randomUUID: () => 'id-1',
      openUrl: vi.fn(),
    })

    await storage?.set('budget-tracker.refresh-token', 'r1')
    expect(await storage?.get('budget-tracker.refresh-token')).toBe('r1')

    await storage?.set('budget-tracker.refresh-token', null)
    expect(secureStore.deleteItemAsync).toHaveBeenCalledWith(
      'budget-tracker.refresh-token',
    )
    expect(await storage?.get('budget-tracker.refresh-token')).toBeNull()
  })

  it('runs locked work directly, schedules refreshes, and has no other tabs', async () => {
    const platform = createMobilePlatform({
      secureStore: fakeSecureStore(),
      randomUUID: () => 'id-1',
      openUrl: vi.fn(),
    })

    await expect(platform.withLock('refresh', async () => 7)).resolves.toBe(7)
    expect(platform.canSchedule).toBe(true)
    expect(platform.randomUUID()).toBe('id-1')
    expect(platform.onStorageChange).toBeUndefined()
  })

  it('opens URLs through the given opener and reads realtime with fetch', () => {
    const openUrl = vi.fn()
    const platform = createMobilePlatform({
      secureStore: fakeSecureStore(),
      randomUUID: () => 'id-1',
      openUrl,
    })

    platform.openUrl('https://api.test/v1/auth/google/start')
    expect(openUrl).toHaveBeenCalledWith(
      'https://api.test/v1/auth/google/start',
    )
    expect(platform.openEventStream).toBe(readEventStream)
  })
})
