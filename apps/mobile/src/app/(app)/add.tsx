import { router } from 'expo-router'
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { QuickAddForm } from '@/features/transactions/components/QuickAddForm'

// Quick add, presented as a sheet over Home (see (app)/_layout.tsx).
export default function AddScreen() {
  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerClassName="gap-6 p-6"
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-row items-center justify-between">
          <Text variant="h3">New entry</Text>
          <Button variant="ghost" size="sm" onPress={() => router.back()}>
            <Text>Cancel</Text>
          </Button>
        </View>
        <QuickAddForm onDone={() => router.back()} />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
