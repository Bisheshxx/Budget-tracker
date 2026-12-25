import { Link } from 'expo-router'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { AuthScreen } from '@/features/auth/components/AuthScreen'
import { GoogleButton } from '@/features/auth/components/GoogleButton'
import { OrDivider } from '@/features/auth/components/OrDivider'
import { SignInForm } from '@/features/auth/components/SignInForm'

export default function SignInScreen() {
  return (
    <AuthScreen title="Budget" description="Welcome back. Enter your details.">
      <View className="gap-4">
        <GoogleButton />
        <OrDivider />
        <SignInForm />
      </View>
      <View>
        <Link href="/forgot-password" asChild>
          <Button variant="link">
            <Text>Forgot your password?</Text>
          </Button>
        </Link>
        <Link href="/sign-up" asChild>
          <Button variant="link">
            <Text>New here? Create an account</Text>
          </Button>
        </Link>
      </View>
    </AuthScreen>
  )
}
