import { quickAddSchema } from '@budget/domain/schemas/transaction.schema'
import { useCreateTransaction } from '@budget/ledger/transactions/use-transaction-mutations'
import { useLedger } from '@budget/ledger/use-ledger'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import type {
  QuickAddFormValues,
  QuickAddInput,
} from '@budget/domain/schemas/transaction.schema'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import { CategoryChips } from '@/shared/components/CategoryChips'
import { DateField } from '@/shared/components/DateField'

const TYPES = [
  { value: 'expense', label: 'Spent' },
  { value: 'income', label: 'Income' },
] as const

// Add an entry to the active Household, validated by the same quickAddSchema
// as the web form and TransactionService. The date starts at the Household's
// today (its time zone, not the phone's).
export function QuickAddForm({ onDone }: { onDone: () => void }) {
  const { today } = useLedger()
  const createTransaction = useCreateTransaction()
  const form = useForm<QuickAddFormValues, unknown, QuickAddInput>({
    resolver: zodResolver(quickAddSchema),
    defaultValues: {
      amount: '',
      type: 'expense',
      categoryId: '',
      transactionDate: today,
      note: '',
    },
  })
  const { isSubmitting, errors } = form.formState

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await createTransaction.mutateAsync(values)
      onDone()
    } catch (err) {
      form.setError('root', {
        message:
          err instanceof Error && err.message
            ? err.message
            : 'Could not add the entry',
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
          <View className="flex-row gap-2" aria-labelledby={labelId}>
            {TYPES.map((type) => (
              <Button
                key={type.value}
                className="flex-1"
                variant={field.value === type.value ? 'default' : 'outline'}
                aria-selected={field.value === type.value}
                onPress={() => field.onChange(type.value)}
              >
                <Text>{type.label}</Text>
              </Button>
            ))}
          </View>
        )}
      />
      <FormField
        control={form.control}
        name="amount"
        label="Amount"
        render={(field, labelId) => (
          <Input
            aria-labelledby={labelId}
            value={field.value as string}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            keyboardType="decimal-pad"
            placeholder="0.00"
            className="text-2xl"
          />
        )}
      />
      <FormField
        control={form.control}
        name="note"
        label="Note"
        render={(field, labelId) => (
          <Input
            aria-labelledby={labelId}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            placeholder="What was it for?"
            maxLength={280}
          />
        )}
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
            maximumDate={today}
          />
        )}
      />

      {errors.root?.message ? (
        <Text className="text-sm text-destructive">{errors.root.message}</Text>
      ) : null}

      <Button disabled={isSubmitting} onPress={() => void onSubmit()}>
        <Text>{isSubmitting ? 'Adding…' : 'Add entry'}</Text>
      </Button>
    </View>
  )
}
