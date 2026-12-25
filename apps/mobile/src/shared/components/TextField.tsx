import type { ComponentProps } from 'react'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'
import { FormField } from '@/components/FormField'
import { Input } from '@/components/ui/input'

/** A labelled text input bound to a form field. */
export function TextField<
  TValues extends FieldValues,
  TOutput,
  TName extends FieldPath<TValues>,
>({
  control,
  name,
  label,
  ...input
}: {
  control: Control<TValues, unknown, TOutput>
  name: TName
  label: string
} & Omit<
  ComponentProps<typeof Input>,
  'value' | 'onChangeText' | 'onBlur' | 'aria-labelledby'
>) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      render={(field, labelId) => (
        <Input
          {...input}
          aria-labelledby={labelId}
          value={field.value}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
        />
      )}
    />
  )
}

/** An amount in display units, with the decimal keyboard. */
export function AmountField<
  TValues extends FieldValues,
  TOutput,
  TName extends FieldPath<TValues>,
>(props: {
  control: Control<TValues, unknown, TOutput>
  name: TName
  label: string
}) {
  return (
    <TextField
      {...props}
      keyboardType="decimal-pad"
      placeholder="0.00"
      className="text-xl"
    />
  )
}
