import { router } from 'expo-router'
import { ChevronLeft } from 'lucide-react-native'
import { View } from 'react-native'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useThemeColors } from '@/lib/use-theme-colors'

/** A screen's title, with a back button on pushed screens and one action. */
export function ScreenHeader({
  title,
  back = false,
  action,
}: {
  title: string
  back?: boolean
  action?: ReactNode
}) {
  const colors = useThemeColors()
  return (
    <View className="min-h-11 flex-row items-center gap-2">
      {back ? (
        <Button
          variant="outline"
          size="icon"
          aria-label="Back"
          onPress={() => router.back()}
        >
          <ChevronLeft size={20} color={colors.foreground} />
        </Button>
      ) : null}
      <Text variant="h3" className="flex-1" numberOfLines={1}>
        {title}
      </Text>
      {action}
    </View>
  )
}
