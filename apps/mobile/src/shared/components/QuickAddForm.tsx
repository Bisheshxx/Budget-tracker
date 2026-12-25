import { quickAddSchema } from '@budget/domain/schemas/transaction.schema'
import { toCents } from '@budget/domain/lib/money'
import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import {
  useCreateTransaction,
  useUpdateTransaction,
} from '@budget/ledger/transactions/use-transaction-mutations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { Resolver } from 'react-hook-form'
import type {
  QuickAddFormValues,
  QuickAddInput,
} from '@budget/domain/schemas/transaction.schema'
import type { Transaction } from '@budget/domain/types/transaction.type'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { errorMessage } from '@/lib/errors'
import { showToast } from '@/lib/toast-store'
import { AmountInput } from '@/shared/components/AmountInput'
import { CategoryChips } from '@/shared/components/CategoryChips'
import { DateChips } from '@/shared/components/DateChips'
import { FormError } from '@/shared/components/FormError'
import { Segmented } from '@/shared/components/Segmented'
import { useCloseSheet } from '@/shared/components/Sheet'
import { TextField } from '@/shared/components/TextField'
import {
  entryDateOptions,
  entryFormValues,
  entryNote,
  latestEntryDate,
} from '@/shared/utils/entry-form.util'
import { money } from '@/shared/utils/money-text.util'
import { useLedgerSettings } from '@/shared/hooks/use-ledger-settings'

const TYPES = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
] as const

const NAMES = { expense: 'Expense', income: 'Income' } as const

type EntryResolver = Resolver<QuickAddFormValues, unknown, QuickAddInput>

const validate: EntryResolver = zodResolver(quickAddSchema)

// Add an entry to the active Household, or edit one when `transaction` is
// passed, validated by the same quickAddSchema as the web form and
// TransactionService. The date starts at the Household's today (its time
// zone, not the phone's). It lives in a Sheet, and closes it when it's done.
export function QuickAddForm({
  transaction,
  defaults,
  onDone,
}: {
  transaction?: Transaction
  /** Prefilled values for a new entry, such as a Goal's Reward. */
  defaults?: Partial<QuickAddFormValues>
  /** Called once it is saved, instead of closing the sheet. */
  onDone?: () => void
}) {
  const { currency, today } = useLedgerSettings()
  const { categoryFor } = useCategoryLookup()
  const close = useCloseSheet()
  const createTransaction = useCreateTransaction()
  const updateTransaction = useUpdateTransaction()
  const [initial] = useState(() =>
    entryFormValues({ transaction, defaults, today }),
  )

  // A blank note is filled in on the way to the schema, not in the field.
  const resolver: EntryResolver = (values, context, options) => {
    const categoryId = (values.categoryId as string | undefined) || null
    const category = categoryId ? categoryFor(categoryId) : null
    const note = entryNote(values.note, category?.name, values.type)
    return validate({ ...values, note }, context, options)
  }
  const { control, watch, handleSubmit, setError, formState } = useForm<
    QuickAddFormValues,
    unknown,
    QuickAddInput
  >({ resolver, defaultValues: initial })
  const { isSubmitting, errors } = formState
  const type = watch('type')

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (transaction) {
        await updateTransaction.mutateAsync({
          target: transaction,
          input: values,
        })
        showToast('Changes saved')
      } else {
        await createTransaction.mutateAsync(values)
        const amount = money(toCents(values.amount), currency)
        showToast(`${NAMES[values.type]} of ${amount} added`)
      }
      if (onDone) onDone()
      else close()
    } catch (err) {
      setError('root', {
        message: errorMessage(err, 'Could not save the entry'),
      })
    }
  })

  return (
    <>
      <Controller
        control={control}
        name="type"
        render={({ field }) => (
          <Segmented
            label="Type"
            options={TYPES}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="amount"
        render={({ field }) => (
          <AmountInput
            value={field.value as string}
            onChange={field.onChange}
            onBlur={field.onBlur}
            currency={currency}
          />
        )}
      />
      <FormError
        message={errors.amount?.message}
        className="-mt-2 text-center font-bold"
      />
      <FormField
        control={control}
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
        control={control}
        name="transactionDate"
        label="Date"
        render={(field, labelId) => (
          <DateChips
            labelId={labelId}
            options={entryDateOptions(today)}
            value={field.value as string}
            onChange={field.onChange}
            maximumDate={latestEntryDate(today, initial.transactionDate)}
          />
        )}
      />
      <TextField
        control={control}
        name="note"
        label="Note"
        placeholder="What was it for?"
        maxLength={280}
      />
      <FormError message={errors.root?.message} />
      <Button disabled={isSubmitting} onPress={() => void onSubmit()}>
        <Text>
          {submitLabel({ isSubmitting, isEdit: transaction != null, type })}
        </Text>
      </Button>
    </>
  )
}

function submitLabel({
  isSubmitting,
  isEdit,
  type,
}: {
  isSubmitting: boolean
  isEdit: boolean
  type: QuickAddInput['type']
}) {
  if (isSubmitting) return 'Saving…'
  if (isEdit) return 'Save changes'
  return type === 'income' ? 'Add income' : 'Add expense'
}
