import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import type { ComponentProps } from 'react'

// A full-screen form: the focused field stays above the keyboard and a tap on
// a button works while the keyboard is open. iOS insets the scroll view
// itself; Android pads the container.
export function KeyboardScroll(
  props: Pick<
    ComponentProps<typeof ScrollView>,
    'children' | 'contentContainerStyle'
  >,
) {
  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior="padding"
      enabled={Platform.OS === 'android'}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        {...props}
      />
    </KeyboardAvoidingView>
  )
}
