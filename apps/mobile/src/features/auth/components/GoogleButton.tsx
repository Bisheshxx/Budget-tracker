import { useState } from 'react'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useGoogleSignIn } from '@/features/auth/hooks/use-google-sign-in'
import { errorMessage } from '@/lib/errors'
import { FormError } from '@/shared/components/FormError'

export function GoogleButton({ label }: { label: string }) {
  const signInWithGoogle = useGoogleSignIn()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onPress = async () => {
    setBusy(true)
    setError(null)
    try {
      await signInWithGoogle()
    } catch (err) {
      setError(errorMessage(err, 'Google sign-in failed. Try again.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <View className="gap-2">
      <Button
        variant="outline"
        className="gap-2.5"
        disabled={busy}
        onPress={() => void onPress()}
      >
        <Text className="font-extrabold text-[17px]" aria-hidden>
          G
        </Text>
        <Text>{busy ? 'Opening Google…' : label}</Text>
      </Button>
      <FormError message={error} />
    </View>
  )
}
