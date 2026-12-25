import { router } from 'expo-router'
import { View } from 'react-native'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { Icon } from '@/shared/components/Icon'

/** The round button that leaves a pushed screen. */
export function BackButton({ label = 'Back' }: { label?: string }) {
  return (
    <Button variant="round" aria-label={label} onPress={() => router.back()}>
      <Icon name="chevron-left" />
    </Button>
  )
}

/** A screen's title, with a back button on pushed screens and its actions. */
export function ScreenHeader({
  title,
  back = false,
  children,
}: {
  title: string
  back?: boolean
  children?: ReactNode
}) {
  return (
    <View className="min-h-11 flex-row items-center justify-between gap-3">
      <View className="shrink flex-row items-center gap-3">
        {back ? <BackButton /> : null}
        <Text variant="h1" className="shrink" numberOfLines={1}>
          {title}
        </Text>
      </View>
      {children}
    </View>
  )
}
