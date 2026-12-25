import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import type { Href } from 'expo-router'
import type { LucideIcon } from 'lucide-react-native'
import { Text } from '@/components/ui/text'
import { useThemeColors } from '@/lib/use-theme-colors'

/** One of Home's shortcuts: an icon in a circle over a short label. */
export function QuickAction({
  href,
  label,
  icon: Icon,
}: {
  href: Href
  label: string
  icon: LucideIcon
}) {
  const colors = useThemeColors()
  return (
    <Link href={href} asChild>
      <Pressable
        role="button"
        className="flex-1 items-center gap-2 active:opacity-70"
      >
        <View className="h-14 w-14 items-center justify-center rounded-full bg-card">
          <Icon size={22} color={colors.foreground} />
        </View>
        <Text className="text-xs font-medium">{label}</Text>
      </Pressable>
    </Link>
  )
}
