import { useDeleteTransaction } from '@budget/ledger/transactions/use-transactions'
import type { Transaction } from '@budget/domain/types/transaction.type'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { confirmAction } from '@/lib/dialogs'
import { QuickAddForm } from '@/shared/components/QuickAddForm'
import { Sheet } from '@/shared/components/Sheet'

/** Edit or delete one entry. The API refuses what the user may not change. */
export function TransactionSheet({
  transaction,
  onClose,
}: {
  /** The entry to edit; null when closed. */
  transaction: Transaction | null
  onClose: () => void
}) {
  const deleteTransaction = useDeleteTransaction()

  const askDelete = (id: string) =>
    confirmAction({
      title: 'Delete transaction?',
      description: "This can't be undone.",
      confirm: 'Delete',
      failure: 'Could not delete the transaction',
      run: async () => {
        await deleteTransaction.mutateAsync(id)
        onClose()
      },
    })

  return (
    <Sheet
      open={transaction !== null}
      title="Edit transaction"
      onClose={onClose}
    >
      {transaction ? (
        <>
          <QuickAddForm
            key={transaction.id}
            transaction={transaction}
            submitLabel="Save changes"
            onDone={onClose}
          />
          <Button
            variant="ghost"
            disabled={deleteTransaction.isPending}
            onPress={() => askDelete(transaction.id)}
          >
            <Text className="text-destructive">Delete transaction</Text>
          </Button>
        </>
      ) : null}
    </Sheet>
  )
}
