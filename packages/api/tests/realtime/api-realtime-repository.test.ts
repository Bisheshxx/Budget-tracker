// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchEventSource } from '@microsoft/fetch-event-source'
import { API, createTestApi, tokens } from '../helpers/api.ts'
import { ApiRealtimeRepository } from '#/realtime/api-realtime-repository.ts'
import type { HouseholdChange } from '@budget/domain/types/realtime.type'

const encoder = new TextEncoder()

interface Stream {
  response: Response
  push: (event: string, data: unknown) => void
  end: () => void
}

function eventStream(): Stream {
  let controller!: ReadableStreamDefaultController<Uint8Array>
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      controller = c
    },
  })
  return {
    response: new Response(body, {
      headers: { 'Content-Type': 'text/event-stream' },
    }),
    push(event, data) {
      controller.enqueue(
        encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
      )
    },
    end() {
      controller.close()
    },
  }
}

let api: ReturnType<typeof createTestApi>
let send: ReturnType<typeof vi.fn<typeof fetch>>
let repo: ApiRealtimeRepository
let stop: (() => void) | undefined

function authOf(call: number): string | null {
  const init = send.mock.calls[call][1]
  return new Headers(init?.headers).get('Authorization')
}

beforeEach(() => {
  localStorage.clear()
  api = createTestApi()
  send = vi.fn<typeof fetch>()
  repo = new ApiRealtimeRepository(api.session, API, fetchEventSource, send)
})

afterEach(() => {
  stop?.()
  stop = undefined
  api.session.clear()
  vi.useRealTimers()
})

describe('ApiRealtimeRepository', () => {
  it('opens the household stream with the bearer token and passes on changes', async () => {
    api.signIn()
    const stream = eventStream()
    send.mockResolvedValueOnce(stream.response)
    const changes: HouseholdChange[] = []

    stop = repo.subscribe('house-1', (c) => changes.push(c))
    await vi.waitFor(() => expect(send).toHaveBeenCalledOnce())

    expect(String(send.mock.calls[0][0])).toBe(
      `${API}/v1/households/house-1/events`,
    )
    expect(authOf(0)).toBe('Bearer access-1')

    stream.push('ready', {})
    stream.push('heartbeat', {})
    stream.push('household.changed', {
      householdId: 'house-1',
      resources: ['transactions', 'something-new', 'recurring'],
    })
    stream.push('household.changed', {
      householdId: 'other-house',
      resources: ['categories'],
    })

    await vi.waitFor(() => expect(changes).toHaveLength(1))
    expect(changes[0]).toEqual({
      householdId: 'house-1',
      resources: ['transactions', 'recurring'],
    })
  })

  it('does not connect while signed out', async () => {
    stop = repo.subscribe('house-1', vi.fn())
    await new Promise((r) => setTimeout(r, 20))

    expect(send).not.toHaveBeenCalled()
  })

  it('gives up when the household refuses the stream', async () => {
    api.signIn()
    send.mockResolvedValue(new Response(null, { status: 403 }))

    stop = repo.subscribe('house-1', vi.fn())
    await vi.waitFor(() => expect(send).toHaveBeenCalledOnce())
    await new Promise((r) => setTimeout(r, 1200))

    expect(send).toHaveBeenCalledOnce()
  })

  it('reopens the stream when the server closes it', async () => {
    api.signIn()
    const first = eventStream()
    send
      .mockResolvedValueOnce(first.response)
      .mockResolvedValueOnce(eventStream().response)

    stop = repo.subscribe('house-1', vi.fn())
    await vi.waitFor(() => expect(send).toHaveBeenCalledOnce())
    first.end()

    await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(2))
  })

  it('reopens with the new token after a refresh', async () => {
    api.signIn()
    send
      .mockResolvedValueOnce(eventStream().response)
      .mockResolvedValueOnce(eventStream().response)

    stop = repo.subscribe('house-1', vi.fn())
    await vi.waitFor(() => expect(send).toHaveBeenCalledOnce())
    api.session.start(tokens(2))

    await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(2))
    expect(authOf(1)).toBe('Bearer access-2')
  })

  it('stops listening when unsubscribed', async () => {
    api.signIn()
    send.mockResolvedValue(eventStream().response)

    const unsubscribe = repo.subscribe('house-1', vi.fn())
    await vi.waitFor(() => expect(send).toHaveBeenCalledOnce())
    unsubscribe()
    api.session.start(tokens(2))
    await new Promise((r) => setTimeout(r, 20))

    expect(send).toHaveBeenCalledOnce()
    expect(send.mock.calls[0][1]?.signal?.aborted).toBe(true)
  })
})
