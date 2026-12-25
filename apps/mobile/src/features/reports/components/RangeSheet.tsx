import { View } from 'react-native'
import type { Range } from '@budget/domain/utils/range.util'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import {
  customRanges,
  moveRange,
} from '@/features/reports/utils/report-screen.util'
import { Chip } from '@/shared/components/Chip'
import { Icon } from '@/shared/components/Icon'
import { SelectRow } from '@/shared/components/SelectRow'
import { Sheet, SheetHeader, useCloseSheet } from '@/shared/components/Sheet'
import { useDatePicker } from '@/shared/hooks/use-date-picker'
import { shortDate, shortRange } from '@/shared/utils/date-text.util'

interface RangeProps {
  range: Range
  today: string
  onChange: (range: Range) => void
}

/** The Custom view's days: a ready-made range, or any two dates. */
export function RangeSheet({
  open,
  onClose,
  ...props
}: RangeProps & { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} label="Choose a date range" onClose={onClose}>
      <SheetHeader title="Custom range" closable={false} />
      <Ranges {...props} />
    </Sheet>
  )
}

function Ranges({ range, today, onChange }: RangeProps) {
  const close = useCloseSheet()
  return (
    <>
      <View className="gap-2.5" role="radiogroup" aria-label="Range">
        {customRanges(today).map((option) => (
          <SelectRow
            key={option.label}
            title={option.label}
            subtitle={shortRange(option.range.from, option.range.to)}
            selected={
              option.range.from === range.from && option.range.to === range.to
            }
            onPress={() => {
              onChange(option.range)
              close()
            }}
          />
        ))}
      </View>
      <DateEnds range={range} today={today} onChange={onChange} />
      <Button onPress={close}>
        <Text>Done</Text>
      </Button>
    </>
  )
}

function DateEnds({ range, today, onChange }: RangeProps) {
  const from = useDatePicker({
    value: range.from,
    onChange: (date) => onChange(moveRange(range, 'from', date)),
    maximumDate: today,
  })
  const to = useDatePicker({
    value: range.to,
    onChange: (date) => onChange(moveRange(range, 'to', date)),
    maximumDate: today,
  })
  const ends = [
    { label: `From ${shortDate(range.from)}`, picker: from, other: to },
    { label: `To ${shortDate(range.to)}`, picker: to, other: from },
  ]

  return (
    <View className="gap-1.5">
      <Text variant="label">Or pick the dates</Text>
      <View className="flex-row gap-2">
        {ends.map(({ label, picker, other }) => (
          <Chip
            key={label}
            label={label}
            selected={picker.isOpen}
            onPress={() => {
              other.close()
              picker.toggle()
            }}
            icon={() => (
              <Icon
                name="calendar"
                size={16}
                strokeWidth={1.8}
                tone={picker.isOpen ? 'ink-foreground' : 'foreground'}
              />
            )}
          />
        ))}
      </View>
      {from.calendar}
      {to.calendar}
    </View>
  )
}
