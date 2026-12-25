import { router, useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { SHEET_EDGES } from '@/lib/sheet-edges'
import { KeyboardScroll } from '@/shared/components/KeyboardScroll'
import { QuickAddForm } from '@/shared/components/QuickAddForm'

// Quick add, presented as a sheet (see (app)/_layout.tsx). `?type=income`
// starts it on Income.
export default function AddScreen() {
  const { type } = useLocalSearchParams<{ type?: string }>()
  return (
    <SafeAreaView className="flex-1 bg-background" edges={SHEET_EDGES}>
      <KeyboardScroll>
        <View className="flex-row items-center justify-between">
          <Text variant="h3">New entry</Text>
          <Button variant="ghost" size="sm" onPress={() => router.back()}>
            <Text>Cancel</Text>
          </Button>
        </View>
        <QuickAddForm
          defaults={type === 'income' ? { type } : undefined}
          onDone={() => router.back()}
        />
      </KeyboardScroll>
    </SafeAreaView>
  )
}
