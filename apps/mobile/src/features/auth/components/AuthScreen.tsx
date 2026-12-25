import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { ReactNode } from 'react'
import { Text } from '@/components/ui/text'
import { KeyboardScroll } from '@/shared/components/KeyboardScroll'

/** The frame of the signed-out screens. */
export function AuthScreen({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardScroll contentClassName="flex-grow justify-center gap-8 p-6">
        <View className="gap-2">
          <Text variant="h1" className="text-left">
            {title}
          </Text>
          <Text variant="muted">{description}</Text>
        </View>
        {children}
      </KeyboardScroll>
    </SafeAreaView>
  )
}
