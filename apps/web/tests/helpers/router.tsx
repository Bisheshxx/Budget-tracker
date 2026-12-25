import { vi } from 'vitest'
import type { ReactNode } from 'react'

// A stand-in for @tanstack/react-router in component tests: `Link` renders a
// plain anchor and `useNavigate` returns the shared `navigate` spy.
//
//   vi.mock('@tanstack/react-router', async () =>
//     (await import('../../../helpers/router.tsx')).routerMock)

export const navigate = vi.fn(async () => {})

const useNavigate = () => navigate

function Link({
  to,
  children,
  ...rest
}: {
  to: string
  children?: ReactNode
  className?: string
}) {
  return (
    <a href={to} {...rest}>
      {children}
    </a>
  )
}

// Loaded through vi.mock's dynamic import, which fallow can't follow.
// fallow-ignore-next-line unused-export
export const routerMock = { Link, useNavigate }
