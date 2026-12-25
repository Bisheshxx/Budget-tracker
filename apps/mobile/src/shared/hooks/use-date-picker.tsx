import { dateToYmd, ymdToDate } from '@budget/domain/lib/period'
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker'
import { useState } from 'react'
import { Keyboard, Platform } from 'react-native'
import { DateWheel } from '@/shared/components/DateWheel'

/**
 * The phone's own date picker: iOS's wheels, with Cancel and Confirm, or
 * Android's dialog. Render `picker` anywhere and call `open`. Dates are plain
 * 'YYYY-MM-DD' strings, like every transaction date (never a moment).
 */
export function useDatePicker({
  value,
  onChange,
  minimumDate,
  maximumDate,
}: {
  value: string
  onChange: (ymd: string) => void
  /** The first and last pickable days, 'YYYY-MM-DD'. */
  minimumDate?: string
  maximumDate?: string
}) {
  const [isOpen, setOpen] = useState(false)

  const open = () => {
    Keyboard.dismiss()
    if (Platform.OS !== 'android') {
      setOpen(true)
      return
    }
    DateTimePickerAndroid.open({
      mode: 'date',
      value: ymdToDate(value),
      minimumDate: minimumDate ? ymdToDate(minimumDate) : undefined,
      maximumDate: maximumDate ? ymdToDate(maximumDate) : undefined,
      onValueChange: (_event, date) => onChange(dateToYmd(date)),
    })
  }

  const picker = isOpen ? (
    <DateWheel
      value={value}
      minimumDate={minimumDate}
      maximumDate={maximumDate}
      onCancel={() => setOpen(false)}
      onConfirm={(date) => {
        setOpen(false)
        onChange(date)
      }}
    />
  ) : null

  return { picker, open }
}
