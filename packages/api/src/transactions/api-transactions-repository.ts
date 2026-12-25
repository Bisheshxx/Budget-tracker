import { num } from '../api/api-wire'
import { unwrap, unwrapVoid } from '../api/api-error'
import type { ApiClient } from '../api/api-client'
import type { components } from '../api/schema'
import type { ITransactionRepository } from './ITransactionRepository'
import type {
  Transaction,
  TransactionCreate,
  TransactionPageParams,
  TransactionUpdate,
} from '@budget/domain/types/transaction.type'
import type { Page } from '@budget/domain/types/page.type'

type TransactionResponse = components['schemas']['TransactionResponse']

/** Wire → domain. Also used for the transactions inside recurring responses. */
export function toTransaction(row: TransactionResponse): Transaction {
  return {
    id: row.id,
    householdId: row.householdId,
    categoryId: row.categoryId,
    type: row.type,
    amountCents: num(row.amountCents),
    note: row.note,
    transactionDate: row.transactionDate,
    createdAt: row.createdAt,
    createdBy: row.createdBy,
    updatedBy: row.updatedBy,
    updatedAt: row.updatedAt,
    version: num(row.version),
    recurringTransactionId: row.recurringTransactionId,
    recurringOwnerId: row.recurringOwnerId,
  }
}

// ITransactionRepository against the .NET API (ADR 0013). Authors and
// versions are stamped by the server; an update with a stale `version` fails
// with `conflict` (reason `transaction.stale-version`).
export class ApiTransactionRepository implements ITransactionRepository {
  constructor(private readonly client: ApiClient) {}

  async listPage(
    householdId: string,
    { search, categoryId, ...query }: TransactionPageParams,
  ): Promise<Page<Transaction>> {
    const page = await unwrap(
      this.client.GET('/v1/households/{householdId}/transactions', {
        params: {
          path: { householdId },
          query: {
            ...query,
            q: search,
            categoryId: categoryId ?? undefined,
            uncategorized: categoryId === null ? true : undefined,
          },
        },
      }),
    )
    return {
      items: page.items.map(toTransaction),
      nextCursor: page.nextCursor,
    }
  }

  async listInRange(
    householdId: string,
    startInclusive: string,
    endExclusive: string,
  ): Promise<Transaction[]> {
    const rows = await unwrap(
      this.client.GET('/v1/households/{householdId}/transactions/range', {
        params: {
          path: { householdId },
          query: { start: startInclusive, end: endExclusive },
        },
      }),
    )
    return rows.map(toTransaction)
  }

  async create({
    householdId,
    ...fields
  }: TransactionCreate): Promise<Transaction> {
    return toTransaction(
      await unwrap(
        this.client.POST('/v1/households/{householdId}/transactions', {
          params: { path: { householdId } },
          body: fields,
          ...this.client.idempotent(),
        }),
      ),
    )
  }

  async update(id: string, input: TransactionUpdate): Promise<Transaction> {
    return toTransaction(
      await unwrap(
        this.client.PUT('/v1/transactions/{transactionId}', {
          params: { path: { transactionId: id } },
          body: input,
        }),
      ),
    )
  }

  async delete(id: string): Promise<void> {
    await unwrapVoid(
      this.client.DELETE('/v1/transactions/{transactionId}', {
        params: { path: { transactionId: id } },
      }),
    )
  }
}
