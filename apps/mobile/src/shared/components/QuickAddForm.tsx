import { quickAddSchema } from '@budget/domain/schemas/transaction.schema'
import {
  useCreateTransaction,
  useUpdateTransaction,
} from '@budget/ledger/transactions/use-transaction-mutations'
import { useLedger } from '@budget/ledger/use-ledger'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import type {
  QuickAddFormValues,
  QuickAddInput,
} from '@budget/domain/schemas/transaction.schema'
import type { Transaction } from '@budget/domain/types/transaction.type'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { errorMessage } from '@/lib/errors'
import { CategoryChips } from '@/shared/components/CategoryChips'
import { DateField } from '@/shared/components/DateField'
import { FormError } from '@/shared/components/FormError'
import { Segmented } from '@/shared/components/Segmented'
import { AmountField, TextField } from '@/shared/components/TextField'
import {
  entryFormValues,
  latestEntryDate,
} from '@/shared/utils/entry-form.util'

const TYPES = [
  { value: 'expense', label: 'Spent' },
  { value: 'income', label: 'Income' },
] as const

// Add an entry to the active Household, or edit one when `transaction` is
// passed, validated by the same quickAddSchema as the web form and
// TransactionService. The date starts at the Household's today (its time
// zone, not the phone's).
export function QuickAddForm({
  transaction,
  defaults,
  submitLabel = 'Add entry',
  onDone,
}: {
  transaction?: Transaction
  /** Prefilled values for a new entry, such as a Goal's Reward. */
  defaults?: Partial<QuickAddFormValues>
  submitLabel?: string
  onDone: () => void
}) {
  const { today } = useLedger()
  const createTransaction = useCreateTransaction()
  const updateTransaction = useUpdateTransaction()
  const [initial] = useState(() =>
    entryFormValues({ transaction, defaults, today }),
  )
  const form = useForm<QuickAddFormValues, unknown, QuickAddInput>({
    resolver: zodResolver(quickAddSchema),
    defaultValues: initial,
  })
  const { isSubmitting, errors } = form.formState

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      if (transaction) {
        await updateTransaction.mutateAsync({
          target: transaction,
          input: values,
        })
      } else {
        await createTransaction.mutateAsync(values)
      }
      onDone()
    } catch (err) {
      form.setError('root', {
        message: errorMessage(err, 'Could not save the entry'),
      })
    }
  })

  return (
    <View className="gap-5">
      <FormField
        control={form.control}
        name="type"
        label="Type"
        render={(field, labelId) => (
          <Segmented
            options={TYPES}
            value={field.value}
            onChange={field.onChange}
            labelId={labelId}
          />
        )}
      />
      <AmountField control={form.control} name="amount" label="Amount" />
      <TextField
        control={form.control}
        name="note"
        label="Note"
        placeholder="What was it for?"
        maxLength={280}
      />
      <FormField
        control={form.control}
        name="categoryId"
        label="Category"
        render={(field, labelId) => (
          <CategoryChips
            labelId={labelId}
            value={(field.value as string | undefined) ?? ''}
            onChange={field.onChange}
          />
        )}
      />
      <FormField
        control={form.control}
        name="transactionDate"
        label="Date"
        render={(field, labelId) => (
          <DateField
            labelId={labelId}
            value={field.value as string}
            onChange={field.onChange}
            maximumDate={latestEntryDate(today, initial.transactionDate)}
          />
        )}
      />

      <FormError message={errors.root?.message} />

      <Button disabled={isSubmitting} onPress={() => void onSubmit()}>
        <Text>{isSubmitting ? 'Saving…' : submitLabel}</Text>
      </Button>
    </View>
  )
}
