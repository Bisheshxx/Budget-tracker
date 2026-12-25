import { Controller } from 'react-hook-form'
import { View } from 'react-native'
import type { ReactElement } from 'react'
import type {
  Control,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
} from 'react-hook-form'
import { Text } from '@/components/ui/text'
import { FormError } from '@/shared/components/FormError'

// The mobile twin of the web's shadcn Form field: a label, the control and
// the zod message under it, bound through react-hook-form's Controller. The
// render prop gets the field (value, onChange, onBlur) and an id that links
// the control to its label.
export function FormField<
  TValues extends FieldValues,
  TOutput,
  TName extends FieldPath<TValues>,
>({
  control,
  name,
  label,
  description,
  className,
  render,
}: {
  control: Control<TValues, unknown, TOutput>
  name: TName
  label: string
  /** A line of help under the control. */
  description?: string
  className?: string
  render: (
    field: ControllerRenderProps<TValues, TName>,
    labelId: string,
  ) => ReactElement
}) {
  const labelId = `field-${name}`
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View className={className}>
          <View className="gap-1.5">
            <Text variant="label" nativeID={labelId}>
              {label}
            </Text>
            {render(field, labelId)}
            {description ? <Text variant="caption">{description}</Text> : null}
            <FormError message={fieldState.error?.message} />
          </View>
        </View>
      )}
    />
  )
}
