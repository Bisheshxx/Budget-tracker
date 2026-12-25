import { View } from 'react-native'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

/** Names and values, one to a line, in a sheet's grey card. */
export function Facts({
  facts,
}: {
  facts: readonly { label: string; value: string }[]
}) {
  return (
    <Card flat className="px-4 py-1">
      {facts.map((fact, index) => (
        <View
          key={fact.label}
          className={cn(
            'flex-row items-center justify-between gap-3 border-b py-3',
            index === facts.length - 1 ? 'border-transparent' : 'border-border',
          )}
        >
          <Text variant="muted">{fact.label}</Text>
          <Text className="shrink font-bold text-[14px]" numberOfLines={1}>
            {fact.value}
          </Text>
        </View>
      ))}
    </Card>
  )
}
