import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { notifyError } from '#/lib/errors'

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      /**
       * The screen shows this mutation's errors itself (a form or card
       * message), so the global toast would only repeat them.
       */
      showsOwnErrors?: boolean
    }
  }
}

export function getContext() {
  // Cache-level onError is the global net for query/mutation failures: any
  // useQuery/useMutation that doesn't handle its own error surfaces a toast
  // here. notifyError no-ops on the server (this runs during SSR too).
  const queryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => notifyError(error),
    }),
    mutationCache: new MutationCache({
      onError: (error, _vars, _context, mutation) => {
        if (mutation.meta?.showsOwnErrors) return
        notifyError(error)
      },
    }),
  })

  return {
    queryClient,
  }
}
export default function TanstackQueryProvider() {}
