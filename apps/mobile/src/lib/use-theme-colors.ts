import { useColorScheme } from 'nativewind'
import { themeColors } from '@/lib/theme'

/** The palette for the current scheme, for props that take a colour value. */
export function useThemeColors() {
  const { colorScheme } = useColorScheme()
  return themeColors(colorScheme)
}
