import { useServices } from '../services-context'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { invalidateTransactionViews } from '../query-keys'
import { useLedger } from '../use-ledger'
import type { QuickAddInput } from '@budget/domain/schemas/transaction.schema'
import type { TransactionTarget } from '@budget/domain/types/transaction.type'

// Create mutation that refreshes the recent list and Period summary on success.
// Lives in shared (not the transactions feature) because recurring's Due-Now
// flow reuses QuickAddForm, which needs these mutations. See docs/adr/0009.
export function useCreateTransaction() {
  const { transactions: transactionService } = useServices()
  const { ledger } = useLedger()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: QuickAddInput) => {
      if (!ledger) throw new Error('No group loaded')
      return transactionService.create(ledger, input)
    },
    onSuccess: () => {
      if (!ledger) return
      return invalidateTransactionViews(queryClient, ledger.householdId)
    },
  })
}

// Edit mutation. Refreshes the recent list and Period summary so an edited
// amount/type/category/date is reflected in both the list and the totals.
// `target` is the transaction as it was read (its id and version), so an edit
// made against a stale copy fails with `conflict` instead of overwriting.
export function useUpdateTransaction() {
  const { transactions: transactionService } = useServices()
  const { ledger } = useLedger()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      target,
      input,
    }: {
      target: TransactionTarget
      input: QuickAddInput
    }) => transactionService.update(target, input),
    onSuccess: () => {
      if (!ledger) return
      return invalidateTransactionViews(queryClient, ledger.householdId)
    },
  })
}
