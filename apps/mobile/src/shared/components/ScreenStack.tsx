import { Stack } from 'expo-router'
import { useThemeColors } from '@/lib/use-theme-colors'

/** The stack of a tab that pushes screens; each one draws its own header. */
export function ScreenStack() {
  const colors = useThemeColors()
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  )
}
