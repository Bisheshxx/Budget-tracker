import { View } from 'react-native'
import { Text } from '@/components/ui/text'
import { passwordStrength } from '@/features/auth/utils/password-strength.util'
import { useThemeColors } from '@/lib/use-theme-colors'
import { ProgressBar } from '@/shared/components/ProgressBar'

/** How good the password being typed is. */
export function PasswordStrength({ password }: { password: string }) {
  const colors = useThemeColors()
  const { share, tone, text } = passwordStrength(password)
  return (
    <View className="gap-1.5">
      <ProgressBar value={share} color={colors[tone]} />
      <Text variant="caption">{text}</Text>
    </View>
  )
}
