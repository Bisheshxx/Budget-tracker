import { useSyncExternalStore } from 'react'
import { AppState } from 'react-native'

function subscribe(listener: () => void) {
  const subscription = AppState.addEventListener('change', listener)
  return () => subscription.remove()
}

/** Whether the app is in the foreground, updated as it comes and goes. */
export function useAppActive(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => AppState.currentState === 'active',
  )
}
