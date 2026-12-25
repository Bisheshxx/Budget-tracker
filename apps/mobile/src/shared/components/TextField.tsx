import type { ComponentProps } from 'react'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'
import { FormField } from '@/components/FormField'
import { Input } from '@/components/ui/input'
import { cleanAmount } from '@/shared/utils/amount-text.util'

/** A labelled text input bound to a form field. */
export function TextField<
  TValues extends FieldValues,
  TOutput,
  TName extends FieldPath<TValues>,
>({
  control,
  name,
  label,
  fieldClassName,
  clean = (text) => text,
  ...input
}: {
  control: Control<TValues, unknown, TOutput>
  name: TName
  label: string
  /** The whole field's classes, e.g. its share of a row. */
  fieldClassName?: string
  /** What typed text becomes before it reaches the form. */
  clean?: (text: string) => string
} & Omit<
  ComponentProps<typeof Input>,
  'value' | 'onChangeText' | 'onBlur' | 'aria-labelledby'
>) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      className={fieldClassName}
      render={(field, labelId) => (
        <Input
          {...input}
          aria-labelledby={labelId}
          value={field.value}
          onChangeText={(text) => field.onChange(clean(text))}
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
  placeholder?: string
  fieldClassName?: string
}) {
  return (
    <TextField
      placeholder="0.00"
      keyboardType="decimal-pad"
      clean={cleanAmount}
      {...props}
    />
  )
}
