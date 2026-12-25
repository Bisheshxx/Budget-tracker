import { RefreshControl, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { ComponentProps, ReactNode } from 'react'
import { ScreenHeader } from '@/shared/components/ScreenHeader'
import { useBottomSpace } from '@/shared/hooks/use-bottom-space'
import { usePullToRefresh } from '@/shared/hooks/use-pull-to-refresh'

// The frame of an ordinary scrolling screen: safe area, title, pull to
// refresh. Long lists bring their own SectionList / FlatList instead.
export function Screen({
  children,
  ...header
}: ComponentProps<typeof ScreenHeader> & { children: ReactNode }) {
  const refresh = usePullToRefresh()
  const paddingBottom = useBottomSpace()
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-5 pb-2 pt-3">
        <ScreenHeader {...header} />
      </View>
      <ScrollView
        contentContainerStyle={{
          gap: 16,
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom,
        }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        refreshControl={<RefreshControl {...refresh} />}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  )
}
