import { Modal, View } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { SHEET_EDGES } from '@/lib/sheet-edges'
import { KeyboardScroll } from '@/shared/components/KeyboardScroll'

// A form or detail shown over the current screen: iOS's page sheet, a full
// screen on Android. Don't open one Sheet from inside another; ask short
// questions with lib/dialogs instead.
export function Sheet({
  open,
  title,
  description,
  onClose,
  closeLabel = 'Cancel',
  children,
}: {
  open: boolean
  title: string
  description?: string
  onClose: () => void
  closeLabel?: string
  children: ReactNode
}) {
  return (
    <Modal
      visible={open}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      {/* The modal is a window of its own, so it measures its own insets. */}
      <SafeAreaProvider>
        <SafeAreaView className="flex-1 bg-background" edges={SHEET_EDGES}>
          <View className="flex-row items-center justify-between gap-3 px-5 pt-5">
            <Text variant="h4" className="flex-1">
              {title}
            </Text>
            <Button variant="ghost" size="sm" onPress={onClose}>
              <Text>{closeLabel}</Text>
            </Button>
          </View>
          <KeyboardScroll>
            {description ? <Text variant="muted">{description}</Text> : null}
            {children}
          </KeyboardScroll>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  )
}
