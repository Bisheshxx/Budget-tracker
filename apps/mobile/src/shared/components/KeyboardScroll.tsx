import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import type { ReactNode } from 'react'

// A scroll area for forms: the focused field stays above the keyboard and a
// tap on a button works while the keyboard is open. iOS insets the scroll
// view itself; Android pads the container.
export function KeyboardScroll({
  children,
  contentClassName = 'gap-6 p-5',
}: {
  children: ReactNode
  contentClassName?: string
}) {
  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior="padding"
      enabled={Platform.OS === 'android'}
    >
      <ScrollView
        contentContainerClassName={contentClassName}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
