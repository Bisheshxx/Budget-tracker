import { dateToYmd, ymdToDate } from '@budget/domain/lib/period'
import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker'
import { useColorScheme } from 'nativewind'
import { useState } from 'react'
import { Keyboard, Platform } from 'react-native'
import { useThemeColors } from '@/lib/use-theme-colors'

/**
 * The phone's own date picker: Android's dialog, or iOS's calendar, which is
 * drawn in place (`calendar`) and opened and closed by `toggle`. Dates are
 * plain 'YYYY-MM-DD' strings, like every transaction date (never a moment).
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
  const { colorScheme } = useColorScheme()
  const colors = useThemeColors()
  const [open, setOpen] = useState(false)
  const picker = {
    mode: 'date',
    value: ymdToDate(value),
    minimumDate: minimumDate ? ymdToDate(minimumDate) : undefined,
    maximumDate: maximumDate ? ymdToDate(maximumDate) : undefined,
    onValueChange: (_event: unknown, date: Date) => onChange(dateToYmd(date)),
  } as const

  const toggle = () => {
    Keyboard.dismiss()
    if (Platform.OS === 'android') DateTimePickerAndroid.open(picker)
    else setOpen(!open)
  }

  const calendar = open ? (
    <DateTimePicker
      {...picker}
      display="inline"
      themeVariant={colorScheme === 'dark' ? 'dark' : 'light'}
      accentColor={colors.primary}
    />
  ) : null

  return { calendar, isOpen: open, toggle, close: () => setOpen(false) }
}
