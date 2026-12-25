import { View } from 'react-native'
import { Chip } from '@/shared/components/Chip'
import { Icon } from '@/shared/components/Icon'
import { useDatePicker } from '@/shared/hooks/use-date-picker'
import { shortDate } from '@/shared/utils/date-text.util'

/** The likely days as chips, and one more that opens the phone's picker. */
export function DateChips({
  options,
  value,
  onChange,
  minimumDate,
  maximumDate,
  labelId,
}: {
  options: readonly { value: string; label: string }[]
  value: string
  onChange: (ymd: string) => void
  minimumDate?: string
  maximumDate?: string
  labelId?: string
}) {
  const picker = useDatePicker({ value, onChange, minimumDate, maximumDate })
  const isOther = !options.some((option) => option.value === value)

  return (
    <View className="gap-2">
      <View
        className="flex-row flex-wrap gap-2"
        role="radiogroup"
        aria-labelledby={labelId}
      >
        {options.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={option.value === value}
            onPress={() => {
              picker.close()
              onChange(option.value)
            }}
          />
        ))}
        <Chip
          label={isOther ? shortDate(value) : 'Pick a date'}
          selected={isOther}
          onPress={picker.toggle}
          icon={() => (
            <Icon
              name="calendar"
              size={16}
              strokeWidth={1.8}
              tone={isOther ? 'ink-foreground' : 'foreground'}
            />
          )}
        />
      </View>
      {picker.calendar}
    </View>
  )
}
