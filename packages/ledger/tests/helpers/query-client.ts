import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement } from 'react'
import { withServices } from './services.ts'
import type { ReactNode } from 'react'
import type { FakeServices } from './services.ts'

// A fresh QueryClient (retries off, so failures surface fast) plus the wrapper
// that provides it and the given fake services — for hook tests that need to
// seed or inspect the cache. See docs/adr/0016.
export function createQueryHarness(services: FakeServices = {}) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const ServicesWrapper = withServices(services)
  function wrapper({ children }: { children: ReactNode }) {
    return createElement(ServicesWrapper, {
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

/**
 * A wrapper that gives every render its own fresh QueryClient (retries off)
 * under the given fake services, so no cache is shared between tests.
 */
export function freshQueryWrapper(services: FakeServices = {}) {
  return function wrapper({ children }: { children: ReactNode }) {
    return createQueryHarness(services).wrapper({ children })
  }
}
