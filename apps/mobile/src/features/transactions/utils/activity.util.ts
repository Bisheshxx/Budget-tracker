import {
  formatDayLabel,
  groupByDay,
} from '@budget/ledger/transactions/group-by-day.util'
import { addDays } from '@budget/domain/lib/period'
import type { PeriodRange } from '@budget/domain/lib/period'
import type { Category } from '@budget/domain/types/category.type'
import type {
  CategoryDelta,
  PeriodReport,
} from '@budget/domain/types/report.type'
import type {
  Transaction,
  TransactionFilters,
  TransactionType,
} from '@budget/domain/types/transaction.type'
import type { PostedEntryPermissions } from '@budget/ledger/recurring/posted-permissions'
import type { QuickAddInput } from '@budget/domain/schemas/transaction.schema'
import { fromCents } from '@budget/domain/lib/money'
import { entryNote } from '@/shared/utils/entry-form.util'

// The decisions behind Home and Activity, kept out of the components so
// they're tested on their own.

/** Every entry, not just this Period's: from before the app to next year. */
export function allTime(today: string) {
  return { from: '2000-01-01', to: addDays(today, 367) }
}

/** One day of the list: its label, net, and entries. */
export function toDays(transactions: Transaction[], today: string) {
  return groupByDay(transactions).map((day) => ({
    ...day,
    title: formatDayLabel(day.date, today),
  }))
}

export type ActivityDay = ReturnType<typeof toDays>[number]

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

/** The lines of an open entry. */
export function entryFacts({
  transaction,
  category,
  household,
  author,
  today,
}: {
  transaction: Transaction
  category: Category | null
  household: string
  author: string | null
  today: string
}) {
  return [
    { label: 'Category', value: category?.name ?? 'Uncategorized' },
    {
      label: 'Date',
      value: formatDayLabel(transaction.transactionDate, today),
    },
    { label: 'Household', value: household },
    { label: 'Added by', value: entryOrigin(transaction, author) ?? 'You' },
  ]
}

/** What the viewer may do with an entry; their own is always theirs. */
export function entryPermissions(
  transaction: Transaction,
  profileId: string | null,
  others: PostedEntryPermissions,
) {
  const own = profileId !== null && transaction.createdBy === profileId
  return {
    own,
    canEdit: own || others.canEdit,
    canDelete: own || others.canUndo,
  }
}

/** What adds a deleted entry again. */
export function restoreInput(
  transaction: Transaction,
  category: Category | null,
): QuickAddInput {
  const { type, note, categoryId, amountCents, transactionDate } = transaction
  return {
    amount: fromCents(amountCents),
    type,
    categoryId: categoryId ?? undefined,
    transactionDate,
    note: entryNote(note ?? '', category?.name, type),
  }
}

/** The biggest spending categories, each with its change since last Period. */
export function topSpending(report: PeriodReport | null, count: number) {
  if (!report) return []
  const deltas = new Map<string | null, CategoryDelta>(
    report.comparison.byCategory.map((delta) => [delta.categoryId, delta]),
  )
  return report.currentByCategory.slice(0, count).map((spend) => ({
    ...spend,
    delta: deltas.get(spend.categoryId),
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

/** The address of Activity on one category; see activityParams. */
export type ActivityParams = {
  category?: string
  from?: string
  to?: string
  household?: string
}

export const NO_ACTIVITY_PARAMS = {
  category: undefined,
  from: undefined,
  to: undefined,
  household: undefined,
} satisfies ActivityParams

/** Stands for "without a category" in the address. */
const NO_CATEGORY = 'none'

export interface CategoryFilter {
  /** Null for entries without one. */
  categoryId: string | null
  days: PeriodRange
}

/** One category's spending over some days, as the address of Activity. */
export function activityParams(
  categoryId: string | null,
  days: PeriodRange,
  householdId: string,
) {
  return {
    category: categoryId ?? NO_CATEGORY,
    from: days.start,
    to: days.end,
    // Categories belong to a Household: switching to another drops the filter.
    household: householdId,
  } satisfies ActivityParams
}

export function parseActivityParams(
  { category, from, to, household }: ActivityParams,
  householdId: string,
): CategoryFilter | null {
  if (!category || !from || !to || household !== householdId) return null
  return {
    categoryId: category === NO_CATEGORY ? null : category,
    days: { start: from, end: to },
  }
}

/** Which entries the list asks for: all of them, or one category's days. */
export function activityWindow(category: CategoryFilter | null, today: string) {
  if (!category) return allTime(today)
  return {
    from: category.days.start,
    to: category.days.end,
    categoryId: category.categoryId,
  }
}

export function isFiltered(
  category: CategoryFilter | null,
  { type, search }: TransactionFilters,
) {
  return Boolean(category || type || search)
}

/** The line shown when the list is empty. */
export function emptyMessage(filtered = false) {
  return filtered ? 'Nothing matches.' : 'Nothing here yet.'
}
