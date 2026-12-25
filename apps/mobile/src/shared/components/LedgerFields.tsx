import { CURRENCIES } from '@budget/domain/constants/currency.constant'
import { todayYmd } from '@budget/domain/lib/period'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'
import { FormField } from '@/components/FormField'
import { Text } from '@/components/ui/text'
import { DayOfMonthField } from '@/shared/components/DayOfMonthField'
import { OptionChips } from '@/shared/components/OptionChips'
import { currentPeriodLabel } from '@/shared/utils/period-label.util'

// The settings a ledger has, shared by onboarding, the profile and groups.

const CURRENCY_OPTIONS = CURRENCIES.map((c) => ({ value: c, label: c }))

interface FieldProps<TValues extends FieldValues, TOutput> {
  control: Control<TValues, unknown, TOutput>
  name: FieldPath<TValues>
}

export function CurrencyField<TValues extends FieldValues, TOutput>({
  control,
  name,
  description,
}: FieldProps<TValues, TOutput> & { description?: string }) {
  return (
    <FormField
      control={control}
      name={name}
      label="Currency"
      description={description}
      render={(field, labelId) => (
        <OptionChips
          labelId={labelId}
          options={CURRENCY_OPTIONS}
          value={field.value}
          onChange={field.onChange}
        />
      )}
    />
  )
}

export function PeriodStartField<TValues extends FieldValues, TOutput>({
  control,
  name,
}: FieldProps<TValues, TOutput>) {
  return (
    <FormField
      control={control}
      name={name}
      label="Day your Period starts"
      render={(field, labelId) => (
        <PeriodDay
          labelId={labelId}
          value={String(field.value)}
          onChange={field.onChange}
        />
      )}
    />
  )
}

function PeriodDay(props: {
  labelId: string
  value: string
  onChange: (day: string) => void
}) {
  return (
    <>
      <DayOfMonthField {...props} />
      <Text variant="muted">
        Your current Period runs {currentPeriodLabel(todayYmd(), props.value)}.
      </Text>
    </>
  )
}
