import { useState } from 'react'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useGoogleSignIn } from '@/features/auth/hooks/use-google-sign-in'

export function GoogleButton() {
  const signInWithGoogle = useGoogleSignIn()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onPress = async () => {
    setBusy(true)
    setError(null)
    try {
      await signInWithGoogle()
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Google sign-in failed. Try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <View className="gap-2">
      <Button variant="outline" disabled={busy} onPress={() => void onPress()}>
        <Text>{busy ? 'Opening Google…' : 'Continue with Google'}</Text>
      </Button>
      {error ? <Text className="text-sm text-destructive">{error}</Text> : null}
    </View>
  )
}
