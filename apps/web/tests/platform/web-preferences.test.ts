// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { webPreferences } from '#/platform/web-preferences.ts'

afterEach(() => {
  vi.restoreAllMocks()
  window.localStorage.clear()
})

describe('webPreferences', () => {
  it('is empty until a value has been set', () => {
    expect(webPreferences.get('budget:active-household:profile-1')).toBeNull()
  })

  it('keeps values in localStorage', () => {
    webPreferences.set('budget:active-household:profile-1', 'flat')

    expect(
      window.localStorage.getItem('budget:active-household:profile-1'),
    ).toBe('flat')
    expect(webPreferences.get('budget:active-household:profile-1')).toBe('flat')
  })

  it('notifies subscribers on a change, until they unsubscribe', () => {
    const listener = vi.fn()
    const unsubscribe = webPreferences.subscribe(listener)

    webPreferences.set('key', 'flat')
    expect(listener).toHaveBeenCalledTimes(1)

    unsubscribe()
    webPreferences.set('key', 'family')
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('notifies subscribers when another tab changes a value', () => {
    const listener = vi.fn()
    const unsubscribe = webPreferences.subscribe(listener)

    window.dispatchEvent(new StorageEvent('storage'))

    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
  })

  it('degrades to "nothing remembered" when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    expect(() => webPreferences.set('key', 'flat')).not.toThrow()
    expect(webPreferences.get('key')).toBeNull()
  })
})
