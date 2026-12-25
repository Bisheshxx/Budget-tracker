import type { Control, FieldPath, FieldValues } from 'react-hook-form'
import type { CreateHouseholdFormValues } from '@budget/ledger/households/household.schema'
import { FormField } from '@/components/FormField'
import {
  CurrencyField,
  PeriodStartField,
} from '@/shared/components/LedgerFields'
import { TextField } from '@/shared/components/TextField'
import { TimeZoneField } from '@/shared/components/TimeZoneField'

/** The settings every group has, for creating one and for its Admin. */
export function GroupFields<
  TValues extends FieldValues & CreateHouseholdFormValues,
  TOutput,
>({ control }: { control: Control<TValues, unknown, TOutput> }) {
  const name = (field: keyof CreateHouseholdFormValues) =>
    field as FieldPath<TValues>
  return (
    <>
      <TextField
        control={control}
        name={name('name')}
        label="Group name"
        placeholder="e.g. Flat, Family"
      />
      <CurrencyField
        control={control}
        name={name('currency')}
        description="Every amount in this group is shown in this currency. Changing it doesn't convert existing amounts."
      />
      <PeriodStartField control={control} name={name('periodStartDay')} />
      <FormField
        control={control}
        name={name('timeZone')}
        label="Time zone"
        description="Decides when a new day, and so a new Period, starts for everyone in the group."
        render={(field, labelId) => (
          <TimeZoneField
            labelId={labelId}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
    </>
  )
}
