import {
  BLANK_RECURRING,
  FREQUENCY_OPTIONS,
  KIND_OPTIONS,
  MONTHLY_RULE_OPTIONS,
  NTH_OPTIONS,
  WEEKDAY_OPTIONS,
} from '@budget/ledger/recurring/recurring-form.util'
import {
  recurringSchema,
  recurringToFormValues,
} from '@budget/ledger/recurring/recurring.schema'
import {
  useCreateRecurring,
  useUpdateRecurring,
} from '@budget/ledger/recurring/use-recurring'
import { useLedger } from '@budget/ledger/use-ledger'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import type { Control } from 'react-hook-form'
import type {
  RecurringFormValues,
  RecurringInput,
} from '@budget/ledger/recurring/recurring.schema'
import type { RecurringTransaction } from '@budget/domain/types/recurring.type'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { scheduleFields } from '@/features/recurring/utils/recurring-screen.util'
import { errorMessage } from '@/lib/errors'
import { CategoryChips } from '@/shared/components/CategoryChips'
import { DateField } from '@/shared/components/DateField'
import { FormError } from '@/shared/components/FormError'
import { OptionChips } from '@/shared/components/OptionChips'
import { Segmented } from '@/shared/components/Segmented'
import { AmountField, TextField } from '@/shared/components/TextField'

type RecurringControl = Control<RecurringFormValues, unknown, RecurringInput>

// Create a Recurring Transaction template, or edit one when `template` is
// passed, with the same schema and choices as the web form.
export function RecurringForm({
  template,
  onDone,
}: {
  template?: RecurringTransaction
  onDone: () => void
}) {
  const createRecurring = useCreateRecurring()
  const updateRecurring = useUpdateRecurring()
  const { today } = useLedger()
  const form = useForm<RecurringFormValues, unknown, RecurringInput>({
    resolver: zodResolver(recurringSchema),
    defaultValues: template
      ? recurringToFormValues(template)
      : { ...BLANK_RECURRING, firstDueDate: today },
  })
  const { control, formState } = form

  const onSubmit = form.handleSubmit(async (input) => {
    try {
      if (template)
        await updateRecurring.mutateAsync({ id: template.id, input })
      else await createRecurring.mutateAsync(input)
      onDone()
    } catch (err) {
      form.setError('root', {
        message: errorMessage(err, 'Could not save the recurring transaction'),
      })
    }
  })

  return (
    <View className="gap-5">
      <FormField
        control={control}
        name="kind"
        label="Type"
        render={(field, labelId) => (
          <Segmented
            options={KIND_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            labelId={labelId}
          />
        )}
      />
      <TextField
        control={control}
        name="name"
        label="Name"
        placeholder="e.g. Rent"
      />
      <AmountField control={control} name="amount" label="Default amount" />
      <FormField
        control={control}
        name="categoryId"
        label="Category"
        render={(field, labelId) => (
          <CategoryChips
            labelId={labelId}
            value={field.value}
            onChange={field.onChange}
            allowNone={false}
          />
        )}
      />
      <FormField
        control={control}
        name="frequency"
        label="Frequency"
        render={(field, labelId) => (
          <Segmented
            options={FREQUENCY_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            labelId={labelId}
          />
        )}
      />
      <ScheduleFields
        control={control}
        show={scheduleFields({
          frequency: form.watch('frequency'),
          monthlyRuleType: form.watch('monthlyRuleType'),
        })}
        today={today}
      />

      <FormError message={formState.errors.root?.message} />
      <Button disabled={formState.isSubmitting} onPress={() => void onSubmit()}>
        <Text>
          {formState.isSubmitting
            ? 'Saving…'
            : template
              ? 'Save changes'
              : 'Add recurring transaction'}
        </Text>
      </Button>
    </View>
  )
}

/** When it repeats: a first due date, or an nth weekday of the month. */
function ScheduleFields({
  control,
  show,
  today,
}: {
  control: RecurringControl
  show: ReturnType<typeof scheduleFields>
  today: string
}) {
  return (
    <>
      {show.monthlyRule ? (
        <ChipsField
          control={control}
          name="monthlyRuleType"
          label="Repeats on"
          options={MONTHLY_RULE_OPTIONS}
        />
      ) : null}
      {show.nthWeekday ? (
        <>
          <ChipsField
            control={control}
            name="monthlyNth"
            label="Occurrence"
            options={NTH_OPTIONS}
          />
          <ChipsField
            control={control}
            name="monthlyWeekday"
            label="Weekday"
            options={WEEKDAY_OPTIONS}
          />
        </>
      ) : null}
      {show.firstDueDate ? (
        <FormField
          control={control}
          name="firstDueDate"
          label="First due date"
          render={(field, labelId) => (
            <DateField
              labelId={labelId}
              // Blank when the template was on an nth-weekday rule: the picker
              // needs a day to show, and picking one sets it.
              value={(field.value as string) || today}
              onChange={field.onChange}
            />
          )}
        />
      ) : null}
    </>
  )
}

function ChipsField({
  control,
  name,
  label,
  options,
}: {
  control: RecurringControl
  name: 'monthlyRuleType' | 'monthlyNth' | 'monthlyWeekday'
  label: string
  options: readonly { value: string; label: string }[]
}) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      render={(field, labelId) => (
        <OptionChips
          labelId={labelId}
          options={options}
          value={field.value as string}
          onChange={field.onChange}
        />
      )}
    />
  )
}
