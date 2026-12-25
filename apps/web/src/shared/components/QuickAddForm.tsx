import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  useCreateTransaction,
  useUpdateTransaction,
} from '@budget/ledger/transactions/use-transaction-mutations'
import {
  TRANSACTION_TYPES,
  quickAddSchema,
  today,
  transactionToFormValues,
} from '@budget/domain/schemas/transaction.schema'
import type {
  QuickAddFormValues,
  QuickAddInput,
} from '@budget/domain/schemas/transaction.schema'
import type { Transaction } from '@budget/domain/types/transaction.type'
import { dateToYmd, ymdToDate } from '@budget/domain/lib/period'
import { CategoryPicker } from '#/shared/components/CategoryPicker'
import { DatePicker } from '#/shared/components/DatePicker'
import { MoneyAmountField } from '#/shared/components/MoneyAmountField'
import { EnumSelectField } from '#/shared/components/EnumSelectField'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '#/components/ui/form'

const TYPE_OPTIONS = TRANSACTION_TYPES.map((t) => ({
  value: t,
  label: t[0].toUpperCase() + t.slice(1),
}))

const BLANK: QuickAddFormValues = {
  amount: '',
  type: 'expense',
  categoryId: '',
  transactionDate: today(),
  note: '',
}

// The transaction form: logs a new income/expense, or edits an existing one when
// `transaction` is passed (edit mode also exposes a Delete button). Owns its own
// form state; on success it persists via the create/update mutation (which
// refreshes the recent list and Cashflow totals), then calls `onSuccess` (the
// parent uses this to close the dialog). `defaultValues` restores a draft after
// the create-category dialog swap; `onCreateCategory` hands the current values up
// so the parent can preserve them. Lives in shared (not the transactions feature)
// because recurring reuses it to confirm occurrences. See docs/adr/0009.
export function QuickAddForm({
  transaction,
  defaultValues,
  onSuccess,
  onCreateCategory,
  onConfirm,
  submitLabel,
}: {
  transaction?: Transaction
  defaultValues?: QuickAddFormValues
  onSuccess?: () => void
  onCreateCategory?: (current: QuickAddFormValues) => void
  /**
   * Confirm-a-Recurring-Expense path: when provided, submitting hands the
   * validated values here (which creates the linked transaction + occurrence)
   * instead of the plain create/update — see the Dashboard Due flow.
   */
  onConfirm?: (values: QuickAddInput) => Promise<void>
  submitLabel?: string
}) {
  const createTransaction = useCreateTransaction()
  const updateTransaction = useUpdateTransaction()
  const isEdit = !!transaction

  const form = useForm<QuickAddFormValues, unknown, QuickAddInput>({
    resolver: zodResolver(quickAddSchema),
    // A preserved draft (category-create swap) wins; otherwise seed from the
    // transaction being edited, falling back to a blank add form.
    defaultValues:
      defaultValues ??
      (transaction ? transactionToFormValues(transaction) : BLANK),
  })
  const { control, handleSubmit, formState, setError, reset, getValues } = form

  async function onSubmit(values: QuickAddInput) {
    try {
      if (onConfirm) {
        await onConfirm(values)
      } else if (transaction) {
        await updateTransaction.mutateAsync({
          target: transaction,
          input: values,
        })
      } else {
        await createTransaction.mutateAsync(values)
        reset(BLANK)
      }
      onSuccess?.()
    } catch (err) {
      setError('root', {
        message:
          err instanceof Error
            ? err.message
            : 'Could not save your transaction',
      })
    }
  }

  const busyLabel = submitLabel ?? (isEdit ? 'Save changes' : 'Add transaction')

  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-2"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MoneyAmountField control={control} name="amount" label="Amount" />

          <EnumSelectField
            control={control}
            name="type"
            label="Type"
            options={TYPE_OPTIONS}
            showValidation={false}
          />
        </div>

        <FormField
          control={control}
          name="categoryId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <FormControl>
                <CategoryPicker
                  value={(field.value as string | undefined) ?? ''}
                  onChange={field.onChange}
                  onCreateNew={
                    onCreateCategory
                      ? () => onCreateCategory(getValues())
                      : undefined
                  }
                />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="transactionDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date</FormLabel>
              <FormControl>
                <DatePicker
                  className="w-full"
                  value={
                    field.value ? ymdToDate(field.value as string) : undefined
                  }
                  onChange={(date) => field.onChange(dateToYmd(date))}
                  onBlur={field.onBlur}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="note"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-baseline justify-between gap-2">
                <FormLabel>Note</FormLabel>
                <FormMessage className="mt-0" />
              </div>
              <FormControl>
                <Input placeholder="e.g. Coffee with client" {...field} />
              </FormControl>
              <FormDescription>
                This note helps you keep track of your expenses better.
              </FormDescription>
            </FormItem>
          )}
        />

        {formState.errors.root && (
          <p className="text-sm text-destructive">
            {formState.errors.root.message}
          </p>
        )}

        <Button type="submit" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? 'Saving…' : busyLabel}
        </Button>
      </form>
    </Form>
  )
}
