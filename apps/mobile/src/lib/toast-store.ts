// The one short message shown over the app, like the design's: it goes away by
// itself, and a new one replaces it. A plain store, so anything can call
// `showToast` and every ToastHost (the app's and an open sheet's) draws it.

/** How long a message stays. */
export const TOAST_MS = 3500

export interface Toast {
  text: string
  /** Offered as an "Undo" button. */
  undo?: () => void
  /** It tells of a failure. */
  isError?: boolean
}

let current: Toast | null = null
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()

function set(toast: Toast | null) {
  clearTimeout(timer)
  current = toast
  listeners.forEach((listener) => listener())
}

function show(toast: Toast) {
  set(toast)
  timer = setTimeout(() => set(null), TOAST_MS)
}

export function showToast(text: string, undo?: () => void) {
  show({ text, undo })
}

export function showErrorToast(text: string) {
  show({ text, isError: true })
}

export function hideToast() {
  set(null)
}

export function getToast(): Toast | null {
  return current
}

export function subscribeToToast(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
