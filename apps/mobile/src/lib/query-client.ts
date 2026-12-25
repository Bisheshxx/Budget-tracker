import { QueryClient, focusManager } from '@tanstack/react-query'
import { AppState } from 'react-native'

// One QueryClient for the app. React Native has no window focus event, so
// the app coming to the foreground stands in for it: stale queries refetch
// when the user returns, as they do when a browser tab regains focus.
export const queryClient = new QueryClient()

AppState.addEventListener('change', (status) => {
  focusManager.setFocused(status === 'active')
})
