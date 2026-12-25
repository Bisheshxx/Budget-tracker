import { describe, expect, it, vi } from 'vitest'
import { createMobilePreferences } from '@/platform/mobile-preferences'

function fakeStore() {
  const values = new Map<string, string>()
  return {
    getItemSync: (key: string) => values.get(key) ?? null,
    setItemSync: (key: string, value: string) => {
      values.set(key, value)
    },
  }
}

describe('createMobilePreferences', () => {
  it('reads back what it stored, synchronously', () => {
    const prefs = createMobilePreferences(fakeStore())
    expect(prefs.get('active-household')).toBeNull()
    prefs.set('active-household', 'h1')
    expect(prefs.get('active-household')).toBe('h1')
  })

  it('tells subscribers about a change until they unsubscribe', () => {
    const prefs = createMobilePreferences(fakeStore())
    const listener = vi.fn()
    const unsubscribe = prefs.subscribe(listener)

    prefs.set('active-household', 'h1')
    unsubscribe()
    prefs.set('active-household', 'h2')

    expect(listener).toHaveBeenCalledOnce()
  })

  it('reads as empty and still notifies when the store fails', () => {
    const prefs = createMobilePreferences({
      getItemSync: () => {
        throw new Error('locked')
      },
      setItemSync: () => {
        throw new Error('locked')
      },
    })
    const listener = vi.fn()
    prefs.subscribe(listener)

    expect(prefs.get('active-household')).toBeNull()
    prefs.set('active-household', 'h1')
    expect(listener).toHaveBeenCalledOnce()
  })
})
