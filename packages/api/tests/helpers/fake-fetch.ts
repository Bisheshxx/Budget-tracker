import { vi } from 'vitest'

// A recording stand-in for `fetch`, for the API adapter tests. Each request is
// recorded (method, path, query, headers, parsed JSON body) and answered with
// the next queued reply, so a test asserts exactly what an adapter sent and
// how it reads what came back. No network.

interface RecordedRequest {
  method: string
  url: URL
  path: string
  query: Record<string, string | string[]>
  headers: Headers
  body: unknown
}

type Reply = (request: Request) => Response | Promise<Response>

function queryOf(url: URL): Record<string, string | string[]> {
  const query: Record<string, string | string[]> = {}
  for (const key of new Set(url.searchParams.keys())) {
    const values = url.searchParams.getAll(key)
    query[key] = values.length === 1 ? values[0] : values
  }
  return query
}

function json(status: number, body?: unknown, headers?: HeadersInit) {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
  })
}

function problem(status: number, code: string, detail: string) {
  return new Response(
    JSON.stringify({
      type: 'about:blank',
      title: 'Error',
      status,
      code,
      detail,
    }),
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  )
}

export function createFakeFetch() {
  const requests: RecordedRequest[] = []
  const replies: Reply[] = []

  const fetch = vi.fn(async (input: Request): Promise<Response> => {
    const url = new URL(input.url)
    const text = await input.clone().text()
    requests.push({
      method: input.method,
      url,
      path: url.pathname,
      query: queryOf(url),
      headers: input.headers,
      body: text ? JSON.parse(text) : undefined,
    })
    const reply = replies.shift()
    if (!reply) throw new Error(`Unexpected request: ${input.method} ${url}`)
    return reply(input)
  })

  return {
    fetch,
    requests,
    /** The most recent request. */
    get last(): RecordedRequest {
      const request = requests.at(-1)
      if (!request) throw new Error('No request was sent')
      return request
    },
    /** Answer the next request with JSON (or an empty body). */
    reply(status: number, body?: unknown, headers?: HeadersInit) {
      replies.push(() => json(status, body, headers))
      return this
    },
    /** Answer the next request with a problem+json failure. */
    fail(status: number, code: string, detail = 'It failed.') {
      replies.push(() => problem(status, code, detail))
      return this
    },
    /** Make the next request fail without a response (offline). */
    disconnect() {
      replies.push(() => {
        throw new TypeError('Failed to fetch')
      })
      return this
    },
  }
}
