import {
  MutationCache,
  QueryCache,
  QueryClient,
  focusManager,
} from '@tanstack/react-query'
import { AppState } from 'react-native'
import { isUnexpected } from '@/lib/errors'
import { notifyUnexpected } from '@/lib/notify-error'

/** Tries after the first; enough for a blip, few enough to fail soon. */
const RETRIES = 2

// One QueryClient for the app. Any failure nobody could have expected becomes
// a notification here, so no screen has to remember to. The API's refusals
// aren't retried: the answer would be the same.
export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: notifyUnexpected }),
  mutationCache: new MutationCache({ onError: notifyUnexpected }),
  defaultOptions: {
    queries: {
      retry: (failures, err) => failures < RETRIES && isUnexpected(err),
    },
  },
})

// React Native has no window focus event, so the app coming to the foreground
// stands in for it: stale queries refetch when the user returns, as they do
// when a browser tab regains focus.
AppState.addEventListener('change', (status) => {
  focusManager.setFocused(status === 'active')
})
