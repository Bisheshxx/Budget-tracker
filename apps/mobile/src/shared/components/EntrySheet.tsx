import type { TransactionType } from '@budget/domain/types/transaction.type'
import { QuickAddForm } from '@/shared/components/QuickAddForm'
import { Sheet, SheetHeader } from '@/shared/components/Sheet'

/** Add an entry to the active Household; `type` null is closed. */
export function EntrySheet({
  type,
  onClose,
}: {
  type: TransactionType | null
  onClose: () => void
}) {
  return (
    <Sheet open={type !== null} label="Add transaction" onClose={onClose}>
      <SheetHeader title="New transaction" />
      <QuickAddForm defaults={{ type: type ?? 'expense' }} />
    </Sheet>
  )
}
