import type {
  Transaction,
  TransactionCreate,
  TransactionPageParams,
  TransactionUpdate,
} from '@budget/domain/types/transaction.type'
import type { Page } from '@budget/domain/types/page.type'

export interface ITransactionRepository {
  /**
   * One page, newest-first by (transactionDate, id): at most `params.limit`
   * rows within the optional half-open [from, to) window that match the
   * optional `type`, `categoryId` and `search` filters. Pass the returned
   * `nextCursor` as `params.cursor` for the next page; null means this was the
   * last. Powers the Dashboard's infinite-scroll list.
   */
  listPage: (
    householdId: string,
    params: TransactionPageParams,
  ) => Promise<Page<Transaction>>
  /**
   * All of the Household's transactions whose `transactionDate` falls in the
   * half-open range [startInclusive, endExclusive) — the Period query that
   * feeds the Cashflow summary.
   */
  listInRange: (
    householdId: string,
    startInclusive: string,
    endExclusive: string,
  ) => Promise<Transaction[]>
  create: (input: TransactionCreate) => Promise<Transaction>
  /**
   * Update an existing transaction's editable fields; returns the saved row
   * with its new `version`. A stale `input.version` fails with `conflict`.
   */
  update: (id: string, input: TransactionUpdate) => Promise<Transaction>
  /** Delete a transaction by id. The backend checks the caller may delete it. */
  delete: (id: string) => Promise<void>
}
