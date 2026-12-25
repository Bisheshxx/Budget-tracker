import { afterEach, describe, expect, it, vi } from 'vitest'

const { notifyError } = vi.hoisted(() => ({ notifyError: vi.fn() }))
vi.mock('#/lib/errors', () => ({ notifyError }))

const { getContext } =
  await import('#/integrations/tanstack-query/root-provider.tsx')

function failingMutation(meta?: { showsOwnErrors?: boolean }) {
  const { queryClient } = getContext()
  return queryClient
    .getMutationCache()
    .build(queryClient, {
      mutationFn: () => Promise.reject(new Error('boom')),
      meta,
    })
    .execute(undefined)
    .catch(() => {})
}

afterEach(() => vi.clearAllMocks())

describe('global mutation error toast', () => {
  it('toasts a failed mutation', async () => {
    await failingMutation()
    expect(notifyError).toHaveBeenCalledWith(new Error('boom'))
  })

  it('stays quiet for a mutation whose screen shows its own errors', async () => {
    await failingMutation({ showsOwnErrors: true })
    expect(notifyError).not.toHaveBeenCalled()
  })
})
