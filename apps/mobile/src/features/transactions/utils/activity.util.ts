import {
  formatDayLabel,
  groupByDay,
} from '@budget/ledger/transactions/group-by-day.util'
import type { Category } from '@budget/domain/types/category.type'
import type {
  PeriodSummary,
  Transaction,
  TransactionFilters,
  TransactionType,
} from '@budget/domain/types/transaction.type'

// The decisions behind the Activity screen, kept out of the components so
// they're tested on their own.

/** The Period's totals, zero until the summary has loaded. */
export function periodTotals(summary: PeriodSummary | null) {
  return {
    netCents: summary?.netCents ?? 0,
    incomeCents: summary?.incomeCents ?? 0,
    expensesCents: summary?.expensesCents ?? 0,
  }
}

/** One day section of the list: its label, net, and entries. */
export function toDaySections(transactions: Transaction[], today: string) {
  return groupByDay(transactions).map((day) => ({
    key: day.date,
    title: formatDayLabel(day.date, today),
    netCents: day.netCents,
    data: day.transactions,
  }))
}

/**
 * How a row reads: the note as the title with the category under it, or the
 * category alone; income signed and green, spending as a plain negative.
 */
export function rowDisplay(
  transaction: Transaction,
  category: Category | null,
  author: string | null = null,
) {
  const categoryName = category?.name ?? 'Uncategorized'
  const income = transaction.type === 'income'
  return {
    title: transaction.note || categoryName,
    subtitle: joinParts([
      transaction.note ? categoryName : null,
      entryOrigin(transaction, author),
    ]),
    cents: income ? transaction.amountCents : -transaction.amountCents,
    tone: income ? ('income' as const) : ('neutral' as const),
    signed: income,
  }
}

/** Who added it in a group; "Recurring" for one the server posted. */
function entryOrigin(transaction: Transaction, author: string | null) {
  if (author) return author
  return transaction.createdBy === null ? 'Recurring' : null
}

function joinParts(parts: (string | null)[]): string | null {
  return parts.filter(Boolean).join(' · ') || null
}

/** The biggest spending categories, each with its share of all spending. */
export function topSpending(summary: PeriodSummary | null, count: number) {
  if (!summary || summary.expensesCents === 0) return []
  return summary.byCategory.slice(0, count).map((spend) => ({
    ...spend,
    share: spend.amountCents / summary.expensesCents,
  }))
}

/** What the filter control offers: every entry, or one type. */
export const TYPE_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'expense', label: 'Spent' },
  { value: 'income', label: 'Income' },
] as const satisfies readonly {
  value: TransactionType | 'all'
  label: string
}[]

export type TypeFilter = (typeof TYPE_FILTERS)[number]['value']

/** The control's choices as list filters; "All" and blank text filter nothing. */
export function toFilters(
  type: TypeFilter,
  search: string,
): TransactionFilters {
  return {
    type: type === 'all' ? undefined : type,
    search: search.trim() || undefined,
  }
}

/** The line shown when the list is empty. */
export function emptyMessage(state: {
  loading: boolean
  isError: boolean
  filters?: TransactionFilters
}) {
  if (state.loading) return 'Loading…'
  if (state.isError) return "Couldn't load your activity. Pull to try again."
  if (state.filters?.search) {
    return `Nothing matches “${state.filters.search}” this period.`
  }
  if (state.filters?.type === 'income') return 'No income this period.'
  if (state.filters?.type === 'expense') return 'No spending this period.'
  return 'Nothing yet this period.'
}

/** What the end of the list shows: a page loading, the end, or nothing. */
export function listFooter(state: {
  count: number
  hasNextPage: boolean
  isFetchingNextPage: boolean
}): 'loading' | 'end' | null {
  if (state.isFetchingNextPage) return 'loading'
  if (state.count > 0 && !state.hasNextPage) return 'end'
  return null
}
