import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement } from 'react'
import { ServicesProvider } from '@budget/ledger/services-context'
import type { ReactNode } from 'react'
import type { Services } from '@budget/ledger/services'

/** Fakes for the services a test touches; the rest are left out. */
export type FakeServices = { [K in keyof Services]?: Partial<Services[K]> }

// A fresh QueryClient (retries off, so failures surface fast) plus the wrapper
// that provides it and the given fake services — for hook tests that need to
// seed or inspect the cache. See docs/adr/0016.
export function createQueryHarness(services: FakeServices = {}) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  function wrapper({ children }: { children: ReactNode }) {
    return createElement(ServicesProvider, {
      services: services as Services,
      children: createElement(QueryClientProvider, { client }, children),
    })
  }
  /** Seed `keys` with placeholder data so an invalidation is observable. */
  function seed(...keys: readonly (readonly unknown[])[]) {
    for (const key of keys) client.setQueryData(key, [])
  }
  function isStale(key: readonly unknown[]) {
    return client.getQueryState(key)?.isInvalidated === true
  }
  return { client, wrapper, seed, isStale }
}
