import { createElement } from 'react'
import { ServicesProvider } from '@budget/ledger/services-context'
import { webPreferences } from '#/platform/web-preferences.ts'
import type { ReactNode } from 'react'
import type { Services } from '@budget/ledger/services'

/** Fakes for the services a test touches; the rest are left out. */
export type FakeServices = { [K in keyof Services]?: Partial<Services[K]> }

/**
 * A wrapper that provides `fakes` as the app's services, so a component or
 * hook under test takes them from useServices() — no module mocks. Device
 * preferences default to the real (jsdom) localStorage ones. See
 * docs/adr/0016.
 */
export function withServices(fakes: FakeServices = {}) {
  return function ServicesWrapper({ children }: { children: ReactNode }) {
    return createElement(ServicesProvider, {
      services: { preferences: webPreferences, ...fakes } as Services,
      children,
    })
  }
}
