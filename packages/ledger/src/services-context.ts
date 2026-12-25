import { createContext, createElement, useContext } from 'react'
import type { ReactNode } from 'react'
import type { Services } from './services'

const ServicesContext = createContext<Services | null>(null)

/**
 * Provides the app's services (built by `createServices` in the app's
 * composition root) to every ledger hook below it. Tests pass fakes here
 * instead of mocking modules.
 */
export function ServicesProvider({
  services,
  children,
}: {
  services: Services
  children: ReactNode
}) {
  return createElement(ServicesContext.Provider, { value: services }, children)
}

/** The services from the nearest <ServicesProvider>. */
export function useServices(): Services {
  const services = useContext(ServicesContext)
  if (!services) {
    throw new Error('useServices must be used inside a <ServicesProvider>')
  }
  return services
}
