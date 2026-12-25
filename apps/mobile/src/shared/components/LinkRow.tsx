import { Link } from 'expo-router'
import { ChevronRight } from 'lucide-react-native'
import { Pressable } from 'react-native'
import type { Href } from 'expo-router'
import { Text } from '@/components/ui/text'
import { useThemeColors } from '@/lib/use-theme-colors'

/** A row that opens another screen. */
export function LinkRow({ href, label }: { href: Href; label: string }) {
  const colors = useThemeColors()
  return (
    <Link href={href} asChild>
      <Pressable className="h-12 flex-row items-center justify-between px-5 active:bg-accent">
        <Text className="flex-1" numberOfLines={1}>
          {label}
        </Text>
        <ChevronRight size={18} color={colors['muted-foreground']} />
      </Pressable>
    </Link>
  )
}
