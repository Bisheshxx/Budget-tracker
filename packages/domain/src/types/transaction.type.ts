// Domain types for transactions — read by recurring (quick-add) and reports
// (comparison/category spend) as well as the transactions feature itself, so
// they live in shared. The persistence port lives in
// @budget/api/transactions/ITransactionRepository. See docs/adr/0004 and docs/adr/0009.

export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string
  /** The Household (ledger) the entry is filed in. Never changes. */
  householdId: string
  /** Null = Uncategorized. */
  categoryId: string | null
  type: TransactionType
  /** Stored as integer cents. */
  amountCents: number
  note: string | null
  /** SQL date as 'YYYY-MM-DD'. */
  transactionDate: string
  createdAt: string
  /**
   * Profile id of whoever added it (decided by the backend, never sent by the
   * client). Null for an entry auto-posted by a Recurring Transaction.
   */
  createdBy: string | null
  /** Profile id of whoever last edited it (server-stamped); null if never edited. */
  updatedBy: string | null
  /** UTC moment of the last edit (server-stamped); null if never edited. */
  updatedAt: string | null
  /**
   * Optimistic-concurrency version, bumped by the server on every edit. Send it
   * back in `TransactionUpdate.version`; a stale one fails with `conflict`.
   */
  version: number
  /** The Recurring Transaction that auto-posted it; null for ordinary entries. */
  recurringTransactionId: string | null
  /**
   * For an auto-posted entry, the profile id of whoever owns the Recurring
   * Transaction that posted it. Null for ordinary entries, when that template
   * has since been deleted, or where the read does not look it up.
   */
  recurringOwnerId: string | null
}

// Expense spend for one category within a Period (the spend-by-category
// breakdown). `categoryId` null = Uncategorized. Income is excluded — this
// answers "where did my money go".
export interface CategorySpend {
  categoryId: string | null
  amountCents: number
}

// The current Period's Cashflow at a glance: totals plus the expense breakdown.
// All amounts are integer cents (see #/lib/money). Net = income − expenses.
export interface PeriodSummary {
  incomeCents: number
  expensesCents: number
  netCents: number
  /** Expense spend per category, most-spent first. */
  byCategory: CategorySpend[]
}

/** Narrows a transaction list; a filter left out matches everything. */
export interface TransactionFilters {
  type?: TransactionType
  /** One category's entries; null for those without one. */
  categoryId?: string | null
  /** Part of the note or the category's name, in any letter case. */
  search?: string
}

// Params for one page of transactions. `from`/`to` are an optional half-open
// date window [from, to) on transactionDate (same shape as listInRange); omit
// both to page across the whole ledger. Omit `cursor` for the first page; pass
// the previous page's opaque `nextCursor` to continue, with the same filters.
export interface TransactionPageParams extends TransactionFilters {
  from?: string
  to?: string
  limit: number
  cursor?: string
}

// The fields a create writes. Money is in cents. The id, author and timestamps
// are server-assigned (the author comes from the token, never from here). Only
// the server links a transaction to a Recurring Transaction (ADR 0010).
export interface TransactionCreate {
  /** The Household (ledger) the transaction is filed in. */
  householdId: string
  categoryId: string | null
  type: TransactionType
  amountCents: number
  note: string | null
  transactionDate: string
}

/** The row an edit applies to: its id and the version it was read at. */
export type TransactionTarget = Pick<Transaction, 'id' | 'version'>

// The editable fields an update writes. The id targets the row (passed
// separately); the Household never changes. `version` is the one the row was
// read at — a stale version fails with `conflict` instead of overwriting.
export interface TransactionUpdate {
  categoryId: string | null
  type: TransactionType
  amountCents: number
  note: string | null
  transactionDate: string
  version: number
}
