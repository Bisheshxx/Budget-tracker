import { dateToYmd, ymdToDate } from '@budget/domain/lib/period'
import { formatDateLabel } from '@budget/domain/utils/range.util'
import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker'
import { Platform, View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

// A date control with the platform's own picker: iOS's compact inline
// picker, Android's dialog. Values are plain 'YYYY-MM-DD' strings, like
// every transaction date (never a moment).
export function DateField({
  value,
  onChange,
  maximumDate,
  labelId,
}: {
  value: string
  onChange: (ymd: string) => void
  /** The latest pickable day, 'YYYY-MM-DD'. */
  maximumDate?: string
  labelId?: string
}) {
  const max = maximumDate ? ymdToDate(maximumDate) : undefined

  if (Platform.OS === 'ios') {
    return (
      <View className="items-start" aria-labelledby={labelId}>
        <DateTimePicker
          mode="date"
          display="compact"
          value={ymdToDate(value)}
          maximumDate={max}
          onChange={(_event, date) => {
            if (date) onChange(dateToYmd(date))
          }}
        />
      </View>
    )
  }

  return (
    <Button
      variant="outline"
      className="self-start"
      aria-labelledby={labelId}
      onPress={() =>
        DateTimePickerAndroid.open({
          mode: 'date',
          value: ymdToDate(value),
          maximumDate: max,
          onChange: (event, date) => {
            if (event.type === 'set' && date) onChange(dateToYmd(date))
          },
        })
      }
    >
      <Text>{formatDateLabel(value)}</Text>
    </Button>
  )
}
