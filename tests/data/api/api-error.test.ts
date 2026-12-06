import { describe, expect, it } from 'vitest'
import { DataError } from '#/data/data-error.ts'
import {
  networkError,
  problemToDataError,
  unwrap,
  unwrapVoid,
} from '#/data/api/api-error.ts'

function result(status: number, data?: unknown, error?: unknown) {
  return Promise.resolve({
    data,
    error,
    response: new Response(null, { status }),
  })
}

describe('problemToDataError', () => {
  it.each([
    [400, 'invalid'],
    [401, 'unauthenticated'],
    [403, 'forbidden'],
    [404, 'not-found'],
    [409, 'conflict'],
    [422, 'invalid'],
    [429, 'rate-limited'],
    [500, 'unknown'],
    [503, 'unknown'],
  ])('maps HTTP %i to %s', (status, code) => {
    expect(problemToDataError(status, {}).code).toBe(code)
  })

  it("keeps the dotted code as `reason` and shows the problem's detail", () => {
    const err = problemToDataError(409, {
      title: 'Conflict',
      code: 'transaction.stale-version',
      detail: 'Someone else changed this entry. Reload and try again.',
    })
    expect(err).toBeInstanceOf(DataError)
    expect(err).toMatchObject({
      code: 'conflict',
      reason: 'transaction.stale-version',
      message: 'Someone else changed this entry. Reload and try again.',
    })
  })

  it('falls back to the title, then to generic copy for the status', () => {
    expect(problemToDataError(403, { title: 'Forbidden' }).message).toBe(
      'Forbidden',
    )
    const bare = problemToDataError(429, 'not json')
    expect(bare.message).toMatch(/too many attempts/i)
    expect(bare.reason).toBeUndefined()
  })
})

describe('networkError', () => {
  it('reports a request with no response as `network`', () => {
    const err = networkError(new TypeError('Failed to fetch'))
    expect(err.code).toBe('network')
    expect(err.cause).toBeInstanceOf(TypeError)
  })

  it('passes an existing DataError through unchanged', () => {
    const original = new DataError('unauthenticated', 'Signed out')
    expect(networkError(original)).toBe(original)
  })
})

describe('unwrap', () => {
  it('returns the body of a successful call', async () => {
    await expect(unwrap(result(200, { id: 'x' }))).resolves.toEqual({ id: 'x' })
  })

  it('throws the mapped DataError for a failed call', async () => {
    await expect(
      unwrap(
        result(404, undefined, { code: 'category.not-found', detail: 'Gone.' }),
      ),
    ).rejects.toMatchObject({
      name: 'DataError',
      code: 'not-found',
      reason: 'category.not-found',
      message: 'Gone.',
    })
  })

  it('throws `network` when the request itself fails', async () => {
    await expect(
      unwrap(Promise.reject(new TypeError('Failed to fetch'))),
    ).rejects.toMatchObject({ code: 'network' })
  })

  it('treats an empty success body as `unknown` where one was expected', async () => {
    await expect(unwrap(result(204))).rejects.toMatchObject({ code: 'unknown' })
  })

  it('unwrapVoid accepts a 204', async () => {
    await expect(unwrapVoid(result(204))).resolves.toBeUndefined()
  })
})
