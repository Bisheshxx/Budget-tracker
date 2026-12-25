import {
  KIND_OPTIONS,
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
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { View } from 'react-native'
import type { Control } from 'react-hook-form'
import type {
  RecurringFormValues,
  RecurringInput,
} from '@budget/ledger/recurring/recurring.schema'
import type { RecurringTransaction } from '@budget/domain/types/recurring.type'
import type { Repeat } from '@/features/recurring/utils/recurring-screen.util'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import {
  REPEAT_OPTIONS,
  firstPostingOptions,
  newRecurringValues,
  postingToast,
  repeatFields,
  repeatOf,
  schedulePreview,
} from '@/features/recurring/utils/recurring-screen.util'
import { errorMessage } from '@/lib/errors'
import { showToast } from '@/lib/toast-store'
import { CategoryChips } from '@/shared/components/CategoryChips'
import { DateChips } from '@/shared/components/DateChips'
import { FormError } from '@/shared/components/FormError'
import { OptionChips } from '@/shared/components/OptionChips'
import { Segmented } from '@/shared/components/Segmented'
import { useCloseSheet } from '@/shared/components/Sheet'
import { AmountField, TextField } from '@/shared/components/TextField'
import { useLedgerSettings } from '@/shared/hooks/use-ledger-settings'

type RecurringControl = Control<RecurringFormValues, unknown, RecurringInput>

// Create a Recurring Transaction template, or edit one when `template` is
// passed, with the same schema as the web form.
export function RecurringForm({
  template,
}: {
  template?: RecurringTransaction
}) {
  const { currency, today } = useLedgerSettings()
  const close = useCloseSheet()
  const createRecurring = useCreateRecurring()
  const updateRecurring = useUpdateRecurring()
  const [initial] = useState(() =>
    template ? recurringToFormValues(template) : newRecurringValues(today),
  )
  const { control, watch, setValue, handleSubmit, setError, formState } =
    useForm<RecurringFormValues, unknown, RecurringInput>({
      resolver: zodResolver(recurringSchema),
      defaultValues: initial,
    })
  const { isSubmitting, errors } = formState
  const values = watch()

  const setRepeat = (repeat: Repeat) => {
    const { frequency, monthlyRuleType } = repeatFields(repeat)
    setValue('frequency', frequency)
    setValue('monthlyRuleType', monthlyRuleType)
    // Whichever fields the saved schedule didn't have start as a new one's.
    const fresh = newRecurringValues(today)
    for (const name of [
      'firstDueDate',
      'monthlyNth',
      'monthlyWeekday',
    ] as const) {
      if (!values[name]) setValue(name, fresh[name])
    }
  }

  const onSubmit = handleSubmit(async (input) => {
    try {
      if (template) {
        await updateRecurring.mutateAsync({ id: template.id, input })
        showToast(`Saved ${input.name}`)
      } else {
        await createRecurring.mutateAsync(input)
        showToast(postingToast(input.name, input))
      }
      close()
    } catch (err) {
      setError('root', {
        message: errorMessage(err, 'Could not save the recurring transaction'),
      })
    }
  })

  return (
    <>
      <Controller
        control={control}
        name="kind"
        render={({ field }) => (
          <Segmented
            label="Type"
            options={KIND_OPTIONS}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <View className="flex-row gap-3">
        <TextField
          control={control}
          name="name"
          label="Name"
          placeholder="e.g. Gym membership"
          fieldClassName="flex-[1.4]"
        />
        <AmountField
          control={control}
          name="amount"
          label="Amount"
          fieldClassName="flex-1"
        />
      </View>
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
        label="Repeats"
        render={(_field, labelId) => (
          <OptionChips
            labelId={labelId}
            options={REPEAT_OPTIONS}
            value={repeatOf(values)}
            onChange={setRepeat}
          />
        )}
      />
      {repeatOf(values) === 'nth-weekday' ? (
        <WeekdayFields control={control} />
      ) : (
        <FormField
          control={control}
          name="firstDueDate"
          label="First posting"
          render={(field, labelId) => (
            <DateChips
              labelId={labelId}
              options={firstPostingOptions(today)}
              value={(field.value as string) || today}
              onChange={field.onChange}
            />
          )}
        />
      )}
      <FormError message={errors.root?.message} />
      <Card flat className="px-4 py-3.5">
        <Text className="font-semibold text-[14px]">
          {schedulePreview(values, currency, today)}
        </Text>
      </Card>
      <Button disabled={isSubmitting} onPress={() => void onSubmit()}>
        <Text>{submitLabel(isSubmitting, template !== undefined)}</Text>
      </Button>
    </>
  )
}

function submitLabel(isSubmitting: boolean, isEdit: boolean) {
  if (isSubmitting) return 'Saving…'
  return isEdit ? 'Save changes' : 'Save recurring'
}

/** Which weekday of the month, e.g. the last Friday. */
function WeekdayFields({ control }: { control: RecurringControl }) {
  return (
    <>
      <FormField
        control={control}
        name="monthlyNth"
        label="Which one"
        render={(field, labelId) => (
          <OptionChips
            labelId={labelId}
            options={NTH_OPTIONS}
            value={field.value as string}
            onChange={field.onChange}
          />
        )}
      />
      <FormField
        control={control}
        name="monthlyWeekday"
        label="Weekday"
        render={(field, labelId) => (
          <OptionChips
            labelId={labelId}
            options={WEEKDAY_OPTIONS}
            value={field.value as string}
            onChange={field.onChange}
          />
        )}
      />
    </>
  )
}
