import { dateToYmd, ymdToDate } from '@budget/domain/lib/period'
import DateTimePicker from '@react-native-community/datetimepicker'
import { useColorScheme } from 'nativewind'
import { useState } from 'react'
import { Modal, Pressable, StyleSheet, View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

/**
 * iOS's own date wheels in a panel at the bottom of the screen. Nothing
 * changes until Confirm; Cancel, or a tap outside, leaves the date as it was.
 */
export function DateWheel({
  value,
  minimumDate,
  maximumDate,
  onConfirm,
  onCancel,
}: {
  value: string
  minimumDate?: string
  maximumDate?: string
  onConfirm: (ymd: string) => void
  onCancel: () => void
}) {
  const { colorScheme } = useColorScheme()
  const [date, setDate] = useState(value)
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable
        style={StyleSheet.absoluteFill}
        className="bg-scrim"
        role="button"
        aria-label="Cancel"
        onPress={onCancel}
      />
      <View
        role="dialog"
        aria-label="Choose a date"
        aria-modal
        className="mt-auto rounded-t-[28px] bg-card pb-8"
        // The sheet this may be open over closes on a downward drag. Spinning
        // the wheels is one, so this keeps the touch to itself.
        onStartShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
      >
        <View className="flex-row items-center justify-between border-b border-border px-4 py-2">
          <Button variant="link" onPress={onCancel}>
            <Text className="text-muted-foreground">Cancel</Text>
          </Button>
          <Button variant="link" onPress={() => onConfirm(date)}>
            <Text>Confirm</Text>
          </Button>
        </View>
        <DateTimePicker
          mode="date"
          display="spinner"
          value={ymdToDate(date)}
          minimumDate={minimumDate ? ymdToDate(minimumDate) : undefined}
          maximumDate={maximumDate ? ymdToDate(maximumDate) : undefined}
          onValueChange={(_event, picked) => setDate(dateToYmd(picked))}
          themeVariant={colorScheme === 'dark' ? 'dark' : 'light'}
          style={{ alignSelf: 'center' }}
        />
      </View>
    </Modal>
  )
}
