import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import {
  useRecentlyPosted,
  useUndoOccurrence,
} from '@budget/ledger/recurring/use-recurring'
import { useCreateTransaction } from '@budget/ledger/transactions/use-transaction-mutations'
import { useDeleteTransaction } from '@budget/ledger/transactions/use-transactions'
import type { Transaction } from '@budget/domain/types/transaction.type'
import { restoreInput } from '@/features/transactions/utils/activity.util'
import { confirmAction } from '@/lib/dialogs'
import { showError } from '@/lib/notify-error'
import { showToast } from '@/lib/toast-store'

const FAILURE = 'Could not delete the transaction'

/**
 * Delete an entry. Your own goes at once, with an Undo in the message that
 * follows (it adds the same entry again). Someone else's, or one a recurring
 * transaction posted, can't be put back as it was, so those ask first.
 */
export function useRemoveEntry(onRemoved: () => void) {
  const { categoryFor } = useCategoryLookup()
  const remove = useDeleteTransaction()
  const create = useCreateTransaction()
  const undoPosting = useUndoOccurrence()
  const { items: posted } = useRecentlyPosted()

  const removeOwn = async (entry: Transaction) => {
    const input = restoreInput(entry, categoryFor(entry.categoryId))
    const putBack = () => {
      create
        .mutateAsync(input)
        .catch((err: unknown) => showError(err, 'Could not put it back'))
    }
    try {
      await remove.mutateAsync(entry.id)
      onRemoved()
      showToast('Transaction deleted', putBack)
    } catch (err) {
      showError(err, FAILURE)
    }
  }

  const askRemove = (entry: Transaction) => {
    const posting = posted.find((item) => item.transaction.id === entry.id)
    confirmAction({
      title: posting
        ? `Undo ${posting.recurringTransaction.name}?`
        : 'Delete transaction?',
      description: posting
        ? "This deletes the transaction it posted. It won't post again for this date."
        : "This can't be undone.",
      confirm: posting ? 'Undo' : 'Delete',
      failure: FAILURE,
      run: async () => {
        if (posting) await undoPosting.mutateAsync(posting.occurrence)
        else await remove.mutateAsync(entry.id)
        onRemoved()
        showToast(posting ? 'Posting undone' : 'Transaction deleted')
      },
    })
  }

  return {
    removeEntry: (entry: Transaction, own: boolean) => {
      if (own && entry.recurringTransactionId === null) void removeOwn(entry)
      else askRemove(entry)
    },
    removing: remove.isPending || undoPosting.isPending,
  }
}
