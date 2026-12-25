import { useColorScheme } from 'nativewind'
import { View } from 'react-native'
import { categoryColor } from '@/lib/theme'

/**
 * A category's colour dot. The stored hex picks a `category-*` theme token
 * (ADR 0017), resolved for the current scheme; a hex outside the swatch list
 * is drawn as stored. A style, not a class, because the token is only known
 * at run time and Tailwind can't see a class built from it.
 */
export function CategoryDot({
  colorHex,
  size = 10,
}: {
  colorHex: string | null | undefined
  size?: number
}) {
  const { colorScheme } = useColorScheme()
  const color = categoryColor(colorHex, colorScheme)
  return (
    <View
      className="rounded-full bg-muted"
      style={{
        width: size,
        height: size,
        ...(color ? { backgroundColor: color } : {}),
      }}
    />
  )
}
