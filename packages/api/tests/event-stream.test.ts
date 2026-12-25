import { describe, expect, it, vi } from 'vitest'
import { createEventParser, readEventStream } from '#/event-stream.ts'
import type { EventStreamMessage, EventStreamOptions } from '#/platform.ts'

function streamOf(...chunks: Array<string>): Response {
  const encoder = new TextEncoder()
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk))
      controller.close()
    },
  })
  return new Response(body, {
    headers: { 'content-type': 'text/event-stream' },
  })
}

function options(
  overrides: Partial<EventStreamOptions> = {},
): EventStreamOptions & { messages: Array<EventStreamMessage> } {
  const messages: Array<EventStreamMessage> = []
  return {
    messages,
    signal: new AbortController().signal,
    fetch: vi.fn(async () => streamOf()),
    onopen: vi.fn(async () => undefined),
    onmessage: (message) => messages.push(message),
    onclose: vi.fn(),
    onerror: vi.fn(() => 0),
    ...overrides,
  }
}

describe('createEventParser', () => {
  it('splits events, joins data lines and skips comments', () => {
    const seen: Array<EventStreamMessage> = []
    const feed = createEventParser(
      (m) => seen.push(m),
      () => undefined,
    )
    feed(': keep-alive\n\nevent: household.changed\ndata: {"a":\n')
    feed('data: 1}\n\ndata: plain\r\n\r\n')
    expect(seen).toEqual([
      { event: 'household.changed', data: '{"a":\n1}' },
      { event: 'message', data: 'plain' },
    ])
  })

  it('handles a CRLF split across chunks', () => {
    const seen: Array<EventStreamMessage> = []
    const feed = createEventParser(
      (m) => seen.push(m),
      () => undefined,
    )
    feed('data: x\r')
    feed('\n\r')
    feed('\n')
    expect(seen).toEqual([{ event: 'message', data: 'x' }])
  })

  it('reports retry: values', () => {
    const onRetry = vi.fn()
    createEventParser(() => undefined, onRetry)('retry: 2500\n\n')
    expect(onRetry).toHaveBeenCalledWith(2500)
  })
})

describe('readEventStream', () => {
  it('opens with fetch, delivers events, then closes and resolves', async () => {
    const opts = options({
      fetch: vi.fn(async () =>
        streamOf('event: household.changed\ndata: {}\n\n'),
      ),
    })

    await readEventStream('https://api.test/events', opts)

    expect(opts.fetch).toHaveBeenCalledWith(
      'https://api.test/events',
      expect.objectContaining({
        headers: { Accept: 'text/event-stream' },
      }),
    )
    expect(opts.onopen).toHaveBeenCalledOnce()
    expect(opts.messages).toEqual([{ event: 'household.changed', data: '{}' }])
    expect(opts.onclose).toHaveBeenCalledOnce()
  })

  it('retries after an error, waiting the delay onerror returns', async () => {
    const fetch = vi
      .fn<EventStreamOptions['fetch']>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue(streamOf('data: back\n\n'))
    const opts = options({ fetch, onerror: vi.fn(() => 5) })

    await readEventStream('https://api.test/events', opts)

    expect(opts.onerror).toHaveBeenCalledOnce()
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(opts.messages).toEqual([{ event: 'message', data: 'back' }])
  })

  it('reopens when onclose throws', async () => {
    let opened = 0
    const opts = options({
      fetch: vi.fn(async () => streamOf('data: hi\n\n')),
      onclose: () => {
        opened += 1
        if (opened < 2) throw new Error('reopen')
      },
    })

    await readEventStream('https://api.test/events', opts)

    expect(opts.fetch).toHaveBeenCalledTimes(2)
  })

  it('rejects with the error onerror throws', async () => {
    const stop = new Error('stop')
    const opts = options({
      onopen: async () => {
        throw new Error('403')
      },
      onerror: () => {
        throw stop
      },
    })

    await expect(readEventStream('https://api.test/events', opts)).rejects.toBe(
      stop,
    )
  })

  it('resolves when aborted while waiting to retry', async () => {
    const controller = new AbortController()
    const opts = options({
      signal: controller.signal,
      fetch: vi.fn(async () => {
        throw new Error('offline')
      }),
      onerror: () => {
        queueMicrotask(() => controller.abort())
        return 60_000
      },
    })

    await expect(
      readEventStream('https://api.test/events', opts),
    ).resolves.toBeUndefined()
    expect(opts.fetch).toHaveBeenCalledOnce()
  })
})
