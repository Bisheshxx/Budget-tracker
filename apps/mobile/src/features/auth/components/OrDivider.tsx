import { View } from 'react-native'
import { Text } from '@/components/ui/text'

export function OrDivider() {
  return (
    <View className="flex-row items-center gap-3">
      <View className="h-px flex-1 bg-border" />
      <Text variant="caption">or</Text>
      <View className="h-px flex-1 bg-border" />
    </View>
  )
}
