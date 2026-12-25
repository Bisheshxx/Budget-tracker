import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Text } from '@/components/ui/text'
import { GoogleButton } from '@/features/auth/components/GoogleButton'
import { SignInForm } from '@/features/auth/components/SignInForm'

export default function SignInScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerClassName="flex-grow justify-center gap-8 p-6"
          keyboardShouldPersistTaps="handled"
        >
          <View className="gap-2">
            <Text variant="h1" className="text-left">
              Budget
            </Text>
            <Text variant="muted">Welcome back. Enter your details.</Text>
          </View>
          <View className="gap-4">
            <GoogleButton />
            <View className="flex-row items-center gap-3">
              <View className="h-px flex-1 bg-border" />
              <Text variant="muted">or</Text>
              <View className="h-px flex-1 bg-border" />
            </View>
            <SignInForm />
          </View>
          <Text variant="muted" className="text-center">
            New here? Create your account on the web app, then sign in.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
