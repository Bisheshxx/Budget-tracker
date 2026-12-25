import { RefreshControl, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { ReactNode } from 'react'
import { useThemeColors } from '@/lib/use-theme-colors'
import { useBottomSpace } from '@/shared/hooks/use-bottom-space'
import { usePullToRefresh } from '@/shared/hooks/use-pull-to-refresh'

/** The space between a screen's sections, and above and beside them. */
const SCREEN_GAP = 18
export const SCREEN_PADDING = 20
export const SCREEN_TOP = 8

// The frame of an ordinary scrolling screen: safe area, the design's spacing
// and pull to refresh. Its header scrolls with it. Long lists bring their own
// SectionList / FlatList instead.
export function Screen({
  gap = SCREEN_GAP,
  fab,
  children,
}: {
  gap?: number
  /** Its floating button, a Fab. */
  fab?: ReactNode
  children: ReactNode
}) {
  const refresh = usePullToRefresh()
  const paddingBottom = useBottomSpace({ fab: !!fab })
  const colors = useThemeColors()
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <ScrollView
        contentContainerStyle={{
          gap,
          paddingHorizontal: SCREEN_PADDING,
          paddingTop: SCREEN_TOP,
          paddingBottom,
        }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        refreshControl={
          <RefreshControl {...refresh} tintColor={colors.primary} />
        }
      >
        {children}
      </ScrollView>
      {fab}
    </SafeAreaView>
  )
}
