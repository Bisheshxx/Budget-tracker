import { parseOrThrow } from '@budget/domain/utils/validation.util'
import { quickAddSchema } from '@budget/domain/schemas/transaction.schema'
import { rollup } from '@budget/domain/utils/summary.util'
import { toCents } from '@budget/domain/lib/money'
import type { QuickAddInput } from '@budget/domain/schemas/transaction.schema'
import type {
  PeriodSummary,
  Transaction,
  TransactionPageParams,
  TransactionTarget,
} from '@budget/domain/types/transaction.type'
import type { PeriodRange } from '@budget/domain/lib/period'
import type { LedgerScope } from '@budget/domain/types/household.type'
import type { Page } from '@budget/domain/types/page.type'
import type { ITransactionRepository } from '@budget/api/transactions/ITransactionRepository'

// Thin service over the transaction repository. Holds the app-level rules for
// adding/listing transactions (validation + cents conversion) so UI stays
// declarative. Inject a fake ITransactionRepository in tests. See ADR 0001.
export class TransactionService {
  constructor(private readonly repo: ITransactionRepository) {}

  // One page for the Dashboard's infinite-scroll list. Pure passthrough — the
  // date window and cursor are the repository's; the hook chains pages through
  // each page's opaque nextCursor (see useTransactionsInfinite).
  listPage(
    householdId: string,
    params: TransactionPageParams,
  ): Promise<Page<Transaction>> {
    return this.repo.listPage(householdId, params)
  }

  // Whether the Household has any entry dated before a day.
  async hasEntriesBefore(householdId: string, date: string): Promise<boolean> {
    const page = await this.repo.listPage(householdId, { to: date, limit: 1 })
    return page.items.length > 0
  }

  // Cashflow summary for a resolved Period range: total income, total expenses,
  // net (income − expenses), and the expense spend-by-category breakdown. The
  // caller resolves the range via the pure Period helpers (@budget/domain/lib/period);
  // keeping the date math out of here makes both sides independently testable.
  // All arithmetic is on integer cents.
  async getPeriodSummary(
    householdId: string,
    range: PeriodRange,
  ): Promise<PeriodSummary> {
    const transactions = await this.repo.listInRange(
      householdId,
      range.start,
      range.end,
    )

    // Shared with the Reports comparison so the Dashboard and Reports never drift
    // in how they total a Period. PeriodSummary is structurally PeriodRollup.
    return rollup(transactions)
  }

  // What was spent on each day of a range, in cents. A day with no spending is
  // left out.
  async getDailySpending(
    householdId: string,
    range: PeriodRange,
  ): Promise<Record<string, number>> {
    const transactions = await this.repo.listInRange(
      householdId,
      range.start,
      range.end,
    )
    const spent: Partial<Record<string, number>> = {}
    for (const tx of transactions) {
      if (tx.type !== 'expense') continue
      spent[tx.transactionDate] =
        (spent[tx.transactionDate] ?? 0) + tx.amountCents
    }
    return spent as Record<string, number>
  }

  // Validates via the shared schema (the backstop, not just the UI), converts the
  // display-unit amount to integer cents, and persists. An empty categoryId means
  // Uncategorized (stored as null).
  async create(scope: LedgerScope, input: QuickAddInput): Promise<Transaction> {
    const v = parseOrThrow(quickAddSchema, input)

    return this.repo.create({
      householdId: scope.householdId,
      categoryId: v.categoryId ?? null,
      type: v.type,
      amountCents: toCents(v.amount),
      note: v.note,
      transactionDate: v.transactionDate,
    })
  }

  // Edit an existing transaction. Re-validates through the same schema as create
  // (so a non-positive amount can never be saved) and converts to integer cents.
  // `target` is the row as it was read; its version guards against overwriting
  // someone else's newer edit. Its Household, author and createdAt are immutable.
  async update(
    target: TransactionTarget,
    input: QuickAddInput,
  ): Promise<Transaction> {
    const v = parseOrThrow(quickAddSchema, input)

    return this.repo.update(target.id, {
      categoryId: v.categoryId ?? null,
      type: v.type,
      amountCents: toCents(v.amount),
      note: v.note,
      transactionDate: v.transactionDate,
      version: target.version,
    })
  }

  // Delete a transaction by id. The backend checks the caller may delete it.
  delete(id: string): Promise<void> {
    return this.repo.delete(id)
  }
}
