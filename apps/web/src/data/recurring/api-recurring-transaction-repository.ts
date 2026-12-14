import { idempotent, num } from '../api/api-wire'
import { unwrap, unwrapVoid } from '../api/api-error'
import { toTransaction } from '../transactions/api-transactions-repository'
import type { ApiClient } from '../api/api-client'
import type { components } from '../api/schema'
import type {
  IRecurringTransactionRepository,
  RecentlyPostedItem,
} from './IRecurringTransactionRepository'
import type {
  MonthlyNth,
  MonthlyRule,
  RecurringOccurrence,
  RecurringTransaction,
  RecurringTransactionCreate,
  RecurringTransactionUpdate,
} from '@budget/domain/types/recurring.type'

type RecurringResponse = components['schemas']['RecurringTransactionResponse']
type OccurrenceResponse = components['schemas']['RecurringOccurrenceResponse']
type MonthlyRuleDto = components['schemas']['MonthlyRuleDto']
type Weekday = Extract<MonthlyRule, { type: 'nth-weekday' }>['weekday']

// The API always writes the `type` discriminator, but the OpenAPI types mark
// it optional, so the shape decides.
function toMonthlyRule(rule: MonthlyRuleDto | null): MonthlyRule | null {
  if (rule === null) return null
  if ('nth' in rule) {
    return {
      type: 'nth-weekday',
      weekday: num(rule.weekday) as Weekday,
      nth: num(rule.nth) as MonthlyNth,
    }
  }
  return { type: 'day-of-month', day: num(rule.day) }
}

function toRecurringTransaction(row: RecurringResponse): RecurringTransaction {
  return {
    id: row.id,
    householdId: row.householdId,
    createdBy: row.createdBy,
    categoryId: row.categoryId,
    name: row.name,
    amountCents: num(row.amountCents),
    kind: row.kind,
    frequency: row.frequency,
    monthlyRule: toMonthlyRule(row.monthlyRule),
    firstDueDate: row.firstDueDate,
    active: row.active,
    createdAt: row.createdAt,
    deactivatedAt: row.deactivatedAt,
  }
}

function toOccurrence(row: OccurrenceResponse): RecurringOccurrence {
  return {
    id: row.id,
    recurringTransactionId: row.recurringTransactionId,
    occurrenceDate: row.occurrenceDate,
    status: row.status,
    transactionId: row.transactionId,
    createdAt: row.createdAt,
  }
}

function toBody(input: RecurringTransactionUpdate) {
  return {
    categoryId: input.categoryId,
    name: input.name,
    amountCents: input.amountCents,
    kind: input.kind,
    frequency: input.frequency,
    monthlyRule: input.monthlyRule,
    firstDueDate: input.firstDueDate,
  }
}

// IRecurringTransactionRepository against the .NET API (ADR 0010, 0013). The
// server posts due occurrences itself (hourly, and inline after a create or
// edit); the client only manages templates, undoes posts and skips dates.
export class ApiRecurringTransactionRepository implements IRecurringTransactionRepository {
  constructor(private readonly client: ApiClient) {}

  async listAll(householdId: string): Promise<RecurringTransaction[]> {
    const rows = await unwrap(
      this.client.GET('/v1/households/{householdId}/recurring', {
        params: { path: { householdId } },
      }),
    )
    return rows.map(toRecurringTransaction)
  }

  async create(
    input: RecurringTransactionCreate,
  ): Promise<RecurringTransaction> {
    return toRecurringTransaction(
      await unwrap(
        this.client.POST('/v1/households/{householdId}/recurring', {
          params: { path: { householdId: input.householdId } },
          body: toBody(input),
          ...idempotent(),
        }),
      ),
    )
  }

  async update(
    id: string,
    input: RecurringTransactionUpdate,
  ): Promise<RecurringTransaction> {
    return toRecurringTransaction(
      await unwrap(
        this.client.PUT('/v1/recurring/{recurringId}', {
          params: { path: { recurringId: id } },
          body: toBody(input),
        }),
      ),
    )
  }

  async deactivate(id: string): Promise<RecurringTransaction> {
    return toRecurringTransaction(
      await unwrap(
        this.client.POST('/v1/recurring/{recurringId}/deactivate', {
          params: { path: { recurringId: id } },
        }),
      ),
    )
  }

  async delete(id: string): Promise<void> {
    await unwrapVoid(
      this.client.DELETE('/v1/recurring/{recurringId}', {
        params: { path: { recurringId: id } },
      }),
    )
  }

  async hasConfirmedHistory(id: string): Promise<boolean> {
    const result = await unwrap(
      this.client.GET('/v1/recurring/{recurringId}/confirmed-history', {
        params: { path: { recurringId: id } },
      }),
    )
    return result.hasConfirmedHistory
  }

  async undoOccurrence(occurrenceId: string): Promise<RecurringOccurrence> {
    return toOccurrence(
      await unwrap(
        this.client.POST('/v1/recurring/occurrences/{occurrenceId}/undo', {
          params: { path: { occurrenceId } },
        }),
      ),
    )
  }

  async skipUpcoming(
    recurringTransactionId: string,
    occurrenceDate: string,
  ): Promise<RecurringOccurrence> {
    return toOccurrence(
      await unwrap(
        this.client.POST('/v1/recurring/{recurringId}/occurrences/skip', {
          params: { path: { recurringId: recurringTransactionId } },
          body: { occurrenceDate },
        }),
      ),
    )
  }

  async listRecentlyConfirmed(
    householdId: string,
    since: string,
  ): Promise<RecentlyPostedItem[]> {
    const rows = await unwrap(
      this.client.GET(
        '/v1/households/{householdId}/recurring/recently-posted',
        { params: { path: { householdId }, query: { since } } },
      ),
    )
    return rows.map((row) => ({
      occurrence: toOccurrence(row.occurrence),
      recurringTransaction: toRecurringTransaction(row.recurringTransaction),
      transaction: toTransaction(row.transaction),
    }))
  }
}
