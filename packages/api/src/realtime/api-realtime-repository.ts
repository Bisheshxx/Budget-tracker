import type { ApiSession } from '../api/api-session'
import type { EventStreamMessage, Platform } from '../platform'
import type { IRealtimeRepository } from './IRealtimeRepository'
import type {
  HouseholdChange,
  HouseholdResource,
} from '@budget/domain/types/realtime.type'

// IRealtimeRepository over the API's Server-Sent Events stream
// (`GET /v1/households/{id}/events`, ADR 0013). The browser's EventSource
// can't send an Authorization header and there are no cookies, so the stream
// is read with fetch and the bearer token, through Platform.openEventStream
// (`@microsoft/fetch-event-source` on the web).
//
// The API checks the token only when the stream opens, so every new access
// token reopens it. Drops reconnect with backoff; a refusal that retrying
// can't fix (not a member, signed out) stops it.

const RESOURCES: ReadonlySet<string> = new Set<HouseholdResource>([
  'transactions',
  'categories',
  'recurring',
  'members',
  'settings',
])
const MAX_BACKOFF_MS = 30_000

/** Ends the subscription: retrying can't help. */
class StopStream extends Error {}
/** Reopens the stream (after a server close or a refreshed token). */
class ReopenStream extends Error {}

function toChange(message: EventStreamMessage): HouseholdChange | null {
  if (message.event !== 'household.changed') return null
  try {
    const data: unknown = JSON.parse(message.data)
    if (typeof data !== 'object' || data === null) return null
    const { householdId, resources } = data as Record<string, unknown>
    if (typeof householdId !== 'string' || !Array.isArray(resources)) {
      return null
    }
    return {
      householdId,
      resources: resources.filter((r): r is HouseholdResource =>
        RESOURCES.has(r),
      ),
    }
  } catch {
    return null
  }
}

export class ApiRealtimeRepository implements IRealtimeRepository {
  private readonly send: typeof fetch

  constructor(
    private readonly session: ApiSession,
    private readonly baseUrl: string,
    private readonly openEventStream: Platform['openEventStream'],
    // Defaults to the global fetch, looked up per call (tests stub it).
    send?: typeof fetch,
  ) {
    this.send = send ?? ((input, init) => globalThis.fetch(input, init))
  }

  subscribe(
    householdId: string,
    onChange: (change: HouseholdChange) => void,
  ): () => void {
    const url = `${this.baseUrl}/v1/households/${encodeURIComponent(householdId)}/events`
    let controller: AbortController | null = null
    let failures = 0

    const open = () => {
      controller?.abort()
      controller = new AbortController()
      let token: string | null = null

      this.openEventStream(url, {
        signal: controller.signal,
        fetch: async (input, init) => {
          token = await this.session.bearer()
          if (!token) throw new StopStream('Signed out')
          const headers = new Headers(init?.headers)
          headers.set('Authorization', `Bearer ${token}`)
          return this.send(input, { ...init, headers })
        },
        onopen: async (response) => {
          const type = response.headers.get('content-type') ?? ''
          if (response.ok && type.startsWith('text/event-stream')) {
            failures = 0
            return
          }
          if (response.status === 401 && token) {
            if (await this.session.renewAfter(token)) throw new ReopenStream()
          }
          // 403 (not a member), 404, or a session that is over.
          throw new StopStream(`Realtime refused: ${response.status}`)
        },
        onmessage: (message) => {
          const change = toChange(message)
          if (change?.householdId === householdId) onChange(change)
        },
        // The server ended the stream (e.g. a deploy): open it again.
        onclose: () => {
          throw new ReopenStream()
        },
        onerror: (err: unknown) => {
          if (err instanceof StopStream) throw err
          if (err instanceof ReopenStream) return 0
          failures += 1
          return Math.min(MAX_BACKOFF_MS, 1000 * 2 ** (failures - 1))
        },
      }).catch(() => {
        // Stopped on purpose; a new token (sign-in) opens it again.
      })
    }

    open()
    const stopListening = this.session.onTokenChange(open)
    return () => {
      stopListening()
      controller?.abort()
    }
  }
}
