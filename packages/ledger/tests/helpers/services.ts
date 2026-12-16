import { createElement } from 'react'
import { ServicesProvider } from '#/services-context.ts'
import { memoryPreferences } from '#/preferences.ts'
import type { ReactNode } from 'react'
import type { Services } from '#/services.ts'

/** Fakes for the services a test touches; the rest are left out. */
export type FakeServices = { [K in keyof Services]?: Partial<Services[K]> }

/**
 * A wrapper that provides `fakes` as the app's services, so a hook under test
 * takes them from useServices() — no module mocks. Device preferences default
 * to fresh in-memory ones.
 */
export function withServices(fakes: FakeServices = {}) {
  return function ServicesWrapper({ children }: { children: ReactNode }) {
    return createElement(ServicesProvider, {
      services: { preferences: memoryPreferences(), ...fakes } as Services,
      children,
    })
  }
}
