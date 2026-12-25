import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { ReactNode } from 'react'
import { Text } from '@/components/ui/text'
import { KeyboardScroll } from '@/shared/components/KeyboardScroll'

/** The frame of the signed-out screens. */
export function AuthScreen({
  top = 8,
  children,
}: {
  /** The space under the status bar. */
  top?: number
  children: ReactNode
}) {
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <KeyboardScroll
        contentContainerStyle={{
          gap: 22,
          paddingHorizontal: 24,
          paddingTop: top,
          paddingBottom: 40,
        }}
      >
        {children}
      </KeyboardScroll>
    </SafeAreaView>
  )
}

/** A signed-out screen's title and the line under it. */
export function AuthTitle({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <View className="gap-1.5">
      <Text variant="h1" className="text-[30px]">
        {title}
      </Text>
      <Text className="text-muted-foreground">{children}</Text>
    </View>
  )
}
