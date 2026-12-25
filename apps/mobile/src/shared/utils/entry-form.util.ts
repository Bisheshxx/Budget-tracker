import { transactionToFormValues } from '@budget/domain/schemas/transaction.schema'
import { addDays } from '@budget/domain/lib/period'
import type { QuickAddFormValues } from '@budget/domain/schemas/transaction.schema'
import type { Transaction } from '@budget/domain/types/transaction.type'

/** What the entry form starts with: the entry being edited, or a new one. */
export function entryFormValues({
  transaction,
  defaults,
  today,
}: {
  transaction?: Transaction
  defaults?: Partial<QuickAddFormValues>
  today: string
}): QuickAddFormValues {
  if (transaction) return transactionToFormValues(transaction)
  return {
    amount: '',
    type: 'expense',
    categoryId: '',
    transactionDate: today,
    note: '',
    ...defaults,
  }
}

/**
 * The last day the date picker offers: today, or the entry's own date when
 * that is later, so opening an entry never moves it.
 */
export function latestEntryDate(today: string, current: unknown): string {
  return typeof current === 'string' && current > today ? current : today
}

/** The dates one tap away. */
export function entryDateOptions(today: string) {
  return [
    { value: today, label: 'Today' },
    { value: addDays(today, -1), label: 'Yesterday' },
  ]
}

/**
 * The note an entry is saved with. Every entry needs one (it is what lists
 * show), so a blank one takes the category's name, or just what it is.
 */
export function entryNote(
  note: string,
  categoryName: string | null | undefined,
  type: Transaction['type'],
): string {
  return (
    note.trim() || categoryName || (type === 'income' ? 'Income' : 'Expense')
  )
}
