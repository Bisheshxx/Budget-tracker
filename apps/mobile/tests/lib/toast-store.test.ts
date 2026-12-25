import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  TOAST_MS,
  getToast,
  hideToast,
  showToast,
  subscribeToToast,
} from '@/lib/toast-store'

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  hideToast()
  vi.useRealTimers()
})

describe('toasts', () => {
  it('go away by themselves', () => {
    showToast('Saved')
    expect(getToast()?.text).toBe('Saved')
    vi.advanceTimersByTime(TOAST_MS)
    expect(getToast()).toBeNull()
  })

  it('give a newer one its full time', () => {
    showToast('First')
    vi.advanceTimersByTime(TOAST_MS - 1)
    showToast('Second')
    vi.advanceTimersByTime(TOAST_MS - 1)
    expect(getToast()?.text).toBe('Second')
  })

  it('tell listeners until they leave', () => {
    const listener = vi.fn()
    const leave = subscribeToToast(listener)
    showToast('One')
    leave()
    showToast('Two')
    expect(listener).toHaveBeenCalledTimes(1)
  })
})
