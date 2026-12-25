import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

/** A section's title, with the small button beside it that some have. */
export function SectionTitle({
  title,
  action,
  onAction,
  small = false,
}: {
  title: string
  action?: string
  onAction?: () => void
  /** The smaller one Settings uses. */
  small?: boolean
}) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text variant="h2" className={small ? 'text-[16px]' : undefined}>
        {title}
      </Text>
      {action ? (
        <Button variant="ghost" hitSlop={8} onPress={onAction}>
          <Text>{action}</Text>
        </Button>
      ) : null}
    </View>
  )
}
