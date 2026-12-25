import type { EventStreamMessage, EventStreamOptions } from './platform'

// A Server-Sent Events reader with the contract of
// `@microsoft/fetch-event-source`, built only on fetch and streams, so it runs
// where that library can't (React Native, whose global fetch is `expo/fetch`
// and streams). The mobile app passes it as `Platform.openEventStream`.
//
// The contract, as ApiRealtimeRepository relies on it:
// - each attempt calls `options.fetch(url, …)` then `onopen(response)`;
// - every complete event goes to `onmessage`; the stream ending calls
//   `onclose`, and the returned promise then resolves;
// - anything thrown (by fetch, `onopen`, `onclose` or the read) goes to
//   `onerror`, which returns the delay before the next attempt, or throws to
//   end the stream (the promise rejects with that error);
// - aborting `signal` resolves the promise, at any point.

const DEFAULT_RETRY_MS = 1000

/** Waits `ms`; resolves false instead if `signal` aborts first. */
function sleep(ms: number, signal: AbortSignal): Promise<boolean> {
  return new Promise((resolve) => {
    if (signal.aborted) return resolve(false)
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      resolve(true)
    }, ms)
    const onAbort = () => {
      clearTimeout(timer)
      resolve(false)
    }
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

/**
 * Splits an SSE byte stream into events (WHATWG HTML § 9.2.6). Comments and
 * unknown fields are ignored; `retry:` is reported through `onRetry`.
 */
export function createEventParser(
  onMessage: (message: EventStreamMessage) => void,
  onRetry: (ms: number) => void,
) {
  let buffer = ''
  let event = ''
  let data: Array<string> = []

  const dispatch = () => {
    if (data.length > 0) {
      onMessage({ event: event || 'message', data: data.join('\n') })
    }
    event = ''
    data = []
  }

  const line = (text: string) => {
    if (text === '') return dispatch()
    if (text.startsWith(':')) return
    const colon = text.indexOf(':')
    const field = colon === -1 ? text : text.slice(0, colon)
    let value = colon === -1 ? '' : text.slice(colon + 1)
    if (value.startsWith(' ')) value = value.slice(1)
    if (field === 'event') event = value
    else if (field === 'data') data.push(value)
    else if (field === 'retry' && /^\d+$/.test(value)) onRetry(Number(value))
  }

  return (chunk: string) => {
    buffer += chunk
    // Lines end in \r\n, \n or \r; keep a trailing partial line (and a lone
    // \r that may be the first half of \r\n) for the next chunk.
    let match: RegExpExecArray | null
    const eol = /\r\n|\n|\r(?!$)/g
    let start = 0
    while ((match = eol.exec(buffer))) {
      line(buffer.slice(start, match.index))
      start = match.index + match[0].length
    }
    buffer = buffer.slice(start)
  }
}

/** Feeds one response body to the parser until the server ends it. */
async function readBody(
  response: Response,
  onMessage: EventStreamOptions['onmessage'],
  onRetry: (ms: number) => void,
): Promise<void> {
  // Typed non-null by the DOM lib, but a native fetch may give none.
  const body = response.body as ReadableStream<Uint8Array> | null
  if (!body) throw new Error('The event stream has no body')
  const reader = body.getReader()
  const decoder = new TextDecoder()
  const feed = createEventParser(onMessage, onRetry)
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return
    feed(decoder.decode(value, { stream: true }))
  }
}

export async function readEventStream(
  url: string,
  options: EventStreamOptions,
): Promise<void> {
  const { signal } = options
  let retryMs = DEFAULT_RETRY_MS
  const isAborted = () => signal.aborted

  while (!isAborted()) {
    try {
      const response = await options.fetch(url, {
        signal,
        headers: { Accept: 'text/event-stream' },
      })
      await options.onopen(response)
      await readBody(response, options.onmessage, (ms) => {
        retryMs = ms
      })
      options.onclose()
      return
    } catch (err) {
      // Aborting rejects the pending fetch or read: that is a stop, not an
      // error. (A function, because TS narrows `signal.aborted` to false.)
      if (isAborted()) return
      // Throws to end the stream: the caller's promise rejects with it.
      const delay = options.onerror(err) ?? retryMs
      if (!(await sleep(delay, signal))) return
    }
  }
}
